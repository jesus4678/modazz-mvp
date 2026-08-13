<?php
/**
 * GET /api/usuarios.php - Obtener lista de usuarios (admin)
 */

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/helpers.php';

header('Content-Type: application/json; charset=utf-8');

$pdo->exec("ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS estado VARCHAR(20) NOT NULL DEFAULT 'Activo'");
$pdo->exec("ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS email_verificado TINYINT(1) NOT NULL DEFAULT 1");

requerir_admin();

try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['email'])) {
        // Obtener un usuario específico
        $stmt = $pdo->prepare('SELECT id, nombre, email, telefono, rol, estado, email_verificado, fecha FROM usuarios WHERE email = ?');
        $stmt->execute([$_GET['email']]);
        $usuario = $stmt->fetch();
        responder(['ok' => true, 'usuario' => $usuario]);
    } elseif ($_SERVER['REQUEST_METHOD'] === 'GET') {
        // Obtener todos los usuarios
        $stmt = $pdo->query('SELECT id, nombre, email, telefono, rol, estado, email_verificado, fecha FROM usuarios ORDER BY fecha DESC');
        $usuarios = $stmt->fetchAll();
        
        responder(['ok' => true, 'usuarios' => $usuarios]);
    } elseif ($_SERVER['REQUEST_METHOD'] === 'PUT') {
        $id = (int) ($_GET['id'] ?? 0);
        if (!$id) error_json('Falta el id.');
        $b = body_json();
        $nombre = trim($b['nombre'] ?? '');
        $telefono = trim($b['telefono'] ?? '');
        $rol = $b['rol'] ?? 'Cliente';
        $estado = $b['estado'] ?? 'Activo';
        $verificado = array_key_exists('email_verificado', $b) ? (int) !!$b['email_verificado'] : null;
        $password = trim($b['password'] ?? '');
        if (!$nombre || !in_array($rol, ['Cliente', 'Vendedor', 'Administrador'], true)) {
            error_json('Datos de usuario inválidos.');
        }
        if (!in_array($estado, ['Activo', 'Bloqueado'], true)) error_json('Estado inválido.');
        $sets = ['nombre = ?', 'telefono = ?', 'rol = ?', 'estado = ?'];
        $params = [$nombre, $telefono, $rol, $estado];
        if ($verificado !== null) { $sets[] = 'email_verificado = ?'; $params[] = $verificado; }
        if ($password !== '') {
            if (strlen($password) < 6) error_json('La contraseña debe tener mínimo 6 caracteres.');
            $sets[] = 'password_hash = ?'; $params[] = password_hash($password, PASSWORD_BCRYPT);
        }
        $params[] = $id;
        $pdo->prepare('UPDATE usuarios SET ' . implode(', ', $sets) . ' WHERE id = ?')->execute($params);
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
