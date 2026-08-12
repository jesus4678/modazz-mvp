const express = require('express');
const { PrismaClient } = require('@prisma/client');

const router = express.Router();
const prisma = new PrismaClient();

/**
 * GET /api/productos
 * Devuelve todos los productos activos. Ambas páginas (ropa.html y
 * tienda.html) deben consumir este mismo endpoint en vez de tener
 * arrays de productos hardcodeados y duplicados.
 */
router.get('/', async (req, res) => {
  try {
    const productos = await prisma.producto.findMany({
      where: { activo: true },
      orderBy: { id: 'asc' },
    });
    res.json({ ok: true, productos });
  } catch (error) {
    console.error(error);
    res.status(500).json({ ok: false, error: 'No se pudieron cargar los productos.' });
  }
});

/**
 * GET /api/productos/:id
 */
router.get('/:id', async (req, res) => {
  try {
    const producto = await prisma.producto.findUnique({
      where: { id: Number(req.params.id) },
    });
    if (!producto) {
      return res.status(404).json({ ok: false, error: 'Producto no encontrado.' });
    }
    res.json({ ok: true, producto });
  } catch (error) {
    console.error(error);
    res.status(500).json({ ok: false, error: 'Error al buscar el producto.' });
  }
});

module.exports = router;
