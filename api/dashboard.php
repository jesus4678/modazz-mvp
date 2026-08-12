<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/helpers.php';

requerir_admin();

// Indicadores clave
$ingresos  = (float) $pdo->query("SELECT COALESCE(SUM(total),0) FROM pedidos WHERE estado != 'Cancelado'")->fetchColumn();
$pedidos   = (int) $pdo->query('SELECT COUNT(*) FROM pedidos')->fetchColumn();
$pendientes= (int) $pdo->query("SELECT COUNT(*) FROM pedidos WHERE estado = 'Pendiente'")->fetchColumn();
$clientes  = (int) $pdo->query("SELECT COUNT(*) FROM usuarios WHERE rol = 'Cliente'")->fetchColumn();
$productos = (int) $pdo->query('SELECT COUNT(*) FROM productos WHERE activo = 1')->fetchColumn();
$categorias= (int) $pdo->query('SELECT COUNT(DISTINCT categoria) FROM productos WHERE activo = 1')->fetchColumn();

// Ventas de los últimos 7 días
$stmt = $pdo->query("
    SELECT DATE(fecha) AS dia, COALESCE(SUM(total),0) AS total
    FROM pedidos
    WHERE fecha >= DATE_SUB(CURDATE(), INTERVAL 6 DAY) AND estado != 'Cancelado'
    GROUP BY DATE(fecha)
    ORDER BY dia
");
$ventasSemana = $stmt->fetchAll();

// Ventas por categoría (join con pedido_items -> productos)
$stmt = $pdo->query("
    SELECT p.categoria, COALESCE(SUM(pi.cantidad * pi.precio_unitario),0) AS total
    FROM pedido_items pi
    JOIN productos p ON p.id = pi.producto_id
    JOIN pedidos pe ON pe.id = pi.pedido_id AND pe.estado != 'Cancelado'
    GROUP BY p.categoria
");
$ventasCategoria = $stmt->fetchAll();

// Últimos pedidos
$ultimosPedidos = $pdo->query('SELECT id, email_cliente, total, estado, fecha FROM pedidos ORDER BY fecha DESC LIMIT 10')->fetchAll();

responder([
    'ok' => true,
    'indicadores' => [
        'ingresos_totales'      => $ingresos,
        'pedidos_totales'       => $pedidos,
        'pedidos_pendientes'    => $pendientes,
        'clientes_registrados'  => $clientes,
        'productos_activos'     => $productos,
        'categorias'            => $categorias,
    ],
    'ventas_semana'    => $ventasSemana,
    'ventas_categoria' => $ventasCategoria,
    'ultimos_pedidos'  => $ultimosPedidos,
]);
