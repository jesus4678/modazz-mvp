# DOCUMENTO TÉCNICO DEL PRODUCTO MÍNIMO VIABLE

## MODAZZ - Plataforma web de moda

**Proyecto:** MODAZZ  
**Tipo de documento:** Documento técnico del PMV  
**Versión:** 1.0  
**Fecha:** 13 de agosto de 2026  
**Entorno de ejecución:** XAMPP, Apache y MySQL  
**Repositorio:** https://github.com/jesus4678/modazz-mvp.git

**Autores:**  
[Escribir nombres de los integrantes]

---

## 1. Portada

MODAZZ es una plataforma web para la comercialización de prendas de vestir dirigida a damas, caballeros y niños. El sistema permite consultar productos, registrarse, iniciar sesión, seleccionar tallas, administrar un carrito de compras, crear pedidos, registrar medidas personalizadas y consultar información de pagos.

El proyecto se entrega como un Producto Mínimo Viable funcional para ejecutarse localmente mediante XAMPP. La aplicación utiliza páginas web HTML, estilos CSS, JavaScript, APIs desarrolladas en PHP y una base de datos MySQL.

---

## 2. Resumen ejecutivo

MODAZZ nace como una solución digital para una tienda de moda que necesita organizar su catálogo y facilitar el proceso de compra en línea. El PMV concentra en una sola plataforma las funciones esenciales de una tienda virtual: visualización del catálogo, autenticación de usuarios, carrito, checkout, pedidos, cupones, medidas y gestión administrativa.

La interfaz pública está construida con HTML5, CSS3, JavaScript, Bootstrap y librerías visuales. El backend está implementado en PHP con respuestas JSON, sesiones y consultas PDO a MySQL. La base de datos `modazz_db` contiene las entidades de usuarios, productos, tallas, clientes, medidas, pedidos, ítems de pedido, cupones y pagos.

Durante la validación local se comprobó que Apache sirve todas las páginas, PHP conecta con MySQL, las APIs principales responden correctamente y el flujo de pedido crea un registro de pago asociado. Las operaciones CRUD de productos, cupones y clientes, junto con la creación, consulta, actualización y eliminación de pedidos, fueron ejecutadas correctamente en XAMPP.

---

## 3. Introducción

La transformación digital del comercio minorista permite que una tienda de ropa amplíe su alcance y ofrezca a sus clientes una experiencia de compra más organizada. MODAZZ propone una plataforma web sencilla, adaptable y funcional para mostrar prendas, gestionar usuarios y registrar pedidos.

Este documento describe el problema que aborda el proyecto, sus objetivos, requerimientos, arquitectura, desarrollo técnico, estructura de datos, resultados de las pruebas y recomendaciones para futuras versiones.

El alcance de esta versión corresponde a un PMV. Por ello, se priorizan las funciones indispensables para validar la idea de negocio y el recorrido principal del usuario, manteniendo una arquitectura que permita agregar posteriormente una pasarela de pago real, notificaciones y despliegue en producción.

---

## 4. Objetivos del proyecto

### 4.1 Objetivo general

Desarrollar una plataforma web funcional para MODAZZ que permita consultar productos de moda, gestionar usuarios, realizar pedidos y administrar la información comercial mediante una base de datos centralizada.

### 4.2 Objetivos específicos

- Presentar un catálogo organizado por categorías y productos.
- Permitir el registro, inicio y cierre de sesión de los usuarios.
- Implementar un carrito con selección de talla, cantidad y cálculo del subtotal.
- Registrar pedidos con datos del cliente, dirección, productos y método de pago.
- Crear un registro de pago relacionado con cada pedido.
- Permitir la consulta del historial de pedidos y pagos.
- Gestionar productos, cupones, clientes, usuarios y pedidos desde un panel administrativo.
- Guardar medidas personalizadas para apoyar la selección de prendas.
- Proporcionar una base técnica escalable para futuras integraciones.

---

## 5. Justificación

Una tienda que administra productos, clientes y pedidos de forma manual puede presentar problemas de duplicidad, pérdida de información, errores en los totales y dificultad para consultar el estado de las ventas. MODAZZ centraliza estos procesos en una plataforma web y una base de datos relacional.

El proyecto se justifica porque:

- Mejora la disponibilidad del catálogo para los clientes.
- Reduce el trabajo manual en la gestión de pedidos.
- Facilita la consulta de información desde el panel administrativo.
- Permite asociar cada pedido con sus productos y su pago.
- Ofrece una base de datos estructurada para mantener la integridad de la información.
- Permite validar el modelo de negocio antes de invertir en una plataforma de producción más compleja.

