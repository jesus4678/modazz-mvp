<?php
require_once __DIR__ . '/config.php';

$in = leerEntrada();
$nombre = trim($in['nombre'] ?? '');
$email = trim($in['email'] ?? '');
$direccion = trim($in['direccion'] ?? '');
$pago = trim($in['pago'] ?? 'PSE');
$items = $in['items'] ?? [];
$total = (float)($in['total'] ?? 0);

if ($nombre === '' || $email === '' || $direccion === '') {
    responder(['ok' => false, 'error' => 'Completa nombre, correo y dirección.'], 400);
}
if (!is_array($items) || count($items) === 0) {
    responder(['ok' => false, 'error' => 'Tu carrito está vacío.'], 400);
}

$usuarioId = $_SESSION['usuario']['id'] ?? null;
$numPedido = 'MOD-' . substr((string)round(microtime(true) * 1000), -6);

try {
    $conexion->beginTransaction();

    $stmt = $conexion->prepare(
        'INSERT INTO pedidos (usuario_id, cliente_nombre, cliente_email, direccion, total, metodo_pago, estado)
         VALUES (?, ?, ?, ?, ?, ?, "Pendiente")'
    );
    $stmt->execute([$usuarioId, $nombre, $email, $direccion, $total, $pago]);
    $pedidoId = $conexion->lastInsertId();

    $stmtItem = $conexion->prepare(
        'INSERT INTO pedido_items (pedido_id, producto_id, talla, cantidad, precio_unitario) VALUES (?, ?, ?, ?, ?)'
    );
    foreach ($items as $it) {
        $stmtItem->execute([
            $pedidoId,
            (int)($it['id'] ?? 0),
            $it['talla'] ?? null,
            (int)($it['qty'] ?? 1),
            (float)($it['precio'] ?? 0),
        ]);
    }

    $conexion->commit();

    responder([
        'ok' => true,
        'numPedido' => $numPedido,
        'pedidoId' => $pedidoId,
    ]);
} catch (Exception $e) {
    $conexion->rollBack();
    responder(['ok' => false, 'error' => 'No se pudo registrar el pedido: ' . $e->getMessage()], 500);
}
