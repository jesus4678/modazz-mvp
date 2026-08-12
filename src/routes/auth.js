const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const { requiereAuth } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function firmarToken(usuario) {
  return jwt.sign(
    { id: usuario.id, email: usuario.email, rol: usuario.rol },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// Quita el hash de la contraseña antes de devolver el usuario al cliente
function usuarioSeguro(usuario) {
  const { passwordHash, ...resto } = usuario;
  return resto;
}

/**
 * POST /api/auth/registro
 * body: { nombre, email, password, telefono? }
 */
router.post('/registro', async (req, res) => {
  try {
    const { nombre, email, password, telefono } = req.body;

    if (!nombre || !email || !password) {
      return res.status(400).json({ ok: false, error: 'Nombre, correo y contraseña son obligatorios.' });
    }
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ ok: false, error: 'Ingresa un correo válido.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ ok: false, error: 'La contraseña debe tener mínimo 6 caracteres.' });
    }

    const existente = await prisma.usuario.findUnique({ where: { email } });
    if (existente) {
      return res.status(409).json({ ok: false, error: 'Ese correo ya está registrado.' });
    }

    // bcrypt cifra la contraseña de verdad (nada que ver con btoa)
    const passwordHash = await bcrypt.hash(password, 10);

    const usuario = await prisma.usuario.create({
      data: { nombre, email, passwordHash, telefono },
    });

    const token = firmarToken(usuario);
    res.status(201).json({ ok: true, usuario: usuarioSeguro(usuario), token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ ok: false, error: 'No se pudo crear la cuenta.' });
  }
});

/**
 * POST /api/auth/login
 * body: { email, password }
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ ok: false, error: 'Completa correo y contraseña.' });
    }

    const usuario = await prisma.usuario.findUnique({ where: { email } });
    if (!usuario) {
      return res.status(401).json({ ok: false, error: 'Correo o contraseña incorrectos.' });
    }

    if (usuario.estado === 'bloqueado') {
      return res.status(403).json({ ok: false, error: 'Esta cuenta está bloqueada.' });
    }

    const coincide = await bcrypt.compare(password, usuario.passwordHash);
    if (!coincide) {
      return res.status(401).json({ ok: false, error: 'Correo o contraseña incorrectos.' });
    }

    const token = firmarToken(usuario);
    res.json({ ok: true, usuario: usuarioSeguro(usuario), token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ ok: false, error: 'No se pudo iniciar sesión.' });
  }
});

/**
 * GET /api/auth/me
 * Requiere header: Authorization: Bearer <token>
 * Devuelve los datos del usuario actualmente logueado.
 */
router.get('/me', requiereAuth, async (req, res) => {
  const usuario = await prisma.usuario.findUnique({ where: { id: req.usuario.id } });
  if (!usuario) {
    return res.status(404).json({ ok: false, error: 'Usuario no encontrado.' });
  }
  res.json({ ok: true, usuario: usuarioSeguro(usuario) });
});

module.exports = router;
