<?php
/**
 * Conexión a la base de datos MODAZZ
 */

// Evitar errores si session ya está iniciada
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Configuración de la conexión
$host = 'localhost';
$db   = 'modazz_db';
$user = 'root';
$pass = '';
$charset = 'utf8mb4';

// DSN para PDO
$dsn = "mysql:host=$host;dbname=$db;charset=$charset";

// Opciones de PDO
$opciones = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

// Conectar a la base de datos
try {
    $pdo = new PDO($dsn, $user, $pass, $opciones);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'error' => 'No se pudo conectar a la base de datos modazz_db. Verifica que MySQL esté iniciado en XAMPP y que hayas importado database.sql.',
        'detalles' => $e->getMessage()
    ]);
    exit;
}
?>
