<?php
// api/debug_check.php — diagnóstico: a qué servidor/base se está conectando realmente PHP
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/database.php';

$info = $pdo->query("SELECT DATABASE() AS base_actual, @@hostname AS host, @@port AS puerto, @@datadir AS carpeta_datos, VERSION() AS version")->fetch();

$count = $pdo->query("SELECT COUNT(*) AS total FROM usuarios")->fetch();

$filas = $pdo->query("SELECT id, nombre, email FROM usuarios")->fetchAll();

echo json_encode([
  'conexion' => $info,
  'total_usuarios' => $count['total'],
  'usuarios' => $filas
], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
