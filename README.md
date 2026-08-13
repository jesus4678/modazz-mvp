# MODAZZ — Plataforma web de moda

Producto Mínimo Viable (PMV) de una tienda de ropa para damas, caballeros y niños. El proyecto incluye catálogo, registro e inicio de sesión, carrito, pedidos, medidas personalizadas y panel administrativo.

## Tecnologías

- Frontend: HTML5, CSS3, JavaScript, Bootstrap y Chart.js.
- Backend: PHP con APIs JSON y sesiones.
- Base de datos: MySQL mediante PDO, base `modazz_db`.
- Entorno local: XAMPP.
- Repositorio: GitHub.

---

## Estructura del proyecto

```
modazz/
├── index.html          → Página de inicio
├── about.html          → Acerca de nosotros + valores
├── ropa.html           → Catálogo de prendas
├── tienda.html         → Tienda con todos los productos
├── contact.html        → Formulario de contacto
├── css/
│   ├── style.css       → Estilos principales
│   └── responsive.css  → Estilos responsivos
MODAZZ/
├── index.html          → Inicio, registro e inicio de sesión
├── tienda.html         → Catálogo, carrito y creación de pedidos
├── cuenta.html         → Perfil e historial del usuario
├── medidas.html        → Medidas personalizadas
├── admin.html          → Panel de administración
├── api/                → Endpoints PHP de la aplicación
├── config/             → Conexión PDO y funciones auxiliares
├── css/ y js/          → Estilos y lógica del frontend
├── images/             → Imágenes del catálogo
└── database.sql        → Estructura y datos iniciales de MySQL
4. Se abre en `http://127.0.0.1:5500`

## Cómo ejecutar el proyecto funcional

1. Instala XAMPP.
2. Copia esta carpeta en `C:\xampp\htdocs\MODAZZ`.
3. Inicia **Apache** y **MySQL** desde XAMPP.
4. Abre `http://localhost/phpmyadmin`.
5. Importa el archivo `database.sql` para crear la base `modazz_db`.
6. Abre la aplicación en `http://localhost/MODAZZ/index.html`.

## Rutas principales

- Página principal: `http://localhost/MODAZZ/index.html`
- Tienda: `http://localhost/MODAZZ/tienda.html`
- Panel administrador: `http://localhost/MODAZZ/admin.html`
- API de diagnóstico: `http://localhost/MODAZZ/api/debug_check.php`

Credenciales iniciales del administrador:

- Usuario: `admin`
- Contraseña: `modazz2026`

GitHub no ejecuta PHP ni MySQL directamente. Para revisar el código se puede abrir el repositorio; para probar todas las funciones se necesita XAMPP o un hosting compatible con PHP y MySQL.
- **Correo:** hola@modazz.co
- **Instagram:** @modazz.co

---

## Diseño

| Elemento | Valor |
|---|---|
| Fuente títulos | Cormorant Garamond (serif) |
| Fuente cuerpo | Montserrat (sans-serif) |
| Color principal | `#1a2b6d` |
| Color acento | `#e91e8c` |

---

*© 2026 MODAZZ — Todos los derechos reservados*
