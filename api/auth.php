<?php
// api/auth.php — Login: valida email + contraseña contra la tabla usuarios

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit; }

require_once __DIR__ . '/../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  echo json_encode(['error' => 'Método no permitido']);
  exit;
}

$body = json_decode(file_get_contents('php://input'), true);

if (empty($body['email']) || empty($body['password'])) {
  http_response_code(400);
  echo json_encode(['error' => 'email y password son obligatorios']);
  exit;
}

$stmt = $pdo->prepare('SELECT * FROM usuarios WHERE email = ?');
$stmt->execute([$body['email']]);
$usuario = $stmt->fetch();

if (!$usuario || !password_verify($body['password'], $usuario['password_hash'])) {
  http_response_code(401);
  echo json_encode(['error' => 'Correo o contraseña incorrectos']);
  exit;
}

if (($usuario['estado'] ?? 'Activo') === 'Bloqueado') {
  http_response_code(403);
  echo json_encode(['error' => 'Esta cuenta está bloqueada. Contacta al administrador.']);
  exit;
}

// Nunca devolver el hash de la contraseña al frontend
unset($usuario['password_hash']);

echo json_encode(['success' => true, 'usuario' => $usuario]);
