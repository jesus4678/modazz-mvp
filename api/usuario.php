<?php
/**
 * GET /api/usuario.php - Obtener datos del usuario autenticado
 * POST /api/usuario.php - Actualizar datos del usuario
 */

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/helpers.php';

header('Content-Type: application/json; charset=utf-8');

$usuario = usuario_actual();

// GET - Obtener usuario actual
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (!$usuario) {
        error_json('No autenticado', 401);
    }
    
    responder([
        'ok' => true,
        'usuario' => $usuario
    ]);
}

// POST - Actualizar datos del usuario
elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!$usuario) {
        error_json('No autenticado', 401);
    }
    
    $datos = body_json();
    $nombre = trim($datos['nombre'] ?? '');
    $tel = trim($datos['telefono'] ?? '');
    
    if (!$nombre && !$tel) {
        error_json('No hay datos para actualizar');
    }
    
    try {
        $sql = 'UPDATE usuarios SET ';
        $params = [];
        $campos = [];
        
        if ($nombre) {
            $campos[] = 'nombre = ?';
            $params[] = $nombre;
        }
        if ($tel) {
            $campos[] = 'telefono = ?';
            $params[] = $tel;
        }
        
        $sql .= implode(', ', $campos) . ' WHERE id = ?';
        $params[] = $usuario['id'];
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        
        // Actualizar sesión
        if ($nombre) $_SESSION['usuario']['nombre'] = $nombre;
        if ($tel) $_SESSION['usuario']['tel'] = $tel;
        
        responder([
            'ok' => true,
            'mensaje' => 'Datos actualizados correctamente',
            'usuario' => $_SESSION['usuario']
        ]);
        
    } catch (Exception $e) {
        registrar_log("Error actualizar usuario: " . $e->getMessage(), 'error');
        error_json('Error al actualizar datos', 500);
    }
}

else {
    error_json('Método no permitido', 405);
}
?>
