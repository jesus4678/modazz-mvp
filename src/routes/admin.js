const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { requiereAuth, requiereAdmin } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Todas las rutas de este archivo requieren estar logueado Y ser administrador
router.use(requiereAuth, requiereAdmin);

function usuarioSeguro(usuario) {
  const { passwordHash, ...resto } = usuario;
  return resto;
}

/**
 * GET /api/admin/usuarios
 * Lista todos los clientes (para la vista de "Clientes" del panel admin).
 */
router.get('/usuarios', async (req, res) => {
  const usuarios = await prisma.usuario.findMany({ orderBy: { creadoEn: 'desc' } });
  res.json({ ok: true, usuarios: usuarios.map(usuarioSeguro) });
});

/**
 * PUT /api/admin/usuarios/:id
 * body: { nombre?, telefono? }
 * Reemplaza a editarCliente() de admin.html.
 */
router.put('/usuarios/:id', async (req, res) => {
  const { nombre, telefono } = req.body;
  const usuario = await prisma.usuario.update({
    where: { id: Number(req.params.id) },
    data: {
      ...(nombre ? { nombre } : {}),
      ...(telefono !== undefined ? { telefono } : {}),
    },
  });
  res.json({ ok: true, usuario: usuarioSeguro(usuario) });
});

/**
 * PUT /api/admin/usuarios/:id/estado
 * body: { estado: "activo" | "bloqueado" }
 * Reemplaza a toggleEstadoUsuario() de admin.html.
 */
router.put('/usuarios/:id/estado', async (req, res) => {
  const { estado } = req.body;
  if (!['activo', 'bloqueado'].includes(estado)) {
    return res.status(400).json({ ok: false, error: 'Estado inválido.' });
  }
  const usuario = await prisma.usuario.update({
    where: { id: Number(req.params.id) },
    data: { estado },
  });
  res.json({ ok: true, usuario: usuarioSeguro(usuario) });
});

/**
 * PUT /api/admin/usuarios/:id/rol
 * body: { rol: "cliente" | "vendedor" | "administrador" }
 * Reemplaza a cambiarRol() de admin.html.
 *
 * Así es como conviertes a tu primer administrador: regístrate como
 * cliente normal en el sitio, y luego usa este endpoint (o Prisma
 * Studio la primera vez) para subir tu propio rol a "administrador".
 */
router.put('/usuarios/:id/rol', async (req, res) => {
  const { rol } = req.body;
  if (!['cliente', 'vendedor', 'administrador'].includes(rol)) {
    return res.status(400).json({ ok: false, error: 'Rol inválido.' });
  }
  const usuario = await prisma.usuario.update({
    where: { id: Number(req.params.id) },
    data: { rol },
  });
  res.json({ ok: true, usuario: usuarioSeguro(usuario) });
});

/**
 * DELETE /api/admin/usuarios/:id
 * Reemplaza a eliminarUsuario() de admin.html.
 */
router.delete('/usuarios/:id', async (req, res) => {
  await prisma.usuario.delete({ where: { id: Number(req.params.id) } });
  res.json({ ok: true });
});

/**
 * GET /api/admin/pedidos
 * Todos los pedidos de todos los clientes (para el dashboard y reportes).
 */
router.get('/pedidos', async (req, res) => {
  const pedidos = await prisma.pedido.findMany({
    include: { items: true, usuario: { select: { nombre: true, email: true } } },
    orderBy: { creadoEn: 'desc' },
  });
  res.json({ ok: true, pedidos });
});

/**
 * PUT /api/admin/pedidos/:id/estado
 * body: { estado: "Pendiente" | "En_proceso" | "Enviado" | "Entregado" | "Cancelado" }
 */
router.put('/pedidos/:id/estado', async (req, res) => {
  const { estado } = req.body;
  const pedido = await prisma.pedido.update({
    where: { id: Number(req.params.id) },
    data: { estado },
  });
  res.json({ ok: true, pedido });
});

/**
 * GET /api/admin/stats
 * Números rápidos para las tarjetas del dashboard admin.
 */
router.get('/stats', async (req, res) => {
  const [totalUsuarios, totalPedidos, pedidos] = await Promise.all([
    prisma.usuario.count(),
    prisma.pedido.count(),
    prisma.pedido.findMany({ select: { total: true, estado: true } }),
  ]);
  const ventasTotales = pedidos.reduce((sum, p) => sum + p.total, 0);
  const pendientes = pedidos.filter((p) => p.estado === 'Pendiente').length;

  res.json({ ok: true, stats: { totalUsuarios, totalPedidos, ventasTotales, pendientes } });
});

module.exports = router;
