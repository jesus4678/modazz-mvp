<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/helpers.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    error_json('Método no permitido', 405);
}

$datos = body_json();
$email = trim($datos['email'] ?? '');
$clave = trim($datos['password'] ?? ($datos['clave'] ?? ''));

// Validar campos
if (!$email || !$clave) {
    error_json('Email y contraseña son requeridos');
}

// Compatibilidad: "admin" se convierte a "admin@modazz.com"
if (strtolower($email) === 'admin') {
    $email = 'admin@modazz.com';
}

if (!es_email_valido($email)) {
    error_json('Email inválido');
}

// Buscar usuario
try {
    $pdo->exec("ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS estado VARCHAR(20) NOT NULL DEFAULT 'Activo'");
    $stmt = $pdo->prepare('SELECT id, nombre, email, telefono, password_hash, rol, estado FROM usuarios WHERE email = ?');
    $stmt->execute([$email]);
    $usuario = $stmt->fetch();
    
    if (!$usuario || !password_verify($clave, $usuario['password_hash'])) {
        error_json('Email o contraseña incorrectos', 401);
    }
    if (($usuario['estado'] ?? 'Activo') === 'Bloqueado') {
        error_json('Esta cuenta está bloqueada. Contacta al administrador.', 403);
    }
    
    // Crear sesión
    $_SESSION['usuario'] = [
        'id' => $usuario['id'],
        'nombre' => $usuario['nombre'],
        'email' => $usuario['email'],
        'tel' => $usuario['telefono'],
        'rol' => $usuario['rol'],
    ];
    
    registrar_log("Usuario {$email} inició sesión");
    
    responder([
        'ok' => true,
        'mensaje' => 'Sesión iniciada correctamente',
        'usuario' => $_SESSION['usuario']
    ], 200);
    
} catch (Exception $e) {
    registrar_log("Error en login: " . $e->getMessage(), 'error');
    error_json('Error al iniciar sesión', 500);
}
