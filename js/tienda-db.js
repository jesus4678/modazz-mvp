/* Tienda conectada a la base de datos PHP. */
(function () {
  function getApiBase() {
    if (location.protocol === 'file:') {
      return 'http://localhost/MODAZZ/api/';
    }
    return '/MODAZZ/api/';
  }
  function request(path, options) {
    var api = getApiBase();
    return fetch(api + path, Object.assign({credentials:'include', headers:{'Content-Type':'application/json'}}, options || {})).then(async function (r) {
      var text = await r.text();
      var data = null;
      if (text) {
        try { data = JSON.parse(text); }
        catch (e) {
          if (text.indexOf('<br') !== -1 || text.indexOf('<html') !== -1 || text.indexOf('Unexpected') !== -1) {
            throw new Error('La API de pedidos no respondió en JSON. Abre la tienda desde http://localhost/MODAZZ/tienda.html');
          }
          throw new Error('Respuesta inválida del servidor.');
        }
      }
      if (!r.ok || (data && data.ok === false)) {
        throw new Error((data && data.error) || 'Error de servidor');
      }
      return data || {};
    });
  }
  function currentSession() { return request('usuario.php').then(function (d) { return d.usuario; }).catch(function () { return null; }); }
  if (!window.soloCarrito) {
    window.renderProductos = function () { request('productos.php').then(function (data) { PRODUCTOS = (data.productos || []).map(function (p) { return {id:Number(p.id), nombre:p.nombre, precio:Number(p.precio), cat:p.categoria, img:p.imagen || 'images/b1.jfif', tallas:(p.tallas || []).filter(function(t){return Number(t.stock) > 0;}).map(function(t){return t.talla;}), nuevo:Number(p.nuevo) === 1}; }); var filtered=PRODUCTOS.filter(function(p){return (catActiva==='todos'||p.cat===catActiva) && p.precio<=precioMax && (!textoBusca||p.nombre.toLowerCase().indexOf(textoBusca.toLowerCase())>=0);}); document.getElementById('countProductos').textContent=filtered.length; document.getElementById('noProductos').style.display=filtered.length?'none':'block'; document.getElementById('gridProductos').innerHTML=filtered.map(function(p){var sizes=p.tallas.length?p.tallas:['Única'];return '<div class="col-lg-3 col-md-6 col-sm-6 mb-4"><div class="product_card"><figure><img src="'+p.img+'" alt="'+p.nombre+'" onerror="this.style.display=\'none\'"></figure><span class="badge-cat">'+p.cat+'</span>'+(p.nuevo?'<span class="badge-nuevo">Nuevo</span>':'')+'<div class="overlay-btn" onclick="agregarCarrito('+p.id+')">Agregar al carrito</div><div class="product_card_body"><h3>'+p.nombre+'</h3><span class="price"><span class="currency">$</span>'+p.precio.toLocaleString('es-CO')+'</span></div><div class="tallas-mini">'+sizes.map(function(s){return '<button class="talla-btn" onclick="selTalla(this,'+p.id+',\''+s+'\')">'+s+'</button>';}).join('')+'</div></div></div>';}).join(''); }).catch(function(e){mostrarToast(e.message);}); };
  }
  window.aplicarCupon = function () { var code=document.getElementById('cuponInput').value.trim().toUpperCase(); request('cupones.php?action=validar&codigo='+encodeURIComponent(code)).then(function(d){cuponActivo=d.cupon;document.getElementById('cuponOk').textContent='Cupón aplicado: '+d.cupon.valor+(d.cupon.tipo==='porcentaje'?'%':' COP');document.getElementById('cuponOk').style.display='block';actualizarResumen();}).catch(function(e){cuponActivo=false;document.getElementById('cuponOk').style.display='none';mostrarToast(e.message);}); };
  window.hacerLogin = function () { var email=document.getElementById('loginEmail').value.trim(), password=document.getElementById('loginPass').value; request('login.php',{method:'POST',body:JSON.stringify({email:email,password:password})}).then(function(d){cerrarAuth();initAuth();mostrarToast('Bienvenido, '+d.usuario.nombre);}).catch(function(e){document.getElementById('loginError').textContent=e.message;document.getElementById('loginError').style.display='block';}); };
  window.hacerRegistro = function () { var nombre=document.getElementById('regNombre').value.trim(), email=document.getElementById('regEmail').value.trim(), password=document.getElementById('regPass').value, telefono=document.getElementById('regTel').value.trim(); request('registro.php',{method:'POST',body:JSON.stringify({nombre:nombre,email:email,password:password,telefono:telefono})}).then(function(d){cerrarAuth();initAuth();mostrarToast('Cuenta creada correctamente.');}).catch(function(e){document.getElementById('regError').textContent=e.message;document.getElementById('regError').style.display='block';}); };
  window.getSesion = function () { return null; };
  window.initAuth = function () { currentSession().then(function(u){var text=document.getElementById('textoAuthNav'), icon=document.getElementById('iconAuthNav');if(u){text.textContent=u.nombre.split(' ')[0];icon.className='fa fa-user-circle';}else{text.textContent='Registro/Login';icon.className='fa fa-user';}}); };
  window.cerrarSesion = function () { request('logout.php',{method:'POST'}).then(function(){initAuth();mostrarToast('Sesión cerrada.');}); };
  document.addEventListener('DOMContentLoaded', function () { if (!window.soloCarrito) renderProductos(); initAuth(); });
}());
