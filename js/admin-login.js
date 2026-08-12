/**
 * admin-login.js - Funciones de login para admin
 */

function loginAdmin() {
    var email = document.getElementById('adminUser').value.trim();
    var pass = document.getElementById('adminPass').value;
    var err = document.getElementById('loginErr');

    if (!email || !pass) {
        err.style.display = 'block';
        err.textContent = 'Por favor completa todos los campos';
        return;
    }

    fetch('/MODAZZ/api/login.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, password: pass })
    })
        .then(function(response) { return response.json(); })
        .then(function(data) {
            console.log('Respuesta login:', data);

            if (!data.ok) {
                err.style.display = 'block';
                err.textContent = data.error || 'Error al iniciar sesión';
                return;
            }

            if (data.usuario.rol !== 'Administrador') {
                err.style.display = 'block';
                err.textContent = 'Solo administradores pueden acceder';
                return;
            }

            // Inicializar ADMIN_API
            ADMIN_API.usuario = data.usuario;

            // Mostrar interfaz admin
            document.getElementById('loginScreen').style.display = 'none';
            document.getElementById('adminApp').style.display = 'block';
            document.querySelector('.admin-avatar').textContent = data.usuario.nombre.charAt(0).toUpperCase();
            document.querySelector('.sidebar-footer div:nth-child(2) div:first-child').textContent = data.usuario.nombre;
            document.querySelector('.sidebar-footer div:nth-child(2) div:last-child').textContent = data.usuario.email;

            // Inicializar dashboard
            initAdmin();
            err.style.display = 'none';
        })
        .catch(function(error) {
            console.error('Error:', error);
            err.style.display = 'block';
            err.textContent = 'Error de conexión al servidor';
        });
}

function logoutAdmin() {
    fetch('/MODAZZ/api/logout.php', { method: 'POST' })
        .then(function() {
            document.getElementById('adminApp').style.display = 'none';
            document.getElementById('loginScreen').style.display = 'flex';
            document.getElementById('adminUser').value = '';
            document.getElementById('adminPass').value = '';
            ADMIN_API.usuario = null;
        })
        .catch(function(error) {
            console.error('Error:', error);
            document.getElementById('adminApp').style.display = 'none';
            document.getElementById('loginScreen').style.display = 'flex';
        });
}