---

## 6. Descripción del problema o necesidad

MODAZZ requiere una solución que conecte la exhibición de prendas con el proceso de compra. La necesidad principal es contar con un sistema que permita al cliente encontrar productos, seleccionar tallas, armar un carrito y registrar un pedido sin depender de procesos manuales.

También se necesita una herramienta administrativa para controlar el catálogo, revisar pedidos, consultar clientes, gestionar cupones y conocer indicadores básicos del negocio.

### Situación que se busca resolver

- Catálogo disperso o difícil de actualizar.
- Registro manual de pedidos y clientes.
- Falta de seguimiento del estado de cada pedido.
- Dificultad para conservar el historial de pagos.
- Ausencia de una relación clara entre productos, tallas, pedidos y clientes.

### Usuarios del sistema

- **Cliente:** consulta productos, administra su carrito, registra pedidos, guarda medidas y consulta su historial.
- **Administrador:** gestiona productos, usuarios, clientes, cupones, pedidos, pagos e indicadores.

---

## 7. Requerimientos del sistema

### 7.1 Requerimientos funcionales

| Código | Requerimiento |
|---|---|
| RF-01 | El sistema debe mostrar la página de inicio y la información de MODAZZ. |
| RF-02 | El sistema debe mostrar productos activos por categoría, precio y búsqueda. |
| RF-03 | El usuario debe poder registrarse e iniciar sesión. |
| RF-04 | El usuario debe poder cerrar sesión y consultar su perfil. |
| RF-05 | El usuario debe poder agregar productos al carrito. |
| RF-06 | El usuario debe poder seleccionar talla y modificar cantidades. |
| RF-07 | El sistema debe calcular subtotal, envío, descuento y total. |
| RF-08 | El usuario debe poder validar cupones vigentes. |
| RF-09 | El usuario debe poder crear un pedido con dirección y método de pago. |
| RF-10 | El sistema debe guardar los ítems de cada pedido. |
| RF-11 | El sistema debe crear un pago asociado al pedido en estado `Pendiente`. |
| RF-12 | El cliente debe poder consultar sus pedidos y pagos. |
| RF-13 | El administrador debe poder crear, editar y eliminar productos. |
| RF-14 | El administrador debe poder gestionar cupones y clientes. |
| RF-15 | El administrador debe poder cambiar el estado de los pedidos y pagos. |
| RF-16 | El usuario debe poder guardar medidas personalizadas. |

### 7.2 Requerimientos no funcionales

- El sistema debe ejecutarse en un entorno local XAMPP.
- La base de datos debe utilizar MySQL y el acceso debe realizarse mediante PDO.
- Las respuestas de las APIs deben utilizar formato JSON.
- Las contraseñas deben almacenarse mediante funciones de hash.
- Las operaciones administrativas deben requerir sesión y rol de administrador.
- La interfaz debe adaptarse a computadores y dispositivos móviles.
- El código debe mantenerse en un repositorio Git.
- Las consultas deben utilizar parámetros preparados para reducir riesgos de inyección SQL.

### 7.3 Requisitos de software y hardware

- Windows 10 o superior.
- XAMPP con Apache, PHP 8.2 o compatible y MySQL/MariaDB.
- Navegador web actualizado.
- Git para controlar versiones.
- Procesador de dos núcleos o superior.
- Mínimo 4 GB de RAM y 1 GB disponible para el proyecto y servicios locales.

---

## 8. Análisis y diseño del sistema

### 8.1 Arquitectura general

MODAZZ utiliza una arquitectura web de tres capas simplificada:

1. **Presentación:** páginas HTML, estilos CSS y scripts JavaScript.
2. **Lógica de aplicación:** endpoints PHP que validan solicitudes, sesiones y reglas del negocio.
3. **Persistencia:** MySQL accedido mediante PDO.

```text
Navegador del usuario
        |
        v
Páginas HTML + JavaScript + CSS
        |
        v
APIs PHP / sesiones / validaciones
        |
        v
MySQL: modazz_db
```

### 8.2 Módulos principales

- **Inicio:** presentación de la marca, navegación y acceso a las funciones principales.
- **Catálogo y tienda:** consulta de productos, filtros, tallas y carrito.
- **Autenticación:** registro, login, sesión y logout.
- **Cuenta:** perfil, historial y datos del usuario.
- **Medidas:** registro de medidas personalizadas por tipo.
- **Pedidos:** creación, listado, actualización de estado y eliminación administrativa.
- **Pagos:** registro del método, monto, referencia y estado del pago.
- **Administración:** dashboard, productos, inventario, pedidos, cupones, clientes, usuarios y medidas.

