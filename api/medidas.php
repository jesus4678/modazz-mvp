<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/helpers.php';

$pdo->exec("CREATE TABLE IF NOT EXISTS medidas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    tipo VARCHAR(20) NOT NULL,
    unidad VARCHAR(5) NOT NULL DEFAULT 'cm',
    campos_json JSON NOT NULL,
    talla_calculada VARCHAR(20),
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    UNIQUE KEY unique_usuario_tipo (usuario_id, tipo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {

    // ---------- GET /api/medidas.php ----------
    // Cliente: solo las suyas. Administrador: todas.
    case 'GET': {
        $usuario = requerir_sesion();
        if (es_administrador()) {
            $stmt = $pdo->query('SELECT m.*, u.email AS usuario_email FROM medidas m LEFT JOIN usuarios u ON u.id = m.usuario_id ORDER BY m.fecha DESC');
        } else {
            $stmt = $pdo->prepare('SELECT * FROM medidas WHERE usuario_id = ? ORDER BY fecha DESC');
            $stmt->execute([$usuario['id']]);
        }
        $filas = $stmt->fetchAll();
        foreach ($filas as &$f) {
            $f['campos'] = json_decode($f['campos_json'], true);
            unset($f['campos_json']);
        }
        responder(['ok' => true, 'medidas' => $filas]);
        break;
    }

    // ---------- POST /api/medidas.php ----------
    // Guarda o actualiza el perfil de medidas de un tipo (damas/caballeros/ninos)
    case 'POST': {
        $usuario = requerir_sesion();
        $b = body_json();
        $tipo   = $b['tipo'] ?? '';
        $unidad = $b['unidad'] ?? 'cm';
        $campos = $b['campos'] ?? [];
        $tallaCalculada = $b['talla_calculada'] ?? null;

        if (!in_array($tipo, ['damas', 'caballeros', 'ninos'])) error_json('Tipo de medida inválido.');

        $stmt = $pdo->prepare('SELECT id FROM medidas WHERE usuario_id = ? AND tipo = ?');
        $stmt->execute([$usuario['id'], $tipo]);
        $existente = $stmt->fetch();

        $camposJson = json_encode($campos, JSON_UNESCAPED_UNICODE);

        if ($existente) {
            $pdo->prepare('UPDATE medidas SET unidad=?, campos_json=?, talla_calculada=?, fecha=NOW() WHERE id=?')
                ->execute([$unidad, $camposJson, $tallaCalculada, $existente['id']]);
        } else {
            $pdo->prepare('INSERT INTO medidas (usuario_id, tipo, unidad, campos_json, talla_calculada) VALUES (?,?,?,?,?)')
                ->execute([$usuario['id'], $tipo, $unidad, $camposJson, $tallaCalculada]);
        }
        responder(['ok' => true]);
        break;
    }

    // ---------- DELETE /api/medidas.php?id=1 ----------
    case 'DELETE': {
        $usuario = requerir_sesion();
        $id = (int) ($_GET['id'] ?? 0);
        if (!$id) error_json('Falta el id.');

        if (es_administrador()) {
            $pdo->prepare('DELETE FROM medidas WHERE id = ?')->execute([$id]);
        } else {
            $pdo->prepare('DELETE FROM medidas WHERE id = ? AND usuario_id = ?')->execute([$id, $usuario['id']]);
        }
        responder(['ok' => true]);
        break;
    }

    default:
        error_json('Método no soportado.', 405);
}
