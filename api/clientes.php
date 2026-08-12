<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/helpers.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {

    // ---------- GET /api/clientes.php ----------
    // Cliente/Vendedor: solo los que él mismo registró. Administrador: todos.
    case 'GET': {
        $usuario = requerir_sesion();
        if (es_administrador()) {
            $stmt = $pdo->query('SELECT * FROM clientes_registro ORDER BY fecha DESC');
        } else {
            $stmt = $pdo->prepare('SELECT * FROM clientes_registro WHERE propietario_id = ? ORDER BY fecha DESC');
            $stmt->execute([$usuario['id']]);
        }
        responder(['ok' => true, 'clientes' => $stmt->fetchAll()]);
        break;
    }

    // ---------- POST /api/clientes.php ----------
    case 'POST': {
        $usuario = requerir_sesion();
        $b = body_json();
        $nombre   = trim($b['nombre'] ?? '');
        $apellido = trim($b['apellido'] ?? '');
        $email    = trim($b['email'] ?? '');
        $edad     = (int) ($b['edad'] ?? 0);
        $peso     = (float) ($b['peso'] ?? 0);
        $talla    = trim($b['talla'] ?? '');

        if (!$nombre) error_json('El nombre es obligatorio.');
        if (!$apellido) error_json('El apellido es obligatorio.');
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) error_json('Ingresa un correo válido.');
        if ($edad < 1 || $edad > 120) error_json('Ingresa una edad válida.');
        if ($peso <= 0) error_json('Ingresa un peso válido.');
        if (!$talla) error_json('Selecciona una talla.');

        $stmt = $pdo->prepare('INSERT INTO clientes_registro (propietario_id, nombre, apellido, email, edad, peso, talla) VALUES (?,?,?,?,?,?,?)');
        $stmt->execute([$usuario['id'], $nombre, $apellido, $email, $edad, $peso, $talla]);

        responder(['ok' => true, 'id' => $pdo->lastInsertId()], 201);
        break;
    }

    // ---------- PUT /api/clientes.php?id=1 ----------
    case 'PUT': {
        $usuario = requerir_sesion();
        $id = (int) ($_GET['id'] ?? 0);
        if (!$id) error_json('Falta el id.');
        $b = body_json();

        $sql = 'UPDATE clientes_registro SET nombre=?, apellido=?, email=?, edad=?, peso=?, talla=? WHERE id=?';
        $params = [$b['nombre'] ?? '', $b['apellido'] ?? '', $b['email'] ?? '', (int) ($b['edad'] ?? 0), (float) ($b['peso'] ?? 0), $b['talla'] ?? '', $id];

        if (!es_administrador()) {
            $sql .= ' AND propietario_id = ?';
            $params[] = $usuario['id'];
        }
        $pdo->prepare($sql)->execute($params);
        responder(['ok' => true]);
        break;
    }

    // ---------- DELETE /api/clientes.php?id=1 ----------
    case 'DELETE': {
        $usuario = requerir_sesion();
        $id = (int) ($_GET['id'] ?? 0);
        if (!$id) error_json('Falta el id.');

        $sql = 'DELETE FROM clientes_registro WHERE id = ?';
        $params = [$id];
        if (!es_administrador()) {
            $sql .= ' AND propietario_id = ?';
            $params[] = $usuario['id'];
        }
        $pdo->prepare($sql)->execute($params);
        responder(['ok' => true]);
        break;
    }

    default:
        error_json('Método no soportado.', 405);
}
