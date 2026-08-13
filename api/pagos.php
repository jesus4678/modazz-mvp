<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/helpers.php';

$pdo->exec("CREATE TABLE IF NOT EXISTS pagos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pedido_id VARCHAR(50) NOT NULL,
    referencia VARCHAR(80) UNIQUE NOT NULL,
    metodo VARCHAR(50) NOT NULL,
    monto DECIMAL(10, 2) NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'Pendiente',
    transaccion_id VARCHAR(100),
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    actualizado TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE,
    INDEX idx_pago_pedido (pedido_id),
    INDEX idx_pago_estado (estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $usuario = requerir_sesion();
    if (es_administrador()) {
        $stmt = $pdo->query('SELECT p.*, pe.email_cliente, pe.nombre_cliente FROM pagos p JOIN pedidos pe ON pe.id = p.pedido_id ORDER BY p.fecha DESC');
    } else {
        $stmt = $pdo->prepare('SELECT p.*, pe.email_cliente, pe.nombre_cliente FROM pagos p JOIN pedidos pe ON pe.id = p.pedido_id WHERE pe.usuario_id = ? OR pe.email_cliente = ? ORDER BY p.fecha DESC');
        $stmt->execute([$usuario['id'], $usuario['email']]);
    }
    responder(['ok' => true, 'pagos' => $stmt->fetchAll()]);
}

if ($method === 'PUT') {
    requerir_admin();
    $id = (int)($_GET['id'] ?? 0);
    $body = body_json();
    $estado = $body['estado'] ?? '';
    if (!$id) error_json('Falta el id del pago.');
    if (!in_array($estado, ['Pendiente', 'Aprobado', 'Rechazado'], true)) error_json('Estado de pago inválido.');

    $stmt = $pdo->prepare('SELECT pedido_id FROM pagos WHERE id = ?');
    $stmt->execute([$id]);
    $pago = $stmt->fetch();
    if (!$pago) error_json('Pago no encontrado.', 404);

    $pdo->beginTransaction();
    $pdo->prepare('UPDATE pagos SET estado = ?, transaccion_id = ? WHERE id = ?')
        ->execute([$estado, $body['transaccion_id'] ?? null, $id]);
    $estadoPedido = $estado === 'Aprobado' ? 'En proceso' : ($estado === 'Rechazado' ? 'Cancelado' : 'Pendiente');
    $pdo->prepare('UPDATE pedidos SET estado = ? WHERE id = ?')->execute([$estadoPedido, $pago['pedido_id']]);
    $pdo->commit();
    responder(['ok' => true, 'estado' => $estado, 'estado_pedido' => $estadoPedido]);
}

error_json('Método no soportado.', 405);