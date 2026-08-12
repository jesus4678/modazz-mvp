<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/helpers.php';

$method = $_SERVER['REQUEST_METHOD'];

/** Trae un producto con sus tallas/stock anidados */
function producto_con_tallas(PDO $pdo, int $id): ?array {
    $stmt = $pdo->prepare('SELECT * FROM productos WHERE id = ?');
    $stmt->execute([$id]);
    $p = $stmt->fetch();
    if (!$p) return null;

    $stmt = $pdo->prepare('SELECT talla, stock FROM producto_tallas WHERE producto_id = ?');
    $stmt->execute([$id]);
    $p['tallas'] = $stmt->fetchAll();
    return $p;
}

switch ($method) {

    // ---------- GET /api/productos.php ----------
    // Soporta filtros: ?categoria=damas&precio_max=300000&q=texto
    case 'GET': {
        if (isset($_GET['id'])) {
            $p = producto_con_tallas($pdo, (int) $_GET['id']);
            if (!$p) error_json('Producto no encontrado.', 404);
            responder(['ok' => true, 'producto' => $p]);
        }

        $sql = 'SELECT * FROM productos WHERE activo = 1';
        $params = [];

        if (!empty($_GET['categoria']) && $_GET['categoria'] !== 'todos') {
            $sql .= ' AND categoria = ?';
            $params[] = $_GET['categoria'];
        }
        if (!empty($_GET['precio_max'])) {
            $sql .= ' AND precio <= ?';
            $params[] = $_GET['precio_max'];
        }
        if (!empty($_GET['q'])) {
            $sql .= ' AND nombre LIKE ?';
            $params[] = '%' . $_GET['q'] . '%';
        }
        $sql .= ' ORDER BY id';

        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $productos = $stmt->fetchAll();

        foreach ($productos as &$p) {
            $stmt2 = $pdo->prepare('SELECT talla, stock FROM producto_tallas WHERE producto_id = ?');
            $stmt2->execute([$p['id']]);
            $p['tallas'] = $stmt2->fetchAll();
        }
        responder(['ok' => true, 'productos' => $productos]);
        break;
    }

    // ---------- POST /api/productos.php ----------
    // Crear producto nuevo (solo Administrador)
    case 'POST': {
        requerir_admin();
        $b = body_json();
        foreach (['nombre', 'precio', 'categoria'] as $campo) {
            if (empty($b[$campo])) error_json("El campo $campo es obligatorio.");
        }

        $pdo->beginTransaction();
        $stmt = $pdo->prepare('INSERT INTO productos (nombre, precio, categoria, imagen, descripcion, nuevo) VALUES (?,?,?,?,?,?)');
        $stmt->execute([$b['nombre'], $b['precio'], $b['categoria'], $b['imagen'] ?? '', $b['descripcion'] ?? '', !empty($b['nuevo']) ? 1 : 0]);
        $id = (int) $pdo->lastInsertId();

        if (!empty($b['tallas']) && is_array($b['tallas'])) {
            $stmtT = $pdo->prepare('INSERT INTO producto_tallas (producto_id, talla, stock) VALUES (?,?,?)');
            foreach ($b['tallas'] as $t => $stock) {
                $stmtT->execute([$id, $t, (int) $stock]);
            }
        }
        $pdo->commit();
        responder(['ok' => true, 'producto' => producto_con_tallas($pdo, $id)], 201);
        break;
    }

    // ---------- PUT /api/productos.php?id=1 ----------
    // Editar producto (solo Administrador)
    case 'PUT': {
        requerir_admin();
        $id = (int) ($_GET['id'] ?? 0);
        if (!$id) error_json('Falta el id del producto.');
        $b = body_json();

        $stmt = $pdo->prepare('UPDATE productos SET nombre=?, precio=?, categoria=?, imagen=?, descripcion=?, nuevo=? WHERE id=?');
        $stmt->execute([
            $b['nombre'] ?? '', $b['precio'] ?? 0, $b['categoria'] ?? 'damas',
            $b['imagen'] ?? '', $b['descripcion'] ?? '', !empty($b['nuevo']) ? 1 : 0, $id
        ]);

        if (!empty($b['tallas']) && is_array($b['tallas'])) {
            $pdo->prepare('DELETE FROM producto_tallas WHERE producto_id = ?')->execute([$id]);
            $stmtT = $pdo->prepare('INSERT INTO producto_tallas (producto_id, talla, stock) VALUES (?,?,?)');
            foreach ($b['tallas'] as $t => $stock) {
                $stmtT->execute([$id, $t, (int) $stock]);
            }
        }
        responder(['ok' => true, 'producto' => producto_con_tallas($pdo, $id)]);
        break;
    }

    // ---------- DELETE /api/productos.php?id=1 ----------
    case 'DELETE': {
        requerir_admin();
        $id = (int) ($_GET['id'] ?? 0);
        if (!$id) error_json('Falta el id del producto.');
        $pdo->prepare('DELETE FROM productos WHERE id = ?')->execute([$id]);
        responder(['ok' => true]);
        break;
    }

    default:
        error_json('Método no soportado.', 405);
}
