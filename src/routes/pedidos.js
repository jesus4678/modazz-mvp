const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { requiereAuth } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

const COSTO_ENVIO = 12000;

/**
 * POST /api/pedidos
 * Requiere sesión (Authorization: Bearer <token>).
 * body: {
 *   items: [{ productoId, talla, cantidad }],
 *   metodoPago: "Nequi" | "PSE" | "Tarjeta" | "Daviplata",
 *   direccionEnvio: "..."
 * }
 *
 * Esto reemplaza a confirmarPedido() de tienda.html. Ya no confía en
 * los precios que manda el navegador: los vuelve a buscar en la base
 * de datos para calcular el total real (evita que alguien manipule
 * el precio desde la consola del navegador).
 */
router.post('/', requiereAuth, async (req, res) => {
  try {
    const { items, metodoPago, direccionEnvio } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ ok: false, error: 'El carrito está vacío.' });
    }

    // Trae los productos reales de la base de datos para calcular precios de verdad
    const idsProductos = items.map((i) => i.productoId);
    const productosDb = await prisma.producto.findMany({
      where: { id: { in: idsProductos } },
    });

    let subtotal = 0;
    const itemsParaCrear = items.map((item) => {
      const producto = productosDb.find((p) => p.id === item.productoId);
      if (!producto) {
        throw new Error(`Producto ${item.productoId} no existe.`);
      }
      subtotal += producto.precio * item.cantidad;
      return {
        productoId: producto.id,
        talla: item.talla || null,
        cantidad: item.cantidad,
        precioUnitario: producto.precio,
      };
    });

    const envio = COSTO_ENVIO;
    const descuento = 0; // aquí luego puedes sumar la lógica de cupones
    const total = subtotal + envio - descuento;

    const pedido = await prisma.pedido.create({
      data: {
        usuarioId: req.usuario.id,
        estado: 'Pendiente',
        metodoPago,
        subtotal,
        envio,
        descuento,
        total,
        direccionEnvio,
        items: { create: itemsParaCrear },
      },
      include: { items: true },
    });

    res.status(201).json({ ok: true, pedido });
  } catch (error) {
    console.error(error);
    res.status(500).json({ ok: false, error: 'No se pudo crear el pedido.' });
  }
});

/**
 * GET /api/pedidos/mios
 * Requiere sesión. Devuelve solo los pedidos del usuario logueado
 * (reemplaza el filtro por email que hacía pedidos.html en localStorage).
 */
router.get('/mios', requiereAuth, async (req, res) => {
  try {
    const pedidos = await prisma.pedido.findMany({
      where: { usuarioId: req.usuario.id },
      include: { items: { include: { producto: true } } },
      orderBy: { creadoEn: 'desc' },
    });
    res.json({ ok: true, pedidos });
  } catch (error) {
    console.error(error);
    res.status(500).json({ ok: false, error: 'No se pudieron cargar tus pedidos.' });
  }
});

module.exports = router;
