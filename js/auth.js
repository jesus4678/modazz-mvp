/**
 * auth.js - Gestión de autenticación en el frontend
 */

const AUTH = {
    // Elementos del DOM
    btn_login: document.querySelector('#btnLogin'),
    btn_registro: document.querySelector('#btnRegistro'),
    btn_logout: document.querySelector('#btnLogout'),
    auth_overlay: document.querySelector('#authOverlay'),
    auth_modal: document.querySelector('#authModal'),
    
    // Formularios
    formLogin: document.querySelector('#formLogin'),
    formRegistro: document.querySelector('#formRegistro'),
    
    // Indicadores
    usuarioSpan: document.querySelector('#usuarioSpan'),
    
    /**
     * Inicializar sistema de autenticación
     */
    init() {
        this.verificarSesion();
        this.setupEventListeners();
    },
    
    /**
     * Configurar event listeners
     */
    setupEventListeners() {
        // Botones de autenticación
        if (this.btn_login) this.btn_login.addEventListener('click', () => this.mostrarLogin());
        if (this.btn_registro) this.btn_registro.addEventListener('click', () => this.mostrarRegistro());
        if (this.btn_logout) this.btn_logout.addEventListener('click', () => this.logout());
        
        // Cerrar modal
        if (this.auth_overlay) {
            this.auth_overlay.addEventListener('click', (e) => {
                if (e.target === this.auth_overlay) this.cerrarModal();
            });
        }
        
        // Formularios
        if (this.formLogin) {
            this.formLogin.addEventListener('submit', (e) => this.handleLogin(e));
        }
        if (this.formRegistro) {
            this.formRegistro.addEventListener('submit', (e) => this.handleRegistro(e));
        }
    },
    
    /**
     * Verificar si hay sesión activa
     */
    async verificarSesion() {
        try {
            const response = await fetch('/MODAZZ/api/usuario.php');
            if (response.ok) {
                const data = await response.json();
                if (data.ok && data.usuario) {
                    this.mostrarUsuarioAutenticado(data.usuario);
                }
            }
        } catch (error) {
            console.log('No hay sesión activa');
        }
    },
    
    /**
     * Mostrar formulario de login
     */
    mostrarLogin() {
        if (!this.auth_modal) return;
        
        this.auth_modal.innerHTML = `
            <form id="formLogin" class="auth-box">
                <h3>Inicia Sesión</h3>
                <div class="form-group">
                    <label for="loginEmail">Email</label>
                    <input type="email" id="loginEmail" class="form-control" required>
                </div>
                <div class="form-group">
                    <label for="loginPassword">Contraseña</label>
                    <input type="password" id="loginPassword" class="form-control" required>
                </div>
                <button type="submit" class="btn btn-primary btn-block">Inicia Sesión</button>
                <p class="text-center mt-3">
                    ¿No tienes cuenta? 
                    <a href="#" onclick="AUTH.mostrarRegistro(); return false;">Regístrate</a>
                </p>
            </form>
        `;
        
        this.abrirModal();
        
        // Re-bindear el formulario
        this.formLogin = document.querySelector('#formLogin');
        if (this.formLogin) {
            this.formLogin.addEventListener('submit', (e) => this.handleLogin(e));
        }
    },
    
    /**
     * Mostrar formulario de registro
     */
    mostrarRegistro() {
        if (!this.auth_modal) return;
        
        this.auth_modal.innerHTML = `
            <form id="formRegistro" class="auth-box">
                <h3>Crear Cuenta</h3>
                <div class="form-group">
                    <label for="regNombre">Nombre</label>
                    <input type="text" id="regNombre" class="form-control" required>
                </div>
                <div class="form-group">
                    <label for="regEmail">Email</label>
                    <input type="email" id="regEmail" class="form-control" required>
                </div>
                <div class="form-group">
                    <label for="regTelefono">Teléfono (opcional)</label>
                    <input type="tel" id="regTelefono" class="form-control">
                </div>
                <div class="form-group">
                    <label for="regPassword">Contraseña</label>
                    <input type="password" id="regPassword" class="form-control" required 
                           pattern=".{6,}" title="Mínimo 6 caracteres">
                </div>
                <div class="form-group">
                    <label for="regPassword2">Confirmar Contraseña</label>
                    <input type="password" id="regPassword2" class="form-control" required>
                </div>
                <button type="submit" class="btn btn-primary btn-block">Crear Cuenta</button>
                <p class="text-center mt-3">
                    ¿Ya tienes cuenta? 
                    <a href="#" onclick="AUTH.mostrarLogin(); return false;">Inicia Sesión</a>
                </p>
            </form>
        `;
        
        this.abrirModal();
        
        // Re-bindear el formulario
        this.formRegistro = document.querySelector('#formRegistro');
        if (this.formRegistro) {
            this.formRegistro.addEventListener('submit', (e) => this.handleRegistro(e));
        }
    },
    
    /**
     * Manejar envío del formulario de login
     */
    async handleLogin(e) {
        e.preventDefault();
        
        const email = document.querySelector('#loginEmail').value.trim();
        const password = document.querySelector('#loginPassword').value;
        
        if (!email || !password) {
            alert('Completa todos los campos');
            return;
        }
        
        try {
            const response = await fetch('/MODAZZ/api/login.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            
            const data = await response.json();
            
            if (data.ok) {
                this.mostrarUsuarioAutenticado(data.usuario);
                this.cerrarModal();
                alert('¡Bienvenido ' + data.usuario.nombre + '!');
                // Recargar página para actualizar interfaz
                setTimeout(() => location.reload(), 500);
            } else {
                alert('Error: ' + data.error);
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Error al iniciar sesión');
        }
    },
    
    /**
     * Manejar envío del formulario de registro
     */
    async handleRegistro(e) {
        e.preventDefault();
        
        const nombre = document.querySelector('#regNombre').value.trim();
        const email = document.querySelector('#regEmail').value.trim();
        const telefono = document.querySelector('#regTelefono').value.trim();
        const password = document.querySelector('#regPassword').value;
        const password2 = document.querySelector('#regPassword2').value;
        
        if (!nombre || !email || !password) {
            alert('Completa los campos requeridos');
            return;
        }
        
        if (password !== password2) {
            alert('Las contraseñas no coinciden');
            return;
        }
        
        if (password.length < 6) {
            alert('La contraseña debe tener mínimo 6 caracteres');
            return;
        }
        
        try {
            const response = await fetch('/MODAZZ/api/registro.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nombre, email, telefono, password })
            });
            
            const data = await response.json();
            
            if (data.ok) {
                this.mostrarUsuarioAutenticado(data.usuario);
                this.cerrarModal();
                alert('¡Registro exitoso! Bienvenido a MODAZZ');
                setTimeout(() => location.reload(), 500);
            } else {
                alert('Error: ' + data.error);
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Error al registrarse');
        }
    },
    
    /**
     * Cerrar sesión
     */
    async logout() {
        if (!confirm('¿Deseas cerrar sesión?')) return;
        
        try {
            const response = await fetch('/MODAZZ/api/logout.php', {
                method: 'POST'
            });
            
            if (response.ok) {
                alert('Sesión cerrada correctamente');
                location.reload();
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Error al cerrar sesión');
        }
    },
    
    /**
     * Mostrar usuario autenticado en la interfaz
     */
    mostrarUsuarioAutenticado(usuario) {
        if (this.usuarioSpan) {
            this.usuarioSpan.textContent = usuario.nombre;
        }
        
        // Cambiar visibilidad de botones
        if (this.btn_login) this.btn_login.style.display = 'none';
        if (this.btn_registro) this.btn_registro.style.display = 'none';
        if (this.btn_logout) this.btn_logout.style.display = 'inline-block';
        
        // Guardar en localStorage para uso rápido
        localStorage.setItem('modazz_usuario', JSON.stringify(usuario));
    },
    
    /**
     * Mostrar modal
     */
    abrirModal() {
        if (this.auth_overlay) this.auth_overlay.style.display = 'flex';
        if (this.auth_modal) this.auth_modal.style.display = 'block';
    },
    
    /**
     * Cerrar modal
     */
    cerrarModal() {
        if (this.auth_overlay) this.auth_overlay.style.display = 'none';
        if (this.auth_modal) this.auth_modal.style.display = 'none';
    },
    
    /**
     * Obtener usuario actual
     */
    obtenerUsuario() {
        const stored = localStorage.getItem('modazz_usuario');
        return stored ? JSON.parse(stored) : null;
    }
};

// Inicializar cuando el documento cargue
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => AUTH.init());
} else {
    AUTH.init();
}
