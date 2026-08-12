<?php
/**
 * Script de verificación y configuración de la base de datos MODAZZ
 * Accede a: http://localhost/MODAZZ/setup.php
 */

$host = 'localhost';
$db   = 'modazz_db';
$user = 'root';
$pass = '';
$charset = 'utf8mb4';

// Resultado de verificación
$resultado = [
    'conexion' => false,
    'db_existe' => false,
    'tablas' => [],
    'errores' => [],
    'detalles' => []
];

// ============================================
// 1. Verificar conexión MySQL
// ============================================
try {
    $pdo = new PDO("mysql:host=$host;charset=$charset", $user, $pass);
    $resultado['conexion'] = true;
    $resultado['detalles'][] = '✅ Conexión a MySQL exitosa';
} catch (PDOException $e) {
    $resultado['errores'][] = '❌ Error de conexión MySQL: ' . $e->getMessage();
    $resultado['detalles'][] = 'Verifica que MySQL esté iniciado en XAMPP';
    mostrar_resultado($resultado);
    exit;
}

// ============================================
// 2. Verificar si existe la base de datos
// ============================================
try {
    $stmt = $pdo->query("SELECT SCHEMA_NAME FROM INFORMATION_SCHEMA.SCHEMATA WHERE SCHEMA_NAME = '$db'");
    if ($stmt->fetch()) {
        $resultado['db_existe'] = true;
        $resultado['detalles'][] = "✅ Base de datos '$db' existe";
    } else {
        $resultado['errores'][] = "❌ Base de datos '$db' no existe";
        $resultado['detalles'][] = 'Ejecuta el archivo database.sql para crear la base de datos';
    }
} catch (Exception $e) {
    $resultado['errores'][] = 'Error verificando base de datos: ' . $e->getMessage();
}

// ============================================
// 3. Si la DB existe, verificar tablas
// ============================================
if ($resultado['db_existe']) {
    try {
        $pdo = new PDO("mysql:host=$host;dbname=$db;charset=$charset", $user, $pass);
        
        // Tablas esperadas
        $tablas_esperadas = [
            'usuarios',
            'clientes_registro',
            'productos',
            'producto_tallas',
            'pedidos',
            'pedido_items',
            'cupones'
        ];
        
        $stmt = $pdo->query("SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = '$db'");
        $tablas_existentes = array_column($stmt->fetchAll(), 'TABLE_NAME');
        
        foreach ($tablas_esperadas as $tabla) {
            $existe = in_array($tabla, $tablas_existentes);
            $resultado['tablas'][$tabla] = $existe;
            $resultado['detalles'][] = ($existe ? '✅' : '❌') . " Tabla '$tabla'";
        }
        
        // Contar registros
        $resultado['detalles'][] = '';
        $resultado['detalles'][] = '📊 Registros por tabla:';
        foreach ($tablas_existentes as $tabla) {
            $stmt = $pdo->query("SELECT COUNT(*) as cnt FROM $tabla");
            $cnt = $stmt->fetch()['cnt'] ?? 0;
            $resultado['detalles'][] = "  • $tabla: $cnt registro(s)";
        }
        
    } catch (Exception $e) {
        $resultado['errores'][] = 'Error verificando tablas: ' . $e->getMessage();
    }
}

// ============================================
// 4. Mostrar resultado
// ============================================
mostrar_resultado($resultado);

