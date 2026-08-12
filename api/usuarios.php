<?php
/**
 * GET /api/usuarios.php - Obtener lista de usuarios (admin)
 */

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/helpers.php';

header('Content-Type: application/json; charset=utf-8');

requerir_admin();

try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['email'])) {
        // Obtener un usuario específico
        $stmt = $pdo->prepare('SELECT id, nombre, email, telefono, rol, fecha FROM usuarios WHERE email = ?');
        $stmt->execute([$_GET['email']]);
        $usuario = $stmt->fetch();
        responder(['ok' => true, 'usuario' => $usuario]);
    } elseif ($_SERVER['REQUEST_METHOD'] === 'GET') {
        // Obtener todos los usuarios
        $stmt = $pdo->query('SELECT id, nombre, email, telefono, rol, fecha FROM usuarios ORDER BY fecha DESC');
        $usuarios = $stmt->fetchAll();
        
        responder(['ok' => true, 'usuarios' => $usuarios]);
    } elseif ($_SERVER['REQUEST_METHOD'] === 'PUT') {
        $id = (int) ($_GET['id'] ?? 0);
        if (!$id) error_json('Falta el id.');
        $b = body_json();
        $nombre = trim($b['nombre'] ?? '');
        $telefono = trim($b['telefono'] ?? '');
        $rol = $b['rol'] ?? 'Cliente';
        if (!$nombre || !in_array($rol, ['Cliente', 'Vendedor', 'Administrador'], true)) {
            error_json('Datos de usuario inválidos.');
        }
        $pdo->prepare('UPDATE usuarios SET nombre = ?, telefono = ?, rol = ? WHERE id = ?')
            ->execute([$nombre, $telefono, $rol, $id]);
        responder(['ok' => true]);
    } elseif ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
        $id = (int) ($_GET['id'] ?? 0);
        if (!$id) error_json('Falta el id.');
        $pdo->prepare('DELETE FROM usuarios WHERE id = ?')->execute([$id]);
        responder(['ok' => true]);
    } else {
        error_json('Método no permitido', 405);
    }
} catch (Exception $e) {
    registrar_log("Error cargando usuarios: " . $e->getMessage(), 'error');
    error_json('Error al cargar usuarios', 500);
}
?>
      http_response_code(400);
      echo json_encode(['error' => 'email es obligatorio']);
      exit;
    }
    $stmt = $pdo->prepare('DELETE FROM usuarios WHERE email = ?');
    $stmt->execute([$email]);
    echo json_encode(['success' => true]);
    break;

  default:
    http_response_code(405);
    echo json_encode(['error' => 'Método no permitido']);
}