### 8.3 Modelo de datos

Las principales relaciones son:

- Un usuario puede tener muchos clientes registrados.
- Un usuario puede guardar varias medidas, diferenciadas por tipo.
- Un producto puede tener varias tallas y cantidades de inventario.
- Un pedido puede contener varios ítems.
- Cada pedido puede tener un registro de pago asociado.
- Un cupón puede aplicarse durante el checkout si está activo y vigente.

### 8.4 Seguridad y control de acceso

Las APIs utilizan sesiones PHP. Las operaciones privadas llaman a `requerir_sesion()` y las operaciones administrativas llaman a `requerir_admin()`. Las contraseñas se almacenan con `password_hash()` y se verifican con `password_verify()`.

---

## 9. Desarrollo técnico

### 9.1 Tecnologías utilizadas

- **HTML5:** estructura de las páginas.
- **CSS3:** estilos, diseño responsive y componentes visuales.
- **JavaScript:** interacción del catálogo, carrito, formularios y consumo de APIs.
- **Bootstrap:** apoyo para la adaptación responsive.
- **PHP:** backend y APIs JSON.
- **PDO:** conexión y consultas parametrizadas a MySQL.
- **MySQL/MariaDB:** persistencia de datos.
- **Apache/XAMPP:** servidor local.
- **Git/GitHub:** control de versiones.

### 9.2 Estructura del proyecto

```text
MODAZZ/
├── index.html, about.html, ropa.html, tienda.html
├── cuenta.html, medidas.html, pedidos.html, pagos.html
├── clientes.html, admin.html, contact.html
├── api/
│   ├── login.php, registro.php, logout.php
│   ├── productos.php, pedidos.php, pagos.php
│   ├── clientes.php, usuarios.php, medidas.php
│   └── cupones.php, dashboard.php
├── config/
│   ├── database.php
│   └── helpers.php
├── css/
├── js/
├── images/
└── database.sql
```

### 9.3 Flujo técnico de compra

1. El navegador solicita productos a `api/productos.php`.
2. El usuario selecciona producto, talla y cantidad.
3. JavaScript calcula el resumen del carrito.
4. El usuario completa nombre, correo, dirección y método de pago.
5. `api/pedidos.php` valida los datos y calcula subtotal, envío y descuento.
6. El backend crea el pedido y sus ítems dentro de una transacción.
7. El backend crea un registro en `pagos` con referencia única y estado `Pendiente`.
8. El historial consulta `api/pagos.php` y muestra referencia, método, monto y estado.
9. Un administrador puede cambiar el pago a `Aprobado` o `Rechazado`; el pedido cambia a `En proceso` o `Cancelado` respectivamente.

### 9.4 API principal

| Endpoint | Métodos | Función |
|---|---|---|
| `api/login.php` | POST | Inicia sesión. |
| `api/registro.php` | POST | Registra usuarios. |
| `api/logout.php` | POST | Cierra sesión. |
| `api/usuario.php` | GET | Consulta la sesión actual. |
| `api/productos.php` | GET, POST, PUT, DELETE | Consulta y administra productos. |
| `api/pedidos.php` | GET, POST, PUT, DELETE | Gestiona pedidos. |
| `api/pagos.php` | GET, PUT | Consulta y actualiza pagos. |
| `api/clientes.php` | GET, POST, PUT, DELETE | Gestiona clientes registrados. |
| `api/cupones.php` | GET, POST, PUT, DELETE | Valida y administra cupones. |
| `api/medidas.php` | GET, POST | Guarda medidas personalizadas. |
| `api/dashboard.php` | GET | Devuelve indicadores administrativos. |

---

## 10. Resultados y validación

### 10.1 Validaciones ejecutadas

| Prueba | Resultado |
|---|---|
| Carga de páginas HTML mediante Apache | Aprobada |
| Conexión a `modazz_db` desde PHP | Aprobada |
| Sintaxis de archivos PHP | Aprobada |
| Listado de productos | Aprobada |
| Crear, editar y eliminar producto | Aprobada |
| Crear, validar, editar y eliminar cupón | Aprobada |
| Crear, editar y eliminar cliente | Aprobada |
| Agregar producto al carrito | Aprobada |
| Crear y listar pedido | Aprobada |
| Actualizar estado de pedido | Aprobada |
| Crear pago asociado al pedido | Aprobada |
| Consultar pago desde MySQL | Aprobada |
| Aprobar pago y actualizar pedido | Aprobada |
| Eliminación en cascada de pago al eliminar pedido | Aprobada |
| Carga del panel administrativo | Aprobada |
| Carga de la página de pagos sin errores JavaScript | Aprobada |

