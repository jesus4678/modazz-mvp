<?php
/**
 * Funciones auxiliares para MODAZZ
 */

/**
 * Lee el body de una petición JSON o formulario
 */
function body_json(): array {
    $raw = file_get_contents('php://input');
    $json = json_decode($raw, true);
    if (is_array($json)) {
        return $json;
    }
    return $_POST ?? [];
}

/**
 * Envía una respuesta JSON y termina
 */
function responder(array $data, int $status = 200): void {
    global $pdo;
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

/**
 * Envía un error JSON y termina
 */
function error_json(string $mensaje, int $status = 400): void {
    responder(['ok' => false, 'error' => $mensaje], $status);
}

/**
 * Obtiene el usuario actual de la sesión
 */
function usuario_actual(): ?array {
    return $_SESSION['usuario'] ?? null;
}

/**
 * Requiere que el usuario esté logueado, sino retorna error
 */
function requerir_sesion(): array {
    if (!isset($_SESSION['usuario'])) {
        error_json('Debes iniciar sesión.', 401);
    }
    return $_SESSION['usuario'];
}

/**
 * Requiere que el usuario sea administrador
 */
function requerir_admin(): void {
    $usuario = requerir_sesion();
    if ($usuario['rol'] !== 'Administrador') {
        error_json('Solo administradores pueden hacer esto.', 403);
    }
}

/**
 * Verifica si el usuario actual es administrador
 */
function es_administrador(): bool {
    return isset($_SESSION['usuario']) && $_SESSION['usuario']['rol'] === 'Administrador';
}

/**
 * Verifica si el usuario actual es vendedor
 */
function es_vendedor(): bool {
    return isset($_SESSION['usuario']) && $_SESSION['usuario']['rol'] === 'Vendedor';
}

/**
 * Genera un ID único para pedidos
 */
function generar_id_pedido(): string {
    return 'MOD-' . substr((string)time(), -6) . '-' . strtoupper(substr(uniqid(), -4));
}

/**
 * Valida un email
 */
function es_email_valido(string $email): bool {
    return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}

/**
 * Encripta una contraseña
 */
function encriptar_password(string $pass): string {
    return password_hash($pass, PASSWORD_BCRYPT);
}

/**
 * Verifica una contraseña contra su hash
 */
function verificar_password(string $pass, string $hash): bool {
    return password_verify($pass, $hash);
}

/**
 * Sanitiza una cadena
 */
function sanitizar(string $texto): string {
    return trim(htmlspecialchars($texto, ENT_QUOTES, 'UTF-8'));
}

/**
 * Registra un error en un archivo de log
 */
function registrar_log(string $mensaje, string $tipo = 'info'): void {
    $fecha = date('Y-m-d H:i:s');
    $log = "[$fecha] [$tipo] $mensaje\n";
    $archivo = __DIR__ . '/../logs/app.log';
    @file_put_contents($archivo, $log, FILE_APPEND);
}

?>
