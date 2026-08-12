<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/helpers.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

switch ("$method:$action") {

    // ---------- GET /api/cupones.php?action=validar&codigo=MODAZZ15 ----------
    // Uso público: valida un cupón durante el checkout sin exponer la lista completa.
    case 'GET:validar': {
        $codigo = strtoupper(trim($_GET['codigo'] ?? ''));
        if (!$codigo) error_json('Ingresa un código de cupón.');

        $stmt = $pdo->prepare('SELECT codigo, tipo, valor FROM cupones WHERE codigo = ? AND activo = 1 AND (vigencia IS NULL OR vigencia >= CURDATE()) AND usos_actuales < usos_max');
        $stmt->execute([$codigo]);
        $c = $stmt->fetch();
        if (!$c) error_json('Cupón no válido o vencido.', 404);
        responder(['ok' => true, 'cupon' => $c]);
        break;
    }

    // ---------- GET /api/cupones.php ----------
    // Listado completo (solo Administrador)
    case 'GET:': {
        requerir_admin();
        $cupones = $pdo->query('SELECT * FROM cupones ORDER BY id DESC')->fetchAll();
        responder(['ok' => true, 'cupones' => $cupones]);
        break;
    }

    // ---------- POST /api/cupones.php ----------
    case 'POST:': {
        requerir_admin();
        $b = body_json();
        $codigo = strtoupper(trim($b['codigo'] ?? ''));
        if (!$codigo) error_json('El código es obligatorio.');

        $stmt = $pdo->prepare('INSERT INTO cupones (codigo, tipo, valor, usos_max, vigencia, activo) VALUES (?,?,?,?,?,?)');
        $stmt->execute([
            $codigo,
            $b['tipo'] ?? 'porcentaje',
            $b['valor'] ?? 0,
            $b['usos_max'] ?? 100,
            $b['vigencia'] ?? null,
            !empty($b['activo']) ? 1 : 0
        ]);
        responder(['ok' => true, 'id' => $pdo->lastInsertId()], 201);
        break;
    }

    // ---------- PUT /api/cupones.php?id=1 ----------
    // Activar/desactivar o editar cupón (solo Administrador)
    case 'PUT:': {
        requerir_admin();
        $id = (int) ($_GET['id'] ?? 0);
        if (!$id) error_json('Falta el id.');
        $b = body_json();
        $pdo->prepare('UPDATE cupones SET tipo=?, valor=?, usos_max=?, vigencia=?, activo=? WHERE id=?')
            ->execute([$b['tipo'] ?? 'porcentaje', $b['valor'] ?? 0, $b['usos_max'] ?? 100, $b['vigencia'] ?? null, !empty($b['activo']) ? 1 : 0, $id]);
        responder(['ok' => true]);
        break;
    }

    // ---------- DELETE /api/cupones.php?id=1 ----------
    case 'DELETE:': {
        requerir_admin();
        $id = (int) ($_GET['id'] ?? 0);
        if (!$id) error_json('Falta el id.');
        $pdo->prepare('DELETE FROM cupones WHERE id = ?')->execute([$id]);
        responder(['ok' => true]);
        break;
    }

    default:
        error_json('Acción no encontrada.', 404);
}
