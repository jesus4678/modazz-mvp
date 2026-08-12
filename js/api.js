/**
 * api.js — Capa de acceso a la API de MODAZZ (PHP + MySQL).
 * Sincronizado correctamente con los endpoints reales.
 */
const ModazzAPI = (() => {
  const BASE = 'api'; 

  async function req(path, options = {}) {
    const res = await fetch(`${BASE}/${path}`, {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || data.message || 'Error de red');
    return data;
  }

  return {
    // ---- AUTH / USUARIOS ----
    login: (email, pass) => req('login.php', { method: 'POST', body: JSON.stringify({ email, pass }) }),
    registro: (nombre, email, password, telefono) => req('usuarios.php', { method: 'POST', body: JSON.stringify({ nombre, email, password, telefono }) }),
    logout: () => req('logout.php', { method: 'POST' }),

    // ---- CLIENTES (registro manual) ----
    listarClientes: () => req('clientes.php'),
    crearCliente: (data) => req('clientes.php', { method: 'POST', body: JSON.stringify(data) }),
    editarCliente: (id, data) => req(`clientes.php?id=${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    eliminarCliente: (id) => req(`clientes.php?id=${id}`, { method: 'DELETE' }),

    // ---- CUPONES ----
    validarCupon: (codigo) => req(`cupones.php?action=validar&codigo=${encodeURIComponent(codigo)}`),
    listarCupones: () => req('cupones.php'),
    crearCupon: (data) => req('cupones.php', { method: 'POST', body: JSON.stringify(data) }),

    // ---- MEDIDAS ----
    listarMedidas: () => req('medidas.php'),
    guardarMedidas: (data) => req('medidas.php', { method: 'POST', body: JSON.stringify(data) }),

    // ---- USUARIOS (Panel Admin) ----
    listarUsuarios: (filtros = {}) => req('usuarios.php?' + new URLSearchParams(filtros)),
    editarUsuario: (data) => req('usuarios.php', { method: 'PUT', body: JSON.stringify(data) }),
    eliminarUsuario: (email) => req(`usuarios.php?email=${email}`, { method: 'DELETE' }),

    // ---- DASHBOARD ----
    dashboard: () => req('dashboard.php'),
  };
})();