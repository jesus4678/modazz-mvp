<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/helpers.php';

$method = $_SERVER['REQUEST_METHOD'];

function pedido_con_items(PDO $pdo, string $id): ?array {
    $stmt = $pdo->prepare('SELECT * FROM pedidos WHERE id = ?');
    $stmt->execute([$id]);
    $p = $stmt->fetch();
    if (!$p) return null;
    $stmt = $pdo->prepare('SELECT nombre_producto AS nombre, talla, cantidad, precio_unitario AS precio FROM pedido_items WHERE pedido_id = ?');
    $stmt->execute([$id]);
    $p['items'] = $stmt->fetchAll();
    return $p;
}

switch ($method) {

    // ---------- GET /api/pedidos.php ----------
    // Cliente: solo los suyos. Administrador: todos (o filtrados por ?estado=, ?q=)
    case 'GET': {
        $usuario = requerir_sesion();

        if (es_administrador()) {
            $sql = 'SELECT * FROM pedidos WHERE 1=1';
            $params = [];
            if (!empty($_GET['estado']) && $_GET['estado'] !== 'todos') {
                $sql .= ' AND estado = ?';
                $params[] = $_GET['estado'];
            }
            if (!empty($_GET['q'])) {
                $sql .= ' AND (email_cliente LIKE ? OR id LIKE ?)';
                $params[] = '%' . $_GET['q'] . '%';
                $params[] = '%' . $_GET['q'] . '%';
            }
            $sql .= ' ORDER BY fecha DESC';
            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);
        } else {
            $stmt = $pdo->prepare('SELECT * FROM pedidos WHERE email_cliente = ? ORDER BY fecha DESC');
            $stmt->execute([$usuario['email']]);
        }

        $pedidos = $stmt->fetchAll();
        foreach ($pedidos as &$p) {
            $stmt2 = $pdo->prepare('SELECT nombre_producto AS nombre, talla, cantidad, precio_unitario AS precio FROM pedido_items WHERE pedido_id = ?');
            $stmt2->execute([$p['id']]);
            $p['items'] = $stmt2->fetchAll();
        }
        responder(['ok' => true, 'pedidos' => $pedidos]);
        break;
    }

    // ---------- POST /api/pedidos.php ----------
    // Confirmar pedido (checkout). Requiere: nombre, email, direccion, metodo_pago, items[]
    case 'POST': {
        $b = body_json();
        $nombre  = trim($b['nombre'] ?? '');
        $email   = trim($b['email'] ?? '');
        $dir     = trim($b['direccion'] ?? '');
        $metodo  = $b['metodo_pago'] ?? '';
        $items   = $b['items'] ?? [];
        $cupon   = trim($b['cupon'] ?? '');

        if (!$nombre || !$email || !$dir) error_json('Completa nombre, correo y dirección.');
        $metodoNormalizado = in_array($metodo, ['Tarjeta', 'Tarjeta de débito'], true) ? 'Tarjeta de débito' : $metodo;
        if (!in_array($metodoNormalizado, ['Tarjeta de débito', 'PSE', 'Nequi', 'Daviplata', 'WhatsApp'])) {
            error_json('Método de pago inválido.');
        }
        if (!$items || !is_array($items)) error_json('El carrito está vacío.');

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

        $subtotal = 0;
        foreach ($items as $it) {
            $subtotal += ($it['precio'] ?? 0) * ($it['cantidad'] ?? 1);
        }
        $envio = $subtotal > 0 ? 12000 : 0;
        $descuento = 0;

        if ($cupon) {
            $stmt = $pdo->prepare('SELECT * FROM cupones WHERE codigo = ? AND activo = 1 AND (vigencia IS NULL OR vigencia >= CURDATE()) AND usos_actuales < usos_max');
            $stmt->execute([$cupon]);
            $c = $stmt->fetch();
            if ($c) {
                $descuento = $c['tipo'] === 'porcentaje' ? round($subtotal * $c['valor'] / 100) : $c['valor'];
                $pdo->prepare('UPDATE cupones SET usos_actuales = usos_actuales + 1 WHERE id = ?')->execute([$c['id']]);
            }
        }
        $total = $subtotal + $envio - $descuento;
        $numPedido = 'MOD-' . substr((string) time(), -6);

        $usuario = usuario_actual();
        $usuarioId = $usuario['id'] ?? null;

        $pdo->beginTransaction();
        $pdo->prepare('INSERT INTO pedidos (id, usuario_id, email_cliente, nombre_cliente, direccion, metodo_pago, subtotal, envio, descuento, total, estado)
                       VALUES (?,?,?,?,?,?,?,?,?,?,\'Pendiente\')')
            ->execute([$numPedido, $usuarioId, $email, $nombre, $dir, $metodoNormalizado, $subtotal, $envio, $descuento, $total]);

        $stmtItem = $pdo->prepare('INSERT INTO pedido_items (pedido_id, producto_id, nombre_producto, talla, cantidad, precio_unitario) VALUES (?,?,?,?,?,?)');
        foreach ($items as $it) {
            $stmtItem->execute([$numPedido, $it['id'] ?? null, $it['nombre'], $it['talla'] ?? null, $it['cantidad'] ?? 1, $it['precio']]);
        }
        $referenciaPago = 'MODAZZ-PAY-' . strtoupper(substr(uniqid(), -8));
        $pdo->prepare('INSERT INTO pagos (pedido_id, referencia, metodo, monto, estado) VALUES (?,?,?,?,?)')
            ->execute([$numPedido, $referenciaPago, $metodoNormalizado, $total, 'Pendiente']);
        $pdo->commit();

        responder(['ok' => true, 'pedido' => pedido_con_items($pdo, $numPedido), 'pago' => [
            'referencia' => $referenciaPago,
            'metodo' => $metodo,
            'monto' => $total,
            'estado' => 'Pendiente'
        ]], 201);
        break;
    }

    // ---------- PUT /api/pedidos.php?id=MOD-xxxxx ----------
    // Cambiar estado del pedido (solo Administrador)
    case 'PUT': {
        requerir_admin();
        $id = $_GET['id'] ?? '';
        if (!$id) error_json('Falta el id del pedido.');
        $b = body_json();
        $estado = $b['estado'] ?? '';
        if (!in_array($estado, ['Pendiente', 'En proceso', 'Enviado', 'Entregado', 'Cancelado'])) {
            error_json('Estado inválido.');
        }
        $pdo->prepare('UPDATE pedidos SET estado = ? WHERE id = ?')->execute([$estado, $id]);
        responder(['ok' => true, 'pedido' => pedido_con_items($pdo, $id)]);
        break;
    }

    // ---------- DELETE /api/pedidos.php?id=MOD-xxxxx ----------
    case 'DELETE': {
        requerir_admin();
        $id = $_GET['id'] ?? '';
        if (!$id) error_json('Falta el id del pedido.');
        $pdo->prepare('DELETE FROM pedidos WHERE id = ?')->execute([$id]);
        responder(['ok' => true]);
        break;
    }

    default:
        error_json('Método no soportado.', 405);
}
