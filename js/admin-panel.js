/* Panel administrativo conectado a las APIs PHP. */
(function () {
  var API = '/MODAZZ/api';
  var estados = ['Pendiente', 'En proceso', 'Enviado', 'Entregado', 'Cancelado'];
  var productos = [], pedidos = [], usuarios = [], cupones = [];
  var filtroProducto = '', categoriaProducto = 'todos', filtroPedido = '', estadoPedido = 'todos';
  var chartVentas, chartCategorias, chartPagos;

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#039;'}[char];
    });
  }
  function money(value) { return '$' + Number(value || 0).toLocaleString('es-CO'); }
  function toast(message, type) {
    var node = document.getElementById('adminToast');
    node.textContent = message; node.className = type || 'info'; node.style.display = 'block';
    window.setTimeout(function () { node.style.display = 'none'; }, 3000);
  }
  function closeModal(id) { document.getElementById(id).style.display = 'none'; }
  function request(path, options) {
    return fetch(API + path, Object.assign({headers: {'Content-Type': 'application/json'}}, options || {}))
      .then(function (response) { return response.json().then(function (data) {
        if (!response.ok || data.ok === false) throw new Error(data.error || 'Error de servidor');
        return data;
      }); });
  }
  function badge(state) {
    var classes = {'Pendiente':'pendiente', 'En proceso':'proceso', 'Enviado':'enviado', 'Entregado':'entregado', 'Cancelado':'cancelado'};
    return '<span class="badge-estado badge-' + (classes[state] || 'pendiente') + '">' + escapeHtml(state) + '</span>';
  }
  function stockTotal(product) { return (product.tallas || []).reduce(function (sum, size) { return sum + Number(size.stock || 0); }, 0); }
  function sizesObject(value) {
    var result = {};
    (value || '').split(',').map(function (item) { return item.trim(); }).filter(Boolean).forEach(function (size) { result[size] = 0; });
    return result;
  }

  window.loginAdmin = function () {
    var email = document.getElementById('adminUser').value.trim();
    var password = document.getElementById('adminPass').value;
    var error = document.getElementById('loginErr');
    if (!email || !password) { error.textContent = 'Completa todos los campos'; error.style.display = 'block'; return; }
    request('/login.php', {method:'POST', body:JSON.stringify({email:email, password:password})}).then(function (data) {
      if (data.usuario.rol !== 'Administrador') throw new Error('Solo administradores pueden acceder');
      ADMIN_API.usuario = data.usuario;
      document.getElementById('loginScreen').style.display = 'none';
      document.getElementById('adminApp').style.display = 'block';
      document.querySelector('.admin-avatar').textContent = data.usuario.nombre.charAt(0).toUpperCase();
      document.querySelector('.sidebar-footer div:nth-child(2) div:first-child').textContent = data.usuario.nombre;
      document.querySelector('.sidebar-footer div:nth-child(2) div:last-child').textContent = data.usuario.email;
      initAdmin(); error.style.display = 'none';
    }).catch(function (err) { error.textContent = err.message || 'Error de conexión'; error.style.display = 'block'; });
  };
  window.logoutAdmin = function () { fetch(API + '/logout.php', {method:'POST'}).finally(function () {
    document.getElementById('adminApp').style.display = 'none'; document.getElementById('loginScreen').style.display = 'flex'; ADMIN_API.usuario = null;
  }); };
  window.cerrarModal = closeModal;
  window.showView = function (view, button) {
    document.querySelectorAll('.view').forEach(function (node) { node.classList.remove('active'); });
    document.getElementById('view-' + view).classList.add('active');
    document.querySelectorAll('.nav-link-item').forEach(function (node) { node.classList.remove('active'); });
    if (button) button.classList.add('active');
    document.getElementById('topbarTitle').textContent = ({dashboard:'Dashboard', pedidos:'Pedidos', productos:'Catálogo de Productos', inventario:'Inventario', carrito:'Carrito de Compras', usuarios:'Gestión de Clientes', pagos:'Pagos', tallaje:'Tallaje Personalizado'})[view] || view;
    ({dashboard:renderDashboard, pedidos:renderPedidos, productos:renderProductos, inventario:renderInventario, carrito:renderCoupons, usuarios:renderUsuarios, pagos:renderPagos, tallaje:renderTallaje})[view]();
  };
  function initAdmin() { document.getElementById('fechaHoy').textContent = new Date().toLocaleDateString('es-CO', {weekday:'long', year:'numeric', month:'long', day:'numeric'}); renderDashboard(); }

  function loadAll() { return Promise.all([request('/productos.php'), request('/pedidos.php'), request('/usuarios.php'), request('/cupones.php')]).then(function (data) { productos=data[0].productos||[]; pedidos=data[1].pedidos||[]; usuarios=data[2].usuarios||[]; cupones=data[3].cupones||[]; }); }
  function renderDashboard() {
    loadAll().then(function () {
      var sales = pedidos.filter(function (p) { return p.estado !== 'Cancelado'; }).reduce(function (sum,p) { return sum + Number(p.total || 0); }, 0);
      var pending = pedidos.filter(function (p) { return p.estado === 'Pendiente'; }).length;
      document.getElementById('statsGrid').innerHTML = '<div class="stat-card gold"><div class="stat-label">Ingresos totales</div><div class="stat-num">'+money(sales)+'</div><div class="stat-sub">'+pedidos.length+' pedidos registrados</div></div><div class="stat-card green"><div class="stat-label">Pedidos totales</div><div class="stat-num">'+pedidos.length+'</div><div class="stat-sub">'+pending+' pendientes</div></div><div class="stat-card blue"><div class="stat-label">Clientes registrados</div><div class="stat-num">'+usuarios.filter(function(u){return u.rol==='Cliente';}).length+'</div><div class="stat-sub">En la base de datos</div></div><div class="stat-card red"><div class="stat-label">Productos activos</div><div class="stat-num">'+productos.length+'</div><div class="stat-sub">'+new Set(productos.map(function(p){return p.categoria;})).size+' categorías</div></div>';
      document.getElementById('badge-pedidos').textContent = pending;
      document.getElementById('dashPedidos').innerHTML = '<thead><tr><th>Pedido</th><th>Cliente</th><th>Total</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>' + pedidos.slice(0,5).map(function(p){return '<tr><td>'+escapeHtml(p.id)+'</td><td>'+escapeHtml(p.nombre_cliente)+'</td><td>'+money(p.total)+'</td><td>'+badge(p.estado)+'</td><td><button class="action-btn" onclick="verDetallePedido(\''+escapeHtml(p.id)+'\')"><i class="fa fa-eye"></i></button></td></tr>';}).join('') + '</tbody>';
      drawCharts();
    }).catch(function (err) { toast(err.message, 'error'); });
  }
  function drawCharts() {
    if (chartVentas) chartVentas.destroy(); if (chartCategorias) chartCategorias.destroy();
    chartVentas = new Chart(document.getElementById('chartVentas').getContext('2d'), {type:'line', data:{labels:['Lun','Mar','Mie','Jue','Vie','Sab','Hoy'], datasets:[{data:[0,0,0,0,0,0,0], borderColor:'#c9a84c', backgroundColor:'rgba(233,30,140,.07)', fill:true, tension:.4}]}, options:{responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}}});
    var categories = {}; pedidos.forEach(function (p) { (p.items || []).forEach(function (item) { categories[item.categoria || 'Otros'] = (categories[item.categoria || 'Otros'] || 0) + Number(item.cantidad || 0); }); });
    chartCategorias = new Chart(document.getElementById('chartCats').getContext('2d'), {type:'doughnut', data:{labels:Object.keys(categories), datasets:[{data:Object.values(categories), backgroundColor:['#c9a84c','#e99ac7','#f5d6e8'], borderWidth:0}]}, options:{responsive:true, maintainAspectRatio:false}});
  }

  window.renderProductos = function () { request('/productos.php').then(function (data) { productos=data.productos||[]; var list=productos.filter(function(p){return (!filtroProducto || p.nombre.toLowerCase().indexOf(filtroProducto.toLowerCase())>=0) && (categoriaProducto==='todos'||p.categoria===categoriaProducto);}); document.getElementById('tablaProductos').innerHTML='<thead><tr><th>ID</th><th>Nombre</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Acciones</th></tr></thead><tbody>'+list.map(function(p){return '<tr><td>'+p.id+'</td><td>'+escapeHtml(p.nombre)+'</td><td>'+escapeHtml(p.categoria)+'</td><td>'+money(p.precio)+'</td><td>'+stockTotal(p)+'</td><td><button class="action-btn" onclick="abrirModalProducto('+p.id+')"><i class="fa fa-pencil"></i></button><button class="action-btn danger" onclick="eliminarProducto('+p.id+')"><i class="fa fa-trash"></i></button></td></tr>';}).join('')+'</tbody>'; }).catch(function(err){toast(err.message,'error');}); };
  window.filtrarProductos = function (value) { filtroProducto=value; renderProductos(); };
  window.filtrarProductoCat = function (value) { categoriaProducto=value; renderProductos(); };
  window.abrirModalProducto = function (id) { var p=id ? productos.find(function(item){return Number(item.id)===Number(id);}) : null; document.getElementById('modalProdTitulo').textContent=p?'Editar: '+p.nombre:'Nuevo producto'; document.getElementById('prodEditId').value=p?p.id:''; document.getElementById('prodNombre').value=p?p.nombre:''; document.getElementById('prodPrecio').value=p?p.precio:''; document.getElementById('prodCat').value=p?p.categoria:'damas'; document.getElementById('prodImg').value=p?p.imagen||'':''; document.getElementById('prodTallas').value=p?(p.tallas||[]).map(function(t){return t.talla;}).join(', '):''; document.getElementById('prodDesc').value=p?p.descripcion||'':''; document.getElementById('modalProducto').style.display='flex'; };
  window.guardarProducto = function () { var id=document.getElementById('prodEditId').value, payload={nombre:document.getElementById('prodNombre').value.trim(), precio:Number(document.getElementById('prodPrecio').value), categoria:document.getElementById('prodCat').value, imagen:document.getElementById('prodImg').value.trim(), descripcion:document.getElementById('prodDesc').value.trim(), tallas:sizesObject(document.getElementById('prodTallas').value)}; if(!payload.nombre||!payload.precio){toast('Nombre y precio son obligatorios','error');return;} request('/productos.php'+(id?'?id='+id:''), {method:id?'PUT':'POST', body:JSON.stringify(payload)}).then(function(){closeModal('modalProducto');toast('Producto guardado','success');renderProductos();}).catch(function(err){toast(err.message,'error');}); };
  window.eliminarProducto = function (id) { if(!confirm('¿Eliminar este producto?'))return; request('/productos.php?id='+id,{method:'DELETE'}).then(function(){toast('Producto eliminado','success');renderProductos();}).catch(function(err){toast(err.message,'error');}); };

  function productRows() { return productos.map(function(p){ return (p.tallas||[]).map(function(t){return '<tr><td>'+escapeHtml(p.nombre)+'</td><td>'+escapeHtml(p.categoria)+'</td><td>'+escapeHtml(t.talla)+'</td><td>'+t.stock+'</td><td><button class="action-btn" onclick="actualizarStock('+p.id,\''+escapeHtml(t.talla)+'\',1)">+</button><button class="action-btn danger" onclick="actualizarStock('+p.id,\''+escapeHtml(t.talla)+'\',-1)">-</button></td></tr>';}).join(''); }).join(''); }
  window.renderInventario = function () { request('/productos.php').then(function(data){productos=data.productos||[];document.getElementById('tablaInventario').innerHTML='<thead><tr><th>Producto</th><th>Categoría</th><th>Talla</th><th>Stock</th><th>Ajustar</th></tr></thead><tbody>'+productRows()+'</tbody>';}).catch(function(err){toast(err.message,'error');}); };
  window.actualizarStock = function(id,size,delta){var p=productos.find(function(item){return Number(item.id)===Number(id);});if(!p)return;var sizes={};(p.tallas||[]).forEach(function(t){sizes[t.talla]=Math.max(0,Number(t.stock)+(t.talla===size?delta:0));});request('/productos.php?id='+id,{method:'PUT',body:JSON.stringify({nombre:p.nombre,precio:p.precio,categoria:p.categoria,imagen:p.imagen,descripcion:p.descripcion,nuevo:p.nuevo,tallas:sizes})}).then(function(){renderInventario();toast('Stock actualizado','success');}).catch(function(err){toast(err.message,'error');}); };

  window.renderPedidos = function () { request('/pedidos.php').then(function(data){pedidos=data.pedidos||[];var list=pedidos.filter(function(p){return (!filtroPedido||((p.nombre_cliente||'')+' '+p.id).toLowerCase().indexOf(filtroPedido.toLowerCase())>=0)&&(estadoPedido==='todos'||p.estado===estadoPedido);});document.getElementById('tablaPedidos').innerHTML='<thead><tr><th>Pedido</th><th>Cliente</th><th>Email</th><th>Total</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>'+list.map(function(p){return '<tr><td>'+p.id+'</td><td>'+escapeHtml(p.nombre_cliente)+'</td><td>'+escapeHtml(p.email_cliente)+'</td><td>'+money(p.total)+'</td><td>'+badge(p.estado)+'</td><td><button class="action-btn" onclick="verDetallePedido(\''+escapeHtml(p.id)+'\')"><i class="fa fa-eye"></i></button><button class="action-btn" onclick="cambiarEstadoPedido(\''+escapeHtml(p.id)+'\')"><i class="fa fa-refresh"></i></button></td></tr>';}).join('')+'</tbody>';}).catch(function(err){toast(err.message,'error');}); };
  window.filtrarPedidos=function(v){filtroPedido=v;renderPedidos();}; window.filtrarPedidoEstado=function(v){estadoPedido=v;renderPedidos();};
  window.cambiarEstadoPedido=function(id){var p=pedidos.find(function(item){return item.id===id;});if(!p)return;var next=estados[(estados.indexOf(p.estado)+1)%estados.length];request('/pedidos.php?id='+encodeURIComponent(id),{method:'PUT',body:JSON.stringify({estado:next})}).then(function(){toast('Estado actualizado','success');renderPedidos();renderDashboard();}).catch(function(err){toast(err.message,'error');});};
  window.verDetallePedido=function(id){var p=pedidos.find(function(item){return item.id===id;});if(!p)return;document.getElementById('modalPedidoTitulo').textContent='Pedido '+p.id;document.getElementById('modalPedidoBody').innerHTML='<p>'+escapeHtml(p.nombre_cliente)+' · '+escapeHtml(p.email_cliente)+'</p><p>'+escapeHtml(p.direccion)+'</p><p style="font-size:20px;color:var(--rosa);">'+money(p.total)+'</p><select class="modal-select" id="nuevoEstado">'+estados.map(function(s){return '<option'+(s===p.estado?' selected':'')+'>'+s+'</option>';}).join('')+'</select><button class="save-btn" onclick="aplicarEstadoPedido(\''+escapeHtml(p.id)+'\')">Actualizar</button>';document.getElementById('modalPedido').style.display='flex';};
  window.aplicarEstadoPedido=function(id){var value=document.getElementById('nuevoEstado').value;request('/pedidos.php?id='+encodeURIComponent(id),{method:'PUT',body:JSON.stringify({estado:value})}).then(function(){closeModal('modalPedido');toast('Estado actualizado','success');renderPedidos();renderDashboard();}).catch(function(err){toast(err.message,'error');});};

  window.renderCoupons=function(){request('/cupones.php').then(function(data){cupones=data.cupones||[];document.getElementById('listaPromos').innerHTML=cupones.map(function(p){return '<div class="promo-card"><div><h5>'+escapeHtml(p.codigo)+'</h5><p>'+p.tipo+' '+p.valor+' · Vence: '+(p.vigencia||'Sin fecha')+' · Usos: '+p.usos_actuales+'/'+p.usos_max+'</p></div><button class="action-btn" onclick="togglePromo('+p.id+','+(!Number(p.activo))+')">'+(Number(p.activo)?'Desactivar':'Activar')+'</button><button class="action-btn danger" onclick="eliminarPromo('+p.id+')"><i class="fa fa-trash"></i></button></div>';}).join('');}).catch(function(err){toast(err.message,'error');});};
  window.abrirModalPromo=function(){['promoCodigo','promoValor','promoUsos','promoFecha'].forEach(function(id){document.getElementById(id).value='';});document.getElementById('modalPromo').style.display='flex';};
  window.guardarPromo=function(){var payload={codigo:document.getElementById('promoCodigo').value.trim().toUpperCase(),tipo:document.getElementById('promoTipo').value,valor:Number(document.getElementById('promoValor').value),usos_max:Number(document.getElementById('promoUsos').value)||100,vigencia:document.getElementById('promoFecha').value||null,activo:1};request('/cupones.php',{method:'POST',body:JSON.stringify(payload)}).then(function(){closeModal('modalPromo');toast('Cupón guardado','success');renderCoupons();}).catch(function(err){toast(err.message,'error');});};
  window.togglePromo=function(id,active){var p=cupones.find(function(item){return Number(item.id)===Number(id);});request('/cupones.php?id='+id,{method:'PUT',body:JSON.stringify({tipo:p.tipo,valor:p.valor,usos_max:p.usos_max,vigencia:p.vigencia,activo:active})}).then(renderCoupons).catch(function(err){toast(err.message,'error');});}; window.eliminarPromo=function(id){if(!confirm('¿Eliminar cupón?'))return;request('/cupones.php?id='+id,{method:'DELETE'}).then(renderCoupons).catch(function(err){toast(err.message,'error');});};

  window.renderUsuarios=function(){request('/usuarios.php').then(function(data){usuarios=data.usuarios||[];document.getElementById('tablaUsuarios').innerHTML='<thead><tr><th>Nombre</th><th>Correo</th><th>Teléfono</th><th>Rol</th><th>Acciones</th></tr></thead><tbody>'+usuarios.map(function(u){return '<tr><td>'+escapeHtml(u.nombre)+'</td><td>'+escapeHtml(u.email)+'</td><td>'+escapeHtml(u.telefono||'-')+'</td><td>'+escapeHtml(u.rol)+'</td><td><button class="action-btn" onclick="editarCliente('+u.id+')"><i class="fa fa-pencil"></i></button><button class="action-btn danger" onclick="eliminarUsuario('+u.id+')"><i class="fa fa-trash"></i></button></td></tr>';}).join('')+'</tbody>';}).catch(function(err){toast(err.message,'error');});};
  window.filtrarUsuarios=function(){renderUsuarios();}; window.editarCliente=function(id){var u=usuarios.find(function(item){return Number(item.id)===Number(id);});if(!u)return;var name=prompt('Nombre:',u.nombre);if(name===null)return;var tel=prompt('Teléfono:',u.telefono||'');if(tel===null)return;request('/usuarios.php?id='+id,{method:'PUT',body:JSON.stringify({nombre:name,telefono:tel,rol:u.rol})}).then(function(){toast('Cliente actualizado','success');renderUsuarios();}).catch(function(err){toast(err.message,'error');});}; window.eliminarUsuario=function(id){if(!confirm('¿Eliminar cliente?'))return;request('/usuarios.php?id='+id,{method:'DELETE'}).then(function(){toast('Cliente eliminado','success');renderUsuarios();}).catch(function(err){toast(err.message,'error');});};
  window.showSubtab=function(tab,button){document.querySelectorAll('#view-usuarios .subtab-pane').forEach(function(n){n.classList.remove('active');});document.getElementById('subtab-'+tab).classList.add('active');if(button)button.classList.add('active');renderUsuarios();};
  window.renderPagos=function(){request('/pedidos.php').then(function(data){pedidos=data.pedidos||[];document.getElementById('tablaPagos').innerHTML='<thead><tr><th>Pedido</th><th>Cliente</th><th>Método</th><th>Monto</th><th>Estado</th><th>Fecha</th></tr></thead><tbody>'+pedidos.map(function(p){return '<tr><td>'+p.id+'</td><td>'+escapeHtml(p.nombre_cliente)+'</td><td>'+escapeHtml(p.metodo_pago)+'</td><td>'+money(p.total)+'</td><td>'+badge(p.estado)+'</td><td>'+escapeHtml(p.fecha)+'</td></tr>';}).join('')+'</tbody>';}).catch(function(err){toast(err.message,'error');});};
  window.renderCarrito=function(){document.getElementById('listaPromos').innerHTML='';renderCoupons();}; window.renderTallaje=function(){document.getElementById('tablaTallaje').innerHTML='<tbody><tr><td style="padding:40px">Los perfiles de tallaje se gestionan desde la tienda.</td></tr></tbody>';};
  window.exportarReporte=function(){var rows=[['Pedido','Cliente','Método','Total','Estado']].concat(pedidos.map(function(p){return[p.id,p.nombre_cliente,p.metodo_pago,p.total,p.estado];}));var csv=rows.map(function(row){return row.map(function(v){return '"'+String(v||'').replace(/"/g,'""')+'"';}).join(',');}).join('\n');var link=document.createElement('a');link.href='data:text/csv;charset=utf-8,'+encodeURIComponent(csv);link.download='pedidos-modazz.csv';link.click();};
  document.addEventListener('DOMContentLoaded', function(){document.getElementById('adminPass').addEventListener('keydown',function(e){if(e.key==='Enter')loginAdmin();});});
}());
