<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/helpers.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    error_json('Método no permitido', 405);
}

$datos = body_json();
$nombre = trim($datos['nombre'] ?? '');
$email = trim($datos['email'] ?? '');
$clave = trim($datos['password'] ?? ($datos['clave'] ?? ''));
$tel = trim($datos['telefono'] ?? ($datos['tel'] ?? ''));

// Validaciones
if (!$nombre) error_json('El nombre es requerido');
if (!$email) error_json('El email es requerido');
if (!$clave) error_json('La contraseña es requerida');

if (!es_email_valido($email)) {
    error_json('Email inválido');
}

if (strlen($clave) < 6) {
    error_json('La contraseña debe tener mínimo 6 caracteres');
}

// Verificar si el email ya existe
try {
    $stmt = $pdo->prepare('SELECT id FROM usuarios WHERE email = ?');
    $stmt->execute([$email]);
    if ($stmt->fetch()) {
        error_json('Este email ya está registrado', 409);
    }
    
    // Encriptar contraseña
    $hash = encriptar_password($clave);
    
    // Crear usuario
    $stmt = $pdo->prepare(
        'INSERT INTO usuarios (nombre, email, telefono, password_hash, rol) VALUES (?, ?, ?, ?, ?)'
    );
    $stmt->execute([$nombre, $email, $tel, $hash, 'Cliente']);
    
    $usuarioId = $pdo->lastInsertId();
    
    // Crear sesión
    $_SESSION['usuario'] = [
        'id' => $usuarioId,
        'nombre' => $nombre,
        'email' => $email,
        'tel' => $tel,
        'rol' => 'Cliente',
    ];
    
    registrar_log("Nuevo usuario registrado: {$email}");
    
    responder([
        'ok' => true,
        'mensaje' => 'Registro exitoso, bienvenido a MODAZZ',
        'usuario' => $_SESSION['usuario']
    ], 201);
    
} catch (Exception $e) {
    registrar_log("Error en registro: " . $e->getMessage(), 'error');
    error_json('Error al registrarse', 500);
}
