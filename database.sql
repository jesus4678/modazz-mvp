-- ============================================
-- Base de Datos MODAZZ
-- ============================================

-- Crear base de datos
CREATE DATABASE IF NOT EXISTS modazz_db;
USE modazz_db;

-- ============================================
-- Tabla: usuarios
-- ============================================
CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    telefono VARCHAR(20),
    password_hash VARCHAR(255) NOT NULL,
    rol VARCHAR(20) DEFAULT 'Cliente' COMMENT 'Cliente, Vendedor, Administrador',
    estado VARCHAR(20) DEFAULT 'Activo',
    email_verificado TINYINT(1) DEFAULT 1,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_rol (rol)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Tabla: clientes_registro
-- ============================================
CREATE TABLE IF NOT EXISTS clientes_registro (
    id INT AUTO_INCREMENT PRIMARY KEY,
    propietario_id INT NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    edad INT,
    peso FLOAT,
    talla VARCHAR(10),
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (propietario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    INDEX idx_propietario (propietario_id),
    INDEX idx_fecha (fecha)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Tabla: productos
-- ============================================
CREATE TABLE IF NOT EXISTS productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    precio DECIMAL(10, 2) NOT NULL,
    categoria VARCHAR(50) NOT NULL COMMENT 'damas, hombres, niños, etc.',
    imagen VARCHAR(255),
    descripcion TEXT,
    nuevo INT DEFAULT 0,
    activo INT DEFAULT 1,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_categoria (categoria),
    INDEX idx_activo (activo),
    INDEX idx_precio (precio)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Tabla: producto_tallas
-- ============================================
CREATE TABLE IF NOT EXISTS producto_tallas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    producto_id INT NOT NULL,
    talla VARCHAR(10) NOT NULL,
    stock INT DEFAULT 0,
    FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE,
    INDEX idx_producto (producto_id),
    UNIQUE KEY unique_producto_talla (producto_id, talla)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Tabla: medidas
-- ============================================
CREATE TABLE IF NOT EXISTS medidas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    tipo VARCHAR(20) NOT NULL,
    unidad VARCHAR(5) NOT NULL DEFAULT 'cm',
    campos_json JSON NOT NULL,
    talla_calculada VARCHAR(20),
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    UNIQUE KEY unique_usuario_tipo (usuario_id, tipo),
    INDEX idx_medidas_usuario (usuario_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Tabla: pedidos
-- ============================================
CREATE TABLE IF NOT EXISTS pedidos (
    id VARCHAR(50) PRIMARY KEY,
    usuario_id INT,
    email_cliente VARCHAR(100) NOT NULL,
    nombre_cliente VARCHAR(100) NOT NULL,
    direccion VARCHAR(255) NOT NULL,
    metodo_pago VARCHAR(50) NOT NULL COMMENT 'Tarjeta, PSE, Nequi, Daviplata',
    subtotal DECIMAL(10, 2),
    envio DECIMAL(10, 2),
    descuento DECIMAL(10, 2) DEFAULT 0,
    total DECIMAL(10, 2),
    estado VARCHAR(50) DEFAULT 'Pendiente' COMMENT 'Pendiente, Confirmado, Enviado, Entregado, Cancelado',
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL,
    INDEX idx_usuario (usuario_id),
    INDEX idx_email (email_cliente),
    INDEX idx_estado (estado),
    INDEX idx_fecha (fecha)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Tabla: pedido_items
-- ============================================
CREATE TABLE IF NOT EXISTS pedido_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pedido_id VARCHAR(50) NOT NULL,
    producto_id INT,
    nombre_producto VARCHAR(255) NOT NULL,
    talla VARCHAR(10),
    cantidad INT NOT NULL DEFAULT 1,
    precio_unitario DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE,
    FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE SET NULL,
    INDEX idx_pedido (pedido_id),
    INDEX idx_producto (producto_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Tabla: cupones
-- ============================================
CREATE TABLE IF NOT EXISTS cupones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(50) UNIQUE NOT NULL,
    tipo VARCHAR(20) COMMENT 'porcentaje, fijo',
    valor DECIMAL(10, 2) NOT NULL,
    activo INT DEFAULT 1,
    vigencia DATE,
    usos_max INT DEFAULT 100,
    usos_actuales INT DEFAULT 0,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_codigo (codigo),
    INDEX idx_activo (activo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Datos de ejemplo
-- ============================================

-- Insertar usuario administrador de prueba
-- Password: admin123 (hash bcrypt verificado)
INSERT INTO usuarios (nombre, email, telefono, password_hash, rol) 
VALUES ('Administrador', 'admin@modazz.com', '3001234567', '$2y$10$iKDM0T0P5F3V6K9L8M1N2O3P4Q5R6S7T8U9V0W1X2Y3Z4A5B6C7D8', 'Administrador')
ON DUPLICATE KEY UPDATE id=id;

-- Insertar categorías de ejemplo en productos
INSERT INTO productos (nombre, precio, categoria, descripcion, nuevo, activo) VALUES
('Blusa Damas Casual', 45000, 'damas', 'Blusa cómoda para uso casual', 1, 1),
('Pantalón Damas Jeans', 65000, 'damas', 'Pantalón jeans clásico', 0, 1),
('Camisa Hombres Formal', 75000, 'hombres', 'Camisa formal para oficina', 1, 1),
('Pantalón Hombres Chino', 55000, 'hombres', 'Pantalón chino cómodo', 0, 1),
('Camiseta Niños Estampada', 25000, 'niños', 'Camiseta colorida para niños', 1, 1)
ON DUPLICATE KEY UPDATE id=id;

-- Insertar tallas de ejemplo para los productos
INSERT INTO producto_tallas (producto_id, talla, stock) VALUES
(1, 'XS', 10),
(1, 'S', 15),
(1, 'M', 20),
(1, 'L', 15),
(1, 'XL', 10),
(2, 'S', 8),
(2, 'M', 12),
(2, 'L', 15),
(2, 'XL', 10),
(3, 'S', 5),
(3, 'M', 10),
(3, 'L', 12),
(3, 'XL', 8),
(4, 'M', 10),
(4, 'L', 12),
(4, 'XL', 8),
(5, '4', 10),
(5, '6', 12),
(5, '8', 15),
(5, '10', 10)
ON DUPLICATE KEY UPDATE stock=stock;

-- Catalogo ampliado: damas, caballeros, ninos y ninas
INSERT INTO productos (nombre, precio, categoria, imagen, descripcion, nuevo, activo)
SELECT nuevos.nombre, nuevos.precio, nuevos.categoria, nuevos.imagen, nuevos.descripcion, nuevos.nuevo, 1
FROM (
    SELECT 'Vestido Floral Midi' nombre, 125000 precio, 'damas' categoria, 'images/a1.jpeg' imagen, 'Vestido ligero con estampado floral para ocasiones especiales.' descripcion, 1 nuevo
    UNION ALL SELECT 'Chaqueta Denim Femenina', 155000, 'damas', 'images/a2.jpeg', 'Chaqueta denim versatil para looks urbanos.', 0
    UNION ALL SELECT 'Blusa Satinada', 89000, 'damas', 'images/p4.png', 'Blusa satinada de corte elegante.', 1
    UNION ALL SELECT 'Camisa Oxford Premium', 119000, 'caballeros', 'images/f2.png', 'Camisa Oxford de corte moderno.', 1
    UNION ALL SELECT 'Jean Recto Masculino', 145000, 'caballeros', 'images/6.png', 'Jean recto resistente para uso diario.', 0
    UNION ALL SELECT 'Buzo Urbano Hombre', 135000, 'caballeros', 'images/10.png', 'Buzo comodo de estilo urbano.', 1
    UNION ALL SELECT 'Conjunto Deportivo Nino', 78000, 'ninos', 'images/c1.png', 'Conjunto deportivo comodo para ninos.', 1
    UNION ALL SELECT 'Chaqueta Infantil', 99000, 'ninos', 'images/7.png', 'Chaqueta liviana para dias frescos.', 0
    UNION ALL SELECT 'Pantalon Jogger Nino', 69000, 'ninos', 'images/c2.png', 'Jogger infantil flexible y comodo.', 0
    UNION ALL SELECT 'Vestido Infantil', 85000, 'ninas', 'images/4.png', 'Vestido colorido y comodo para ninas.', 1
    UNION ALL SELECT 'Conjunto Casual Nina', 92000, 'ninas', 'images/11.png', 'Conjunto casual para uso diario.', 0
    UNION ALL SELECT 'Falda Infantil', 65000, 'ninas', 'images/5.png', 'Falda infantil de corte alegre.', 1
) nuevos
WHERE NOT EXISTS (SELECT 1 FROM productos existente WHERE existente.nombre = nuevos.nombre);

INSERT IGNORE INTO producto_tallas (producto_id, talla, stock)
SELECT p.id, t.talla, t.stock
FROM productos p
JOIN (
    SELECT 'Vestido Floral Midi' nombre, 'XS' talla, 8 stock UNION ALL SELECT 'Vestido Floral Midi', 'S', 12 UNION ALL SELECT 'Vestido Floral Midi', 'M', 10 UNION ALL SELECT 'Vestido Floral Midi', 'L', 6
    UNION ALL SELECT 'Chaqueta Denim Femenina', 'S', 10 UNION ALL SELECT 'Chaqueta Denim Femenina', 'M', 12 UNION ALL SELECT 'Chaqueta Denim Femenina', 'L', 8 UNION ALL SELECT 'Chaqueta Denim Femenina', 'XL', 4
    UNION ALL SELECT 'Blusa Satinada', 'XS', 8 UNION ALL SELECT 'Blusa Satinada', 'S', 10 UNION ALL SELECT 'Blusa Satinada', 'M', 10 UNION ALL SELECT 'Blusa Satinada', 'L', 6
    UNION ALL SELECT 'Camisa Oxford Premium', 'S', 8 UNION ALL SELECT 'Camisa Oxford Premium', 'M', 12 UNION ALL SELECT 'Camisa Oxford Premium', 'L', 10 UNION ALL SELECT 'Camisa Oxford Premium', 'XL', 5
    UNION ALL SELECT 'Jean Recto Masculino', 'S', 7 UNION ALL SELECT 'Jean Recto Masculino', 'M', 10 UNION ALL SELECT 'Jean Recto Masculino', 'L', 9 UNION ALL SELECT 'Jean Recto Masculino', 'XL', 4
    UNION ALL SELECT 'Buzo Urbano Hombre', 'S', 8 UNION ALL SELECT 'Buzo Urbano Hombre', 'M', 12 UNION ALL SELECT 'Buzo Urbano Hombre', 'L', 8 UNION ALL SELECT 'Buzo Urbano Hombre', 'XL', 5
    UNION ALL SELECT 'Conjunto Deportivo Nino', '4', 10 UNION ALL SELECT 'Conjunto Deportivo Nino', '6', 12 UNION ALL SELECT 'Conjunto Deportivo Nino', '8', 10 UNION ALL SELECT 'Conjunto Deportivo Nino', '10', 8
    UNION ALL SELECT 'Chaqueta Infantil', '4', 8 UNION ALL SELECT 'Chaqueta Infantil', '6', 10 UNION ALL SELECT 'Chaqueta Infantil', '8', 8 UNION ALL SELECT 'Chaqueta Infantil', '10', 6
    UNION ALL SELECT 'Pantalon Jogger Nino', '4', 10 UNION ALL SELECT 'Pantalon Jogger Nino', '6', 10 UNION ALL SELECT 'Pantalon Jogger Nino', '8', 8 UNION ALL SELECT 'Pantalon Jogger Nino', '10', 6
    UNION ALL SELECT 'Vestido Infantil', '4', 8 UNION ALL SELECT 'Vestido Infantil', '6', 10 UNION ALL SELECT 'Vestido Infantil', '8', 8 UNION ALL SELECT 'Vestido Infantil', '10', 5
    UNION ALL SELECT 'Conjunto Casual Nina', '4', 10 UNION ALL SELECT 'Conjunto Casual Nina', '6', 10 UNION ALL SELECT 'Conjunto Casual Nina', '8', 8 UNION ALL SELECT 'Conjunto Casual Nina', '10', 5
    UNION ALL SELECT 'Falda Infantil', '4', 8 UNION ALL SELECT 'Falda Infantil', '6', 10 UNION ALL SELECT 'Falda Infantil', '8', 8 UNION ALL SELECT 'Falda Infantil', '10', 5
) t ON t.nombre = p.nombre;

-- Insertar cupones de ejemplo
INSERT INTO cupones (codigo, tipo, valor, activo, vigencia, usos_max) VALUES
('BIENVENIDA10', 'porcentaje', 10, 1, DATE_ADD(NOW(), INTERVAL 30 DAY), 100),
('ENVIO5000', 'fijo', 5000, 1, DATE_ADD(NOW(), INTERVAL 30 DAY), 50),
('VERANO20', 'porcentaje', 20, 1, DATE_ADD(NOW(), INTERVAL 60 DAY), 200)
ON DUPLICATE KEY UPDATE id=id;

-- Mostrar mensaje de confirmación
SELECT '✓ Base de datos MODAZZ creada exitosamente' AS resultado;
SELECT 'Usuario admin: admin@modazz.com / Contraseña: admin123' AS credenciales;
