/**
 * admin-api.js - Integración de admin.html con APIs PHP
 * Reemplaza las funciones de localStorage con llamadas a APIs
 */

const ADMIN_API = {
    baseURL: '/MODAZZ/api',
    usuario: null,
    
    /**
     * Inicializar después de login exitoso
     */
    async init(usuario) {
        this.usuario = usuario;
        console.log('✅ Admin API inicializado para:', usuario.nombre);
        
        // Verificar que es admin
        if (usuario.rol !== 'Administrador') {
            alert('Error: Solo administradores pueden acceder');
            location.href = '/MODAZZ/index.html';
            return false;
        }
        
        return true;
    },
    
    /**
     * Obtener todos los productos
     */
    async getProductos() {
        try {
            const response = await fetch(`${this.baseURL}/productos.php`);
            const data = await response.json();
            return data.ok ? data.productos : [];
        } catch (error) {
            console.error('Error cargando productos:', error);
            return [];
        }
    },
    
    /**
     * Obtener todos los pedidos
     */
    async getPedidos() {
        try {
            const response = await fetch(`${this.baseURL}/pedidos.php`);
            const data = await response.json();
            return data.ok ? data.pedidos : [];
        } catch (error) {
            console.error('Error cargando pedidos:', error);
            return [];
        }
    },
    
    /**
     * Obtener todos los usuarios/clientes
     */
    async getUsuarios() {
        try {
            const response = await fetch(`${this.baseURL}/usuarios.php`);
            const data = await response.json();
            return data.ok ? data.usuarios : [];
        } catch (error) {
            console.error('Error cargando usuarios:', error);
            return [];
        }
    },
    
    /**
     * Actualizar estado de un pedido
     */
    async actualizarPedido(pedidoId, nuevoEstado) {
        try {
            const response = await fetch(`${this.baseURL}/pedidos.php?id=${pedidoId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ estado: nuevoEstado })
            });
            const data = await response.json();
            return data.ok;
        } catch (error) {
            console.error('Error actualizando pedido:', error);
            return false;
        }
    },
    
    /**
     * Crear nuevo producto
     */
    async crearProducto(datos) {
        try {
            const response = await fetch(`${this.baseURL}/productos.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datos)
            });
            const data = await response.json();
            return data.ok ? data.producto : null;
        } catch (error) {
            console.error('Error creando producto:', error);
            return null;
        }
    },
    
    /**
     * Actualizar producto
     */
    async actualizarProducto(productoId, datos) {
        try {
            const response = await fetch(`${this.baseURL}/productos.php?id=${productoId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datos)
            });
            const data = await response.json();
            return data.ok;
        } catch (error) {
            console.error('Error actualizando producto:', error);
            return false;
        }
    },
    
    /**
     * Eliminar producto
     */
    async eliminarProducto(productoId) {
        try {
            const response = await fetch(`${this.baseURL}/productos.php?id=${productoId}`, {
                method: 'DELETE'
            });
            const data = await response.json();
            return data.ok;
        } catch (error) {
            console.error('Error eliminando producto:', error);
            return false;
        }
    },
    
    /**
     * Obtener cupones
     */
    async getCupones() {
        try {
            const response = await fetch(`${this.baseURL}/cupones.php`);
            const data = await response.json();
            return data.ok ? data.cupones : [];
        } catch (error) {
            console.error('Error cargando cupones:', error);
            return [];
        }
    },
    
    /**
     * Crear cupón
     */
    async crearCupon(datos) {
        try {
            const response = await fetch(`${this.baseURL}/cupones.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datos)
            });
            const data = await response.json();
            return data.ok ? data.cupon : null;
        } catch (error) {
            console.error('Error creando cupón:', error);
            return null;
        }
    },
    
    /**
     * Obtener estadísticas del dashboard
     */
    async getEstadisticas() {
        try {
            const pedidos = await this.getPedidos();
            const productos = await this.getProductos();
            const usuarios = await this.getUsuarios();
            
            const totalVentas = pedidos.reduce((sum, p) => sum + (parseFloat(p.total) || 0), 0);
            const pedidosHoy = pedidos.filter(p => {
                const fecha = new Date(p.fecha);
                const hoy = new Date();
                return fecha.toDateString() === hoy.toDateString();
            }).length;
            
            return {
                totalVentas,
                totalPedidos: pedidos.length,
                pedidosHoy,
                totalProductos: productos.length,
                totalClientes: usuarios.length,
                pedidosPendientes: pedidos.filter(p => p.estado === 'Pendiente').length
            };
        } catch (error) {
            console.error('Error calculando estadísticas:', error);
            return {};
        }
    }
};

// Exportar para usar en admin.html
window.ADMIN_API = ADMIN_API;
