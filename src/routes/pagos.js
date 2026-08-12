const express = require('express');
const crypto = require('crypto');
const { PrismaClient } = require('@prisma/client');
const { requiereAuth } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

/**
 * Genera la firma de integridad que exige el Widget de Wompi.
 * Fórmula oficial: SHA256(referencia + montoEnCentavos + moneda + secretoIntegridad)
 * https://docs.wompi.co/docs/colombia/widget-checkout-web/
 */
function firmarIntegridad({ referencia, montoEnCentavos, moneda }) {
  const cadena = `${referencia}${montoEnCentavos}${moneda}${process.env.WOMPI_INTEGRITY_SECRET}`;
  return crypto.createHash('sha256').update(cadena).digest('hex');
}

/**
 * Valida el checksum que Wompi manda en cada evento del webhook.
 * Fórmula oficial: SHA256(valores de "properties" en orden + timestamp + secretoEventos)
 * https://docs.wompi.co/docs/colombia/eventos/
 */
function checksumValido(body) {
  const { signature, timestamp, data } = body;
  if (!signature || !signature.properties || !signature.checksum) return false;

  // Extrae cada propiedad (ej: "transaction.id") del objeto "data"
  const valores = signature.properties.map((ruta) => {
    return ruta.split('.').reduce((obj, key) => (obj ? obj[key] : undefined), data);
  });

  const cadena = valores.join('') + timestamp + process.env.WOMPI_EVENTS_SECRET;
  const checksumCalculado = crypto.createHash('sha256').update(cadena).digest('hex');

  return checksumCalculado.toLowerCase() === signature.checksum.toLowerCase();
}

/**
 * POST /api/pagos/iniciar
 * Requiere sesión. body: { pedidoId }
 *
 * Prepara todo lo que el Widget de Wompi necesita para abrir el
 * checkout: referencia única, monto en centavos y firma de integridad
 * (generada aquí, en el servidor, nunca en el navegador).
 */
router.post('/iniciar', requiereAuth, async (req, res) => {
  try {
    const { pedidoId } = req.body;

    const pedido = await prisma.pedido.findUnique({ where: { id: Number(pedidoId) } });
    if (!pedido || pedido.usuarioId !== req.usuario.id) {
      return res.status(404).json({ ok: false, error: 'Pedido no encontrado.' });
    }
    if (pedido.estado !== 'Pendiente') {
      return res.status(400).json({ ok: false, error: 'Este pedido ya no está pendiente de pago.' });
    }

    const referencia = `MODAZZ-${pedido.id}-${Date.now()}`;
    const montoEnCentavos = pedido.total * 100;
    const moneda = 'COP';

    // Se crea el registro de pago en estado "pendiente" ANTES de abrir el
    // widget. Cuando llegue el webhook, lo buscamos por esta referencia.
    await prisma.pago.create({
      data: {
        pedidoId: pedido.id,
        referenciaPasarela: referencia,
        estado: 'pendiente',
        monto: pedido.total,
      },
    });

    const signature = firmarIntegridad({ referencia, montoEnCentavos, moneda });

    res.json({
      ok: true,
      checkout: {
        publicKey: process.env.WOMPI_PUBLIC_KEY,
        currency: moneda,
        amountInCents: montoEnCentavos,
        reference: referencia,
        signature,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ ok: false, error: 'No se pudo iniciar el pago.' });
  }
});

/**
 * POST /api/pagos/webhook
 * Ruta PÚBLICA (Wompi la llama a sí misma, no tiene tu token de sesión).
 * La seguridad aquí depende del checksum, no de un login.
 *
 * Configúrala en tu dashboard de Wompi (sandbox) como:
 *   https://TU-BACKEND.onrender.com/api/pagos/webhook
 */
router.post('/webhook', async (req, res) => {
  try {
    if (!checksumValido(req.body)) {
      console.warn('Webhook de Wompi con checksum inválido, se ignora.');
      return res.status(400).json({ ok: false, error: 'Checksum inválido.' });
    }

    const { event, data } = req.body;
    if (event !== 'transaction.updated') {
      return res.json({ ok: true }); // ignoramos otros tipos de evento por ahora
    }

    const transaccion = data.transaction;
    const pago = await prisma.pago.findFirst({
      where: { referenciaPasarela: transaccion.reference },
    });
    if (!pago) {
      console.warn('Webhook: no se encontró un pago con esa referencia.');
      return res.json({ ok: true });
    }

    const mapaEstados = {
      APPROVED: 'aprobado',
      DECLINED: 'rechazado',
      VOIDED: 'rechazado',
      ERROR: 'rechazado',
      PENDING: 'pendiente',
    };
    const nuevoEstadoPago = mapaEstados[transaccion.status] || 'pendiente';

    await prisma.pago.update({
      where: { id: pago.id },
      data: { estado: nuevoEstadoPago },
    });

    // Refleja el resultado del pago en el estado del pedido
    const nuevoEstadoPedido =
      nuevoEstadoPago === 'aprobado' ? 'En_proceso' :
      nuevoEstadoPago === 'rechazado' ? 'Cancelado' :
      'Pendiente';

    await prisma.pedido.update({
      where: { id: pago.pedidoId },
      data: { estado: nuevoEstadoPedido },
    });

    res.json({ ok: true });
  } catch (error) {
    console.error(error);
    // Igual respondemos 200 para que Wompi no reintente indefinidamente
    // un error que es nuestro y no de la notificación en sí.
    res.status(200).json({ ok: false });
  }
});

/**
 * GET /api/pagos/mios
 * Requiere sesión. Historial de pagos reales del usuario (pagos.html).
 */
router.get('/mios', requiereAuth, async (req, res) => {
  const pagos = await prisma.pago.findMany({
    where: { pedido: { usuarioId: req.usuario.id } },
    include: { pedido: true },
    orderBy: { fecha: 'desc' },
  });
  res.json({ ok: true, pagos });
});

module.exports = router;