### 10.2 Evidencia funcional

Durante la prueba de integración se obtuvo el siguiente comportamiento:

- La creación del pedido respondió con HTTP `201`.
- Se generó una referencia de pago con formato `MODAZZ-PAY-XXXXXXXX`.
- El pago se guardó con método seleccionado, monto y estado `Pendiente`.
- Al cambiar el pago a `Aprobado`, el pedido pasó a `En proceso`.
- Al eliminar el pedido, el pago relacionado se eliminó por la relación en cascada.
- La tabla `pagos` fue verificada directamente desde MySQL en XAMPP.

### 10.3 Limitación actual

El PMV registra y administra estados internos de pago. La conexión con una pasarela externa como Wompi todavía requiere credenciales de comercio, variables de entorno, configuración de webhook y pruebas en ambiente sandbox. Por esta razón, el sistema valida el flujo de pago dentro de la aplicación, pero no procesa todavía una transacción bancaria real.

---

## 11. Conclusiones

MODAZZ cumple con el alcance definido para un Producto Mínimo Viable de comercio electrónico de moda. La plataforma permite recorrer el flujo principal desde la consulta del catálogo hasta la creación del pedido y el registro del pago.

La separación entre frontend, APIs PHP y base de datos MySQL facilita el mantenimiento del proyecto. El uso de sesiones, roles, consultas PDO y relaciones entre tablas proporciona una base adecuada para continuar el desarrollo.

Las pruebas realizadas en XAMPP demostraron que los módulos principales responden correctamente y que la información de pedidos y pagos se conserva en la base de datos. El sistema está listo para una etapa posterior de integración con una pasarela de pagos real y despliegue en un servidor de producción.

---

## 12. Recomendaciones

- Integrar Wompi, Mercado Pago u otra pasarela mediante ambiente sandbox antes de producción.
- Guardar las claves y secretos en variables de entorno, nunca directamente en el repositorio.
- Agregar validación de stock al momento de confirmar el pedido.
- Implementar recuperación de contraseña y verificación de correo.
- Agregar pruebas automatizadas para APIs y formularios.
- Incorporar protección CSRF y límites de solicitudes en producción.
- Configurar HTTPS y una política de copias de seguridad de MySQL.
- Mejorar el registro de auditoría de cambios administrativos.
- Separar credenciales de desarrollo y producción.
- Publicar una guía de usuario para clientes y administradores.
- Configurar un entorno de staging antes del despliegue público.

---

## 13. Anexos

### Anexo A. Instalación en XAMPP

1. Instalar XAMPP.
2. Copiar el proyecto en `C:\xampp\htdocs\MODAZZ`.
3. Iniciar Apache y MySQL.
4. Abrir `http://localhost/phpmyadmin`.
5. Importar `database.sql`.
6. Abrir `http://localhost/MODAZZ/index.html`.
7. Probar la conexión desde `http://localhost/MODAZZ/api/debug_check.php`.

### Anexo B. Credenciales de prueba

- Usuario administrador: `admin`
- Correo administrativo: `admin@modazz.com`
- Contraseña: `modazz2026`

Estas credenciales son únicamente para desarrollo local y deben cambiarse antes de publicar el sistema.

### Anexo C. URLs locales

- Inicio: `http://localhost/MODAZZ/index.html`
- Tienda: `http://localhost/MODAZZ/tienda.html`
- Pedidos: `http://localhost/MODAZZ/pedidos.html`
- Pagos: `http://localhost/MODAZZ/pagos.html`
- Medidas: `http://localhost/MODAZZ/medidas.html`
- Panel administrativo: `http://localhost/MODAZZ/admin.html`
- Diagnóstico: `http://localhost/MODAZZ/api/debug_check.php`

### Anexo D. Tablas de la base de datos

- `usuarios`
- `clientes_registro`
- `productos`
- `producto_tallas`
- `medidas`
- `pedidos`
- `pedido_items`
- `pagos`
- `cupones`

### Anexo E. Repositorio

El código fuente y la documentación se encuentran en:

https://github.com/jesus4678/modazz-mvp.git

Último commit funcional registrado: `40b5c58`.