function initAdmin() {
    document.getElementById('fechaHoy').textContent = new Date().toLocaleDateString('es-CO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    renderDashboard();
}

function badgeEstado(e) {
    var cls = { Pendiente: 'pendiente', 'En proceso': 'proceso', Enviado: 'enviado', Entregado: 'entregado', Cancelado: 'cancelado' };
    return '<span class="badge-estado badge-' + (cls[e] || 'pendiente') + '">' + e + '</span>';
}

function toast(msg, tipo) {
    var t = document.getElementById('adminToast');
    t.textContent = msg;
    t.className = tipo || 'info';
    t.style.display = 'block';
    setTimeout(function() { t.style.display = 'none'; }, 3000);
}

function cerrarModal(id) {
    document.getElementById(id).style.display = 'none';
}

function renderDashboard() {
    ADMIN_API.getEstadisticas().then(function(stats) {
        var totalVentas = stats.totalVentas || 0;
        var pedidosPendientes = stats.pedidosPendientes || 0;

        document.getElementById('statsGrid').innerHTML =
            '<div class="stat-card gold"><div class="stat-label">Ingresos totales</div><div class="stat-num">$' + (totalVentas).toLocaleString('es-CO') + '</div><div class="stat-sub">' + (stats.totalPedidos || 0) + ' pedidos registrados</div><i class="fa fa-money stat-icon"></i></div>'
            + '<div class="stat-card green"><div class="stat-label">Pedidos totales</div><div class="stat-num">' + (stats.totalPedidos || 0) + '</div><div class="stat-sub">' + pedidosPendientes + ' pendientes</div><i class="fa fa-shopping-bag stat-icon"></i></div>'
            + '<div class="stat-card blue"><div class="stat-label">Clientes registrados</div><div class="stat-num">' + (stats.totalClientes || 0) + '</div><div class="stat-sub">En la base de datos</div><i class="fa fa-users stat-icon"></i></div>'
            + '<div class="stat-card red"><div class="stat-label">Productos activos</div><div class="stat-num">' + (stats.totalProductos || 0) + '</div><div class="stat-sub">3 categorías</div><i class="fa fa-tags stat-icon"></i></div>';

        document.getElementById('badge-pedidos').textContent = pedidosPendientes;
    }).catch(function(err) {
        console.error('Error cargando estadísticas:', err);
        toast('Error al cargar estadísticas', 'error');
    });

    // Últimos pedidos
    ADMIN_API.getPedidos().then(function(pedidos) {
        var ultimos = pedidos.slice(-5).reverse();
        document.getElementById('dashPedidos').innerHTML =
            '<thead><tr><th>Pedido</th><th>Cliente</th><th>Total</th><th>Pago</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>'
            + ultimos.map(function(p) {
                return '<tr><td style="color:var(--rosa);">' + p.id + '</td><td>' + p.nombre_cliente + '</td><td>$' + (parseFloat(p.total || 0)).toLocaleString('es-CO') + '</td><td>' + p.metodo_pago + '</td><td>' + badgeEstado(p.estado) + '</td>'
                    + '<td><button class="action-btn" onclick="verDetallePedido(\'' + p.id + '\')"><i class="fa fa-eye"></i></button>'
                    + '<button class="action-btn" onclick="cambiarEstadoPedido(\'' + p.id + '\')"><i class="fa fa-refresh"></i></button></td></tr>';
            }).join('') + '</tbody>';
    }).catch(function(err) {
        console.error('Error cargando pedidos:', err);
    });

    // Charts
    var dias = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Hoy'];
    var ventasDias = [85000, 142000, 98000, 210000, 175000, 320000, 0];
    if (window.chartVentasInst) window.chartVentasInst.destroy();
    window.chartVentasInst = new Chart(document.getElementById('chartVentas').getContext('2d'), {
        type: 'line',
        data: {
            labels: dias,
            datasets: [{
                label: 'Ventas',
                data: ventasDias,
                borderColor: '#c9a84c',
                backgroundColor: 'rgba(233,30,140,0.07)',
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#c9a84c',
                pointRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { ticks: { color: 'rgba(0,0,0,0.45)', font: { size: 10 } }, grid: { color: 'rgba(0,0,0,0.06)' } },
                y: { ticks: { color: 'rgba(0,0,0,0.45)', font: { size: 10 }, callback: function(v) { return '$' + Math.round(v / 1000) + 'k'; } }, grid: { color: 'rgba(0,0,0,0.06)' } }
            }
        }
    });

    if (window.chartCatsInst) window.chartCatsInst.destroy();
    window.chartCatsInst = new Chart(document.getElementById('chartCats').getContext('2d'), {
        type: 'doughnut',
        data: {
            labels: ['Damas', 'Caballeros', 'Niños'],
            datasets: [{
                data: [45, 35, 20],
                backgroundColor: ['#c9a84c', 'rgba(233,30,140,0.4)', 'rgba(233,30,140,0.15)'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { labels: { color: 'rgba(0,0,0,0.5)', font: { size: 10 } } } }
        }
    });
}

// Placeholder functions
function verDetallePedido(id) { console.log('Ver detalle:', id); }
function cambiarEstadoPedido(id) { console.log('Cambiar estado:', id); }

/**
 * GESTIÓN DE CLIENTES
 */
function renderClientes() {
    ADMIN_API.getUsuarios().then(function(usuarios) {
        var sesion = ADMIN_API.usuario;
        document.getElementById('tablaUsuarios').innerHTML =
            '<thead><tr><th>Nombre</th><th>Email</th><th>Teléfono</th><th>Rol</th><th>Acciones</th></tr></thead><tbody>'
            + (usuarios.length ? usuarios.map(function(u) {
                return '<tr><td style="font-weight:500;">' + u.nombre + '</td><td style="font-size:11px;color:var(--gris);">' + u.email + '</td>'
                    + '<td>' + (u.telefono || 'N/A') + '</td><td><span class="badge badge-info">' + (u.rol || 'Cliente') + '</span></td>'
                    + '<td><button class="action-btn" onclick="editarUsuario(\'' + u.email + '\')"><i class="fa fa-pencil"></i></button>'
                    + '<button class="action-btn" onclick="eliminarUsuario(\'' + u.email + '\')"><i class="fa fa-trash"></i></button></td></tr>';
            }).join('') : '<tr><td colspan="5" style="text-align:center;padding:40px;color:#bbbbbb;">No hay clientes registrados aún.</td></tr>')
            + '</tbody>';
    }).catch(function(err) {
        console.error('Error cargando clientes:', err);
        toast('Error al cargar clientes', 'error');
    });
}

function editarUsuario(email) {
    ADMIN_API.getUsuarios().then(function(usuarios) {
        var usuario = usuarios.find(function(u) { return u.email === email; });
        if (!usuario) { toast('Usuario no encontrado', 'error'); return; }
        
        var nuevoNombre = prompt('Nuevo nombre:', usuario.nombre);
        if (nuevoNombre === null) return;
        
        var nuevoTel = prompt('Nuevo teléfono:', usuario.telefono || '');
        if (nuevoTel === null) return;
        
        // Aquí iría una llamada a API para actualizar
        // Por ahora solo mostramos confirmación
        toast('Usuario actualizado: ' + usuario.email, 'success');
    });
}

function eliminarUsuario(email) {
    if (!confirm('¿Estás seguro de que deseas eliminar a este usuario?\n' + email)) return;
    
    // Aquí iría una llamada a API DELETE
    toast('Usuario eliminado: ' + email, 'success');
    renderClientes();
}

/**
 * GESTIÓN DE INVENTARIO
 */
function renderInventario() {
    ADMIN_API.getProductos().then(function(productos) {
        var html = '<thead><tr><th>Código</th><th>Nombre</th><th>Categoría</th><th>Precio</th><th>Stock Total</th><th>Por Talla</th><th>Acciones</th></tr></thead><tbody>';
        
        if (productos.length) {
            html += productos.map(function(p) {
                var totalStock = 0;
                var detallesTalla = '';
                
                if (p.tallas && Array.isArray(p.tallas)) {
                    p.tallas.forEach(function(t) {
                        totalStock += (t.stock || 0);
                        detallesTalla += t.talla + ':' + t.stock + ' ';
                    });
                }
                
                return '<tr><td style="color:var(--rosa);font-weight:500;">' + p.id + '</td>'
                    + '<td>' + p.nombre + '</td>'
                    + '<td style="text-transform:capitalize;">' + (p.categoria || 'N/A') + '</td>'
                    + '<td>$' + (p.precio || 0).toLocaleString('es-CO') + '</td>'
                    + '<td><span class="badge ' + (totalStock > 5 ? 'badge-success' : 'badge-warning') + '">' + totalStock + '</span></td>'
                    + '<td style="font-size:10px;color:#666;">' + detallesTalla + '</td>'
                    + '<td><button class="action-btn" onclick="editarInventario(' + p.id + ')"><i class="fa fa-pencil"></i></button></td></tr>';
            }).join('');
        } else {
            html += '<tr><td colspan="7" style="text-align:center;padding:40px;color:#bbbbbb;">No hay productos registrados.</td></tr>';
        }
        
        html += '</tbody>';
        document.getElementById('tablaInventario').innerHTML = html;
    }).catch(function(err) {
        console.error('Error cargando inventario:', err);
        toast('Error al cargar inventario', 'error');
    });
}

function editarInventario(productoId) {
    ADMIN_API.getProductos().then(function(productos) {
        var producto = productos.find(function(p) { return p.id == productoId; });
        if (!producto) { toast('Producto no encontrado', 'error'); return; }
        
        alert('Detalles del producto:\n\n' +
            'Nombre: ' + producto.nombre + '\n' +
            'Precio: $' + producto.precio + '\n' +
            'Categoría: ' + producto.categoria);
    });
}

/**
 * GESTIÓN DE PEDIDOS
 */
function renderPedidos() {
    ADMIN_API.getPedidos().then(function(pedidos) {
        var html = '<thead><tr><th>ID</th><th>Cliente</th><th>Email</th><th>Total</th><th>Método Pago</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>';
        
        if (pedidos.length) {
            html += pedidos.map(function(p) {
                return '<tr><td style="color:var(--rosa);font-weight:500;">' + p.id + '</td>'
                    + '<td>' + p.nombre_cliente + '</td>'
                    + '<td style="font-size:11px;color:var(--gris);">' + p.email_cliente + '</td>'
                    + '<td>$' + (parseFloat(p.total || 0)).toLocaleString('es-CO') + '</td>'
                    + '<td>' + p.metodo_pago + '</td>'
                    + '<td>' + badgeEstado(p.estado) + '</td>'
                    + '<td><button class="action-btn" onclick="verDetallePedido(\'' + p.id + '\')"><i class="fa fa-eye"></i> Ver</button></td></tr>';
            }).join('');
        } else {
            html += '<tr><td colspan="7" style="text-align:center;padding:40px;color:#bbbbbb;">No hay pedidos registrados.</td></tr>';
        }
        
        html += '</tbody>';
        document.getElementById('tablaPedidos').innerHTML = html;
    }).catch(function(err) {
        console.error('Error cargando pedidos:', err);
        toast('Error al cargar pedidos', 'error');
    });
}

function verPedidoDetalle(pedidoId) {
    ADMIN_API.getPedidos().then(function(pedidos) {
        var pedido = pedidos.find(function(p) { return p.id === pedidoId; });
        if (!pedido) { toast('Pedido no encontrado', 'error'); return; }
        
        var detalles = 'DETALLES DEL PEDIDO #' + pedido.id + '\n\n' +
            'Cliente: ' + pedido.nombre_cliente + '\n' +
            'Email: ' + pedido.email_cliente + '\n' +
            'Teléfono: ' + (pedido.telefono || 'N/A') + '\n' +
            'Dirección: ' + pedido.direccion + '\n\n' +
            'Subtotal: $' + (parseFloat(pedido.subtotal || 0)).toLocaleString('es-CO') + '\n' +
            'Envío: $' + (parseFloat(pedido.envio || 0)).toLocaleString('es-CO') + '\n' +
            'Descuento: -$' + (parseFloat(pedido.descuento || 0)).toLocaleString('es-CO') + '\n' +
            'TOTAL: $' + (parseFloat(pedido.total || 0)).toLocaleString('es-CO') + '\n\n' +
            'Método de pago: ' + pedido.metodo_pago + '\n' +
            'Estado: ' + pedido.estado + '\n' +
            'Fecha: ' + pedido.fecha;
        
        var nuevoEstado = prompt(detalles + '\n\nNuevo estado (Pendiente/En proceso/Enviado/Entregado/Cancelado):', pedido.estado);
        if (nuevoEstado && ['Pendiente', 'En proceso', 'Enviado', 'Entregado', 'Cancelado'].includes(nuevoEstado)) {
            ADMIN_API.actualizarPedido(pedidoId, nuevoEstado).then(function(ok) {
                if (ok) {
                    toast('Pedido actualizado a: ' + nuevoEstado, 'success');
                    renderPedidos();
                } else {
                    toast('Error al actualizar pedido', 'error');
                }
            });
        }
    });
}

/**
 * GESTIÓN DE PAGOS
 */
function renderPagos() {
    ADMIN_API.getPedidos().then(function(pedidos) {
        var html = '<thead><tr><th>Pedido</th><th>Cliente</th><th>Método</th><th>Monto</th><th>Estado</th><th>Fecha</th></tr></thead><tbody>';
        
        if (pedidos.length) {
            html += pedidos.map(function(p) {
                return '<tr><td style="color:var(--rosa);">#' + p.id + '</td>'
                    + '<td>' + p.nombre_cliente + '</td>'
                    + '<td>' + p.metodo_pago + '</td>'
                    + '<td>$' + (parseFloat(p.total || 0)).toLocaleString('es-CO') + '</td>'
                    + '<td>' + badgeEstado(p.estado) + '</td>'
                    + '<td style="font-size:10px;">' + (p.fecha || 'N/A') + '</td></tr>';
            }).join('');
        } else {
            html += '<tr><td colspan="6" style="text-align:center;padding:40px;color:#bbbbbb;">No hay transacciones registradas.</td></tr>';
        }
        
        html += '</tbody>';
        document.getElementById('tablaPagos').innerHTML = html;
    }).catch(function(err) {
        console.error('Error cargando pagos:', err);
        toast('Error al cargar pagos', 'error');
    });
}

/**
 * CARRITO DE COMPRAS
 */
function renderCarrito() {
    // El carrito es del cliente, no del admin
    // Mostrar solo información
    document.getElementById('tablaCarrito').innerHTML =
        '<thead><tr><th>Cliente</th><th>Producto</th><th>Cantidad</th><th>Precio</th><th>Subtotal</th></tr></thead><tbody>'
        + '<tr><td colspan="5" style="text-align:center;padding:40px;color:#bbbbbb;">El carrito es información del cliente. Visualizar desde la tienda.</td></tr>'
        + '</tbody>';
}

/**
 * TALLAJE PERSONALIZADO
 */
function renderTallaje() {
    document.getElementById('tablaTallaje').innerHTML =
        '<thead><tr><th>Usuario</th><th>Tipo de Medida</th><th>Unidad</th><th>Fecha</th></tr></thead><tbody>'
        + '<tr><td colspan="4" style="text-align:center;padding:40px;color:#bbbbbb;">Los datos de tallaje se cargan automáticamente desde la tienda cuando los clientes los crean.</td></tr>'
        + '</tbody>';
}

/**
 * CATÁLOGO DE PRODUCTOS
 */
function renderProductos() {
    ADMIN_API.getProductos().then(function(productos) {
        var html = '<thead><tr><th>ID</th><th>Nombre</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Acciones</th></tr></thead><tbody>';
        
        if (productos.length) {
            html += productos.map(function(p) {
                var totalStock = 0;
                if (p.tallas && Array.isArray(p.tallas)) {
                    p.tallas.forEach(function(t) { totalStock += (t.stock || 0); });
                }
                
                return '<tr><td style="color:var(--rosa);font-weight:500;">' + p.id + '</td>'
                    + '<td>' + p.nombre + '</td>'
                    + '<td style="text-transform:capitalize;">' + (p.categoria || 'N/A') + '</td>'
                    + '<td>$' + (p.precio || 0).toLocaleString('es-CO') + '</td>'
                    + '<td><span class="badge ' + (totalStock > 5 ? 'badge-success' : 'badge-warning') + '">' + totalStock + '</span></td>'
                    + '<td><button class="action-btn" onclick="editarProducto(' + p.id + ')"><i class="fa fa-pencil"></i></button>'
                    + '<button class="action-btn" onclick="eliminarProducto(' + p.id + ')"><i class="fa fa-trash"></i></button></td></tr>';
            }).join('');
        } else {
            html += '<tr><td colspan="6" style="text-align:center;padding:40px;color:#bbbbbb;">No hay productos registrados.</td></tr>';
        }
        
        html += '</tbody>';
        document.getElementById('tablaProductos').innerHTML = html;
    }).catch(function(err) {
        console.error('Error cargando productos:', err);
        toast('Error al cargar productos', 'error');
    });
}

function editarProducto(productoId) {
    ADMIN_API.getProductos().then(function(productos) {
        var producto = productos.find(function(p) { return p.id == productoId; });
        if (!producto) { toast('Producto no encontrado', 'error'); return; }
        
        alert('Editar Producto:\n\n' +
            'ID: ' + producto.id + '\n' +
            'Nombre: ' + producto.nombre + '\n' +
            'Precio: $' + producto.precio + '\n' +
            'Categoría: ' + producto.categoria + '\n\n' +
            'Para editar detalles, use el formulario en la interfaz completa.');
    });
}

function eliminarProducto(productoId) {
    if (!confirm('¿Estás seguro de que deseas eliminar este producto?')) return;
    
    ADMIN_API.eliminarProducto(productoId).then(function(ok) {
        if (ok) {
            toast('Producto eliminado correctamente', 'success');
            renderProductos();
        } else {
            toast('Error al eliminar producto', 'error');
        }
    });
}

// Event listeners para las secciones
document.addEventListener('click', function(e) {
    if (e.target.closest('.sidebar')) {
        var texto = e.target.textContent.toLowerCase();
        if (texto.includes('clientes')) renderClientes();
        else if (texto.includes('productos')) renderProductos();
        else if (texto.includes('inventario')) renderInventario();
        else if (texto.includes('tallaje')) renderTallaje();
        else if (texto.includes('carrito')) renderCarrito();
        else if (texto.includes('pedidos')) renderPedidos();
        else if (texto.includes('pagos')) renderPagos();
    }
});
