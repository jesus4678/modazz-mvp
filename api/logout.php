<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/helpers.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    error_json('Método no permitido', 405);
}

$usuario = usuario_actual();
if ($usuario) {
    registrar_log("Usuario {$usuario['email']} cerró sesión");
}

unset($_SESSION['usuario']);
session_destroy();

responder([
    'ok' => true,
    'mensaje' => 'Sesión cerrada correctamente'
]);
