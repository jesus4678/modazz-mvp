<?php
require_once __DIR__ . '/config.php';

$usuario = $_SESSION['usuario'] ?? null;

if (!$usuario) {
    responder(['ok' => true, 'sesion' => false, 'pedidos' => []]);
}

$esAdmin = $usuario['rol'] === 'Administrador';

if ($esAdmin) {
    $pedidos = $conexion->query(
        'SELECT * FROM pedidos ORDER BY fecha DESC'
    )->fetchAll();
} else {
    $stmt = $conexion->prepare(
        'SELECT * FROM pedidos WHERE cliente_email = ? ORDER BY fecha DESC'
    );
    $stmt->execute([$usuario['email']]);
    $pedidos = $stmt->fetchAll();
}

$stmtItems = $conexion->prepare(
    'SELECT pi.talla, pi.cantidad, pi.precio_unitario, pr.nombre
     FROM pedido_items pi JOIN productos pr ON pr.id = pi.producto_id
     WHERE pi.pedido_id = ?'
);

$salida = array_map(function ($p) use ($stmtItems) {
    $stmtItems->execute([$p['id']]);
    $items = array_map(function ($it) {
        return [
            'nombre' => $it['nombre'],
            'talla' => $it['talla'],
            'qty' => (int)$it['cantidad'],
            'precio' => (float)$it['precio_unitario'],
        ];
    }, $stmtItems->fetchAll());

    return [
        'id' => 'MOD-' . str_pad((string)$p['id'], 6, '0', STR_PAD_LEFT),
        'fecha' => date('d/m/Y', strtotime($p['fecha'])),
        'cliente' => $p['cliente_nombre'],
        'email' => $p['cliente_email'],
        'items' => $items,
        'total' => (float)$p['total'],
        'estado' => $p['estado'],
        'pago' => $p['metodo_pago'],
    ];
}, $pedidos);

responder(['ok' => true, 'sesion' => true, 'admin' => $esAdmin, 'pedidos' => $salida]);
