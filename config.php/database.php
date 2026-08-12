<?php
/**
 * Archivo unificado config.php
 */
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Configuración de la Base de Datos
$host = 'localhost';
$db   = 'modazz_db';
$user = 'root';
$pass = '';
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$opciones = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $opciones);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'error' => 'No se pudo conectar a la base de datos: ' . $e->getMessage(),
    ]);
    exit;
}

// Funciones de ayuda comunes
function responder(array $data, int $status = 200): void {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function error_json(string $mensaje, int $status = 400): void {
    responder(['ok' => false, 'error' => $mensaje], $status);
}

function body_json(): array {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    return is_array($data) ? $data : $_POST;
}

function usuario_actual(): ?array {
    return $_SESSION['usuario'] ?? null;
}

function es_administrador(): bool {
    $u = usuario_actual();
    return $u && $u['rol'] === 'Administrador';
}

function requerir_sesion(): array {
    $u = usuario_actual();
    if (!$u) error_json('Debes iniciar sesión.', 401);
    return $u;
}

function requerir_admin(): array {
    $u = requerir_sesion();
    if ($u['rol'] !== 'Administrador') error_json('Acceso restringido a administradores.', 403);
    return $u;
}