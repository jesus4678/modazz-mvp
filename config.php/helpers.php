<?php
/**
 * Funciones comunes usadas por todos los endpoints de la API.
 * Reemplaza lo que antes hacían getSesion()/setSesion() con localStorage,
 * ahora usando la sesión nativa de PHP (más segura, no manipulable desde el navegador).
 */

session_start();
header('Content-Type: application/json; charset=utf-8');

// Habilita peticiones fetch() desde el mismo origen (XAMPP sirviendo todo junto,
// así que normalmente no hace falta CORS, pero lo dejamos por si usas Live Server aparte).
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

function responder($data, int $status = 200) {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function error_json(string $mensaje, int $status = 400) {
    responder(['ok' => false, 'error' => $mensaje], $status);
}

function body_json(): array {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

/** Devuelve el usuario en sesión (o null) */
function usuario_actual(): ?array {
    return $_SESSION['usuario'] ?? null;
}

function es_administrador(): bool {
    $u = usuario_actual();
    return $u && $u['rol'] === 'Administrador';
}

/** Corta la ejecución si no hay sesión iniciada */
function requerir_sesion(): array {
    $u = usuario_actual();
    if (!$u) error_json('Debes iniciar sesión.', 401);
    return $u;
}

/** Corta la ejecución si el usuario no es Administrador */
function requerir_admin(): array {
    $u = requerir_sesion();
    if ($u['rol'] !== 'Administrador') error_json('Acceso restringido a administradores.', 403);
    return $u;
}
