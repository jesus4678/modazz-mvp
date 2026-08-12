require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
const authRoutes = require('./routes/auth');
const productosRoutes = require('./routes/productos');
const pedidosRoutes = require('./routes/pedidos');
const adminRoutes = require('./routes/admin');
const pagosRoutes = require('./routes/pagos');

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3000;

// En desarrollo (sin FRONTEND_URL en .env) se permite cualquier origen.
// En producción, define FRONTEND_URL con la URL exacta de tu sitio
// (ej: https://tuusuario.github.io) para que solo ese origen pueda
// llamar a tu API.
const origenesPermitidos = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(',').map((s) => s.trim())
  : true; // true = permitir cualquier origen (solo recomendado en desarrollo)

app.use(cors({ origin: origenesPermitidos }));
app.use(express.json());

// Ruta de prueba: confirma que el servidor está vivo
app.get('/api', (req, res) => {
  res.json({ ok: true, mensaje: 'API de MODAZZ funcionando 🎉' });
});

// Rutas de autenticación (registro, login, perfil actual)
app.use('/api/auth', authRoutes);

// Catálogo de productos (compartido por ropa.html y tienda.html)
app.use('/api/productos', productosRoutes);

// Pedidos (crear pedido desde el carrito, ver mis pedidos)
app.use('/api/pedidos', pedidosRoutes);

// Panel de administración (solo usuarios con rol "administrador")
app.use('/api/admin', adminRoutes);

// Pagos (checkout de Wompi, webhook de eventos, historial)
app.use('/api/pagos', pagosRoutes);

// Ruta de prueba: confirma que la conexión a la base de datos funciona
app.get('/api/db-check', async (req, res) => {
  try {
    // Consulta simple: cuenta cuántos usuarios hay (debería dar 0 al inicio)
    const totalUsuarios = await prisma.usuario.count();
    res.json({ ok: true, totalUsuarios });
  } catch (error) {
    console.error(error);
    res.status(500).json({ ok: false, error: 'No se pudo conectar a la base de datos.' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor MODAZZ corriendo en http://localhost:${PORT}`);
  console.log(`Prueba: http://localhost:${PORT}/api`);
});
