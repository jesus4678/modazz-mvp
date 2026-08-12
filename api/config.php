<?php
/**
 * Configuración API MODAZZ (DEPRECATED)
 * Este archivo se mantiene por compatibilidad. 
 * Usa config/database.php y config/helpers.php en su lugar.
 */

// Incluir configuración correcta
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/helpers.php';

// Compatibilidad: usar $pdo como $conexion
if (!isset($conexion)) {
    $conexion = $pdo ?? null;
}

// Headers JSON
header('Content-Type: application/json; charset=utf-8');

/** Lee el cuerpo de la petición como JSON o como form-urlencoded (POST normal). */
function leerEntrada(): array {
    return body_json();
}