function mostrar_resultado($resultado) {
    ?>
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Verificación Base de Datos MODAZZ</title>
        <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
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
                max-width: 700px;
                width: 100%;
                padding: 40px;
            }
            h1 {
                color: #333;
                margin-bottom: 10px;
                font-size: 28px;
            }
            .subtitle {
                color: #666;
                margin-bottom: 30px;
                font-size: 14px;
            }
            .status-section {
                margin: 25px 0;
            }
            .status-title {
                font-weight: 600;
                color: #333;
                margin-bottom: 12px;
                font-size: 16px;
                text-transform: uppercase;
                letter-spacing: 1px;
            }
            .status-item {
                padding: 12px;
                margin: 8px 0;
                background: #f5f5f5;
                border-left: 4px solid #ddd;
                border-radius: 4px;
                font-size: 14px;
                color: #555;
                font-family: 'Courier New', monospace;
            }
            .status-item.success {
                background: #e8f5e9;
                border-left-color: #4caf50;
                color: #2e7d32;
            }
            .status-item.error {
                background: #ffebee;
                border-left-color: #f44336;
                color: #c62828;
            }
            .status-item.info {
                background: #e3f2fd;
                border-left-color: #2196f3;
                color: #1565c0;
            }
            .table-status {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
                gap: 12px;
                margin-top: 15px;
            }
            .table-item {
                padding: 12px;
                background: #f5f5f5;
                border-radius: 6px;
                font-size: 13px;
                text-align: center;
                font-weight: 500;
            }
            .table-item.ok {
                background: #c8e6c9;
                color: #1b5e20;
            }
            .table-item.missing {
                background: #ffcdd2;
                color: #b71c1c;
            }
            .actions {
                margin-top: 30px;
                padding-top: 30px;
                border-top: 1px solid #eee;
            }
            .action-button {
                display: inline-block;
                padding: 12px 24px;
                margin: 8px 8px 8px 0;
                background: #667eea;
                color: white;
                text-decoration: none;
                border-radius: 6px;
                font-size: 14px;
                font-weight: 600;
                transition: background 0.3s;
                border: none;
                cursor: pointer;
            }
            .action-button:hover {
                background: #764ba2;
            }
            .action-button.secondary {
                background: #999;
            }
            .action-button.secondary:hover {
                background: #777;
            }
            .footer {
                margin-top: 20px;
                font-size: 12px;
                color: #999;
                text-align: center;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>🔧 Verificación Base de Datos MODAZZ</h1>
            <p class="subtitle">Estado de configuración y conexión</p>

            <!-- Conexión MySQL -->
            <div class="status-section">
                <div class="status-title">✓ Conexión MySQL</div>
                <div class="status-item <?php echo $resultado['conexion'] ? 'success' : 'error'; ?>">
                    <?php echo $resultado['conexion'] ? '✅ Conectado' : '❌ Desconectado'; ?>
                </div>
            </div>

            <!-- Base de datos -->
            <div class="status-section">
                <div class="status-title">✓ Base de Datos</div>
                <div class="status-item <?php echo $resultado['db_existe'] ? 'success' : 'error'; ?>">
                    <?php echo $resultado['db_existe'] ? '✅ modazz_db existe' : '❌ modazz_db no existe'; ?>
                </div>
            </div>

            <!-- Tablas -->
            <?php if ($resultado['db_existe'] && !empty($resultado['tablas'])): ?>
            <div class="status-section">
                <div class="status-title">✓ Tablas de Base de Datos</div>
                <div class="table-status">
                    <?php foreach ($resultado['tablas'] as $tabla => $existe): ?>
                        <div class="table-item <?php echo $existe ? 'ok' : 'missing'; ?>">
                            <?php echo ($existe ? '✅ ' : '❌ ') . $tabla; ?>
                        </div>
                    <?php endforeach; ?>
                </div>
            </div>
            <?php endif; ?>

            <!-- Detalles -->
            <?php if (!empty($resultado['detalles'])): ?>
            <div class="status-section">
                <div class="status-title">✓ Detalles</div>
                <?php foreach ($resultado['detalles'] as $detalle): ?>
                    <div class="status-item info"><?php echo htmlspecialchars($detalle); ?></div>
                <?php endforeach; ?>
            </div>
            <?php endif; ?>

            <!-- Errores -->
            <?php if (!empty($resultado['errores'])): ?>
            <div class="status-section">
                <div class="status-title">⚠ Errores</div>
                <?php foreach ($resultado['errores'] as $error): ?>
                    <div class="status-item error"><?php echo htmlspecialchars($error); ?></div>
                <?php endforeach; ?>
            </div>
            <?php endif; ?>

            <!-- Acciones -->
            <div class="actions">
                <a href="<?php echo $_SERVER['REQUEST_URI']; ?>" class="action-button">🔄 Actualizar</a>
                <a href="../GUIA_BASE_DATOS.md" class="action-button secondary">📖 Ver Guía</a>
                <?php if (!$resultado['db_existe']): ?>
                    <a href="http://localhost/phpmyadmin" class="action-button secondary">📊 phpMyAdmin</a>
                <?php endif; ?>
            </div>

            <div class="footer">
                MODAZZ © 2024 | Última verificación: <?php echo date('Y-m-d H:i:s'); ?>
            </div>
        </div>
    </body>
    </html>
    <?php
}
?>
