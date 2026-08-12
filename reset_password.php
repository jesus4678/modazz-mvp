<?php
/**
 * Script para regenerar contraseñas de usuarios
 * Accede a: http://localhost/MODAZZ/reset_password.php
 */

require_once __DIR__ . '/config/database.php';

// Proteger acceso (solo localhost)
if ($_SERVER['REMOTE_ADDR'] !== '127.0.0.1' && $_SERVER['REMOTE_ADDR'] !== '::1') {
    die('Acceso denegado. Este script solo funciona en localhost.');
}

$mensaje = '';
$error = '';

// Si se envía el formulario
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = trim($_POST['email'] ?? '');
    $nueva_pass = trim($_POST['password'] ?? '');
    
    if (!$email || !$nueva_pass) {
        $error = 'Completa todos los campos';
    } elseif (strlen($nueva_pass) < 6) {
        $error = 'La contraseña debe tener mínimo 6 caracteres';
    } else {
        try {
            // Verificar que el usuario existe
            $stmt = $pdo->prepare('SELECT id FROM usuarios WHERE email = ?');
            $stmt->execute([$email]);
            $usuario = $stmt->fetch();
            
            if (!$usuario) {
                $error = 'Usuario no encontrado';
            } else {
                // Generar hash
                $hash = password_hash($nueva_pass, PASSWORD_BCRYPT);
                
                // Actualizar contraseña
                $stmt = $pdo->prepare('UPDATE usuarios SET password_hash = ? WHERE email = ?');
                $stmt->execute([$hash, $email]);
                
                $mensaje = "✅ Contraseña actualizada para: <strong>$email</strong>";
            }
        } catch (Exception $e) {
            $error = 'Error: ' . $e->getMessage();
        }
    }
}

?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Resetear Contraseña - MODAZZ</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: 'Montserrat', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
        }
        .container {
            background: white;
            border-radius: 12px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.2);
            max-width: 500px;
            width: 100%;
            padding: 40px;
        }
        h1 {
            color: #333;
            margin-bottom: 10px;
            font-size: 28px;
            text-align: center;
        }
        .subtitle {
            color: #666;
            font-size: 14px;
            text-align: center;
            margin-bottom: 30px;
        }
        .form-group {
            margin-bottom: 20px;
        }
        label {
            display: block;
            color: #333;
            font-weight: 600;
            margin-bottom: 8px;
            font-size: 14px;
        }
        input {
            width: 100%;
            padding: 12px;
            border: 1px solid #ddd;
            border-radius: 6px;
            font-size: 14px;
            font-family: inherit;
            transition: border-color 0.3s;
        }
        input:focus {
            outline: none;
            border-color: #667eea;
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }
        button {
            width: 100%;
            padding: 12px;
            background: #667eea;
            color: white;
            border: none;
            border-radius: 6px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            transition: background 0.3s;
        }
        button:hover {
            background: #764ba2;
        }
        .message {
            padding: 15px;
            border-radius: 6px;
            margin-bottom: 20px;
            font-size: 14px;
        }
        .success {
            background: #d4edda;
            color: #155724;
            border: 1px solid #c3e6cb;
        }
        .error {
            background: #f8d7da;
            color: #721c24;
            border: 1px solid #f5c6cb;
        }
        .usuarios-default {
            background: #e7f3ff;
            border: 1px solid #b3d9ff;
            border-radius: 6px;
            padding: 15px;
            margin-top: 30px;
            font-size: 12px;
            color: #004085;
        }
        .usuarios-default h3 {
            margin-bottom: 10px;
            color: #002752;
        }
        .usuarios-default code {
            background: white;
            padding: 2px 6px;
            border-radius: 3px;
            font-family: 'Courier New', monospace;
            font-size: 11px;
        }
        .usuarios-default p {
            margin: 8px 0;
            line-height: 1.6;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🔐 Resetear Contraseña</h1>
        <p class="subtitle">Solo disponible en localhost</p>

        <?php if ($mensaje): ?>
            <div class="message success"><?php echo $mensaje; ?></div>
        <?php endif; ?>

        <?php if ($error): ?>
            <div class="message error"><?php echo $error; ?></div>
        <?php endif; ?>

        <form method="POST">
            <div class="form-group">
                <label for="email">Email del Usuario</label>
                <input type="email" id="email" name="email" placeholder="admin@modazz.com" required>
            </div>

            <div class="form-group">
                <label for="password">Nueva Contraseña</label>
                <input type="password" id="password" name="password" placeholder="Mínimo 6 caracteres" required minlength="6">
            </div>

            <button type="submit">Actualizar Contraseña</button>
        </form>

        <div class="usuarios-default">
            <h3>📋 Usuarios por Defecto</h3>
            <p><strong>Administrador:</strong></p>
            <p>Email: <code>admin@modazz.com</code></p>
            <p>Contraseña: <code>modazz2026</code></p>
            <p style="margin-top: 12px;"><strong>Usuarios de Prueba:</strong></p>
            <p>Puedes crear nuevas cuentas con el formulario de registro.</p>
        </div>
    </div>
</body>
</html>
