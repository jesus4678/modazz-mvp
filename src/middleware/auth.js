const jwt = require('jsonwebtoken');

/**
 * Middleware que verifica el token JWT enviado en el header:
 *   Authorization: Bearer <token>
 *
 * Si es válido, agrega los datos del usuario en req.usuario
 * y deja continuar. Si no, responde 401 (no autorizado).
 */
function requiereAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ ok: false, error: 'No has iniciado sesión.' });
  }

  try {
    const datos = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = datos; // { id, email, rol }
    next();
  } catch (error) {
    return res.status(401).json({ ok: false, error: 'Tu sesión no es válida o expiró.' });
  }
}

/**
 * Middleware adicional: solo deja pasar si el usuario es administrador.
 * Se usa DESPUÉS de requiereAuth.
 */
function requiereAdmin(req, res, next) {
  if (!req.usuario || req.usuario.rol !== 'administrador') {
    return res.status(403).json({ ok: false, error: 'No tienes permisos de administrador.' });
  }
  next();
}

module.exports = { requiereAuth, requiereAdmin };
