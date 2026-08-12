# 📚 Guía: Crear Base de Datos MODAZZ en XAMPP

## ✅ Requisitos
- XAMPP instalado y funcionando
- Apache iniciado
- MySQL iniciado

---

## 🔧 Paso 1: Inicia los servicios XAMPP

1. Abre el **Panel de Control de XAMPP**
2. Inicia:
   - ✅ **Apache** (servidor web)
   - ✅ **MySQL** (base de datos)

---

## 📊 Paso 2: Accede a phpMyAdmin

En tu navegador, ve a:
```
http://localhost/phpmyadmin
```

O si Apache usa puerto 8080:
```
http://localhost:8080/phpmyadmin
```

---

## 📥 Paso 3: Importa el archivo database.sql

### **Opción A: Importar desde phpMyAdmin (Recomendado)**

1. En phpMyAdmin, ve a la pestaña **"Importar"** (Import)
2. Haz clic en **"Seleccionar archivo"** (Choose File)
3. Busca y selecciona: `c:\xampp\htdocs\MODAZZ\database.sql`
4. Asegúrate de que el **"Juego de caracteres"** sea `utf8mb4`
5. Haz clic en **"Ejecutar"** (Execute)

### **Opción B: Usar la línea de comandos**

1. Abre **PowerShell** o **CMD**
2. Navega a la carpeta de MySQL:
   ```powershell
   cd "C:\xampp\mysql\bin"
   ```
3. Ejecuta el comando:
   ```powershell
   .\mysql -u root -p < "c:\xampp\htdocs\MODAZZ\database.sql"
   ```
4. Presiona **Enter** cuando pida contraseña (déjalo vacío)

---

## ✅ Paso 4: Verifica que se creó correctamente

1. En phpMyAdmin, actualiza la página (F5)
2. Deberías ver la base de datos **`modazz_db`** en el lado izquierdo
3. Haz clic en ella y verifica que existan las tablas:
   - ✅ usuarios
   - ✅ clientes_registro
   - ✅ productos
   - ✅ producto_tallas
   - ✅ pedidos
   - ✅ pedido_items
   - ✅ cupones

---

## 🔐 Credenciales de acceso

Después de crear la base de datos, podrás usar:

**Usuario Admin:**
- Email: `admin@modazz.com`
- Contraseña: `modazz2026`

---

## 🧪 Paso 5: Prueba la conexión desde PHP

Accede a la API para verificar:
```
http://localhost/MODAZZ/api/productos.php
```

Deberías ver un JSON con los productos de ejemplo.

---

## 🐛 Solución de problemas

### "No se pudo conectar a la base de datos"
- ✅ Verifica que MySQL esté iniciado en XAMPP
- ✅ Verifica que el archivo `database.sql` se haya importado correctamente

### "Error 500 - Base de datos no existe"
- ✅ Ejecuta nuevamente el archivo `database.sql`
- ✅ Verifica en phpMyAdmin que existe `modazz_db`

### "Tabla no encontrada"
- ✅ Importa el archivo `database.sql` completo
- ✅ Borra la base de datos y crea nuevamente

---

## 📞 ¿Necesitas ayuda?

Si algo no funciona, verifica:
1. Que XAMPP esté corriendo (Apache + MySQL)
2. Que phpMyAdmin sea accesible en `http://localhost/phpmyadmin`
3. Que el archivo `database.sql` esté en la carpeta `MODAZZ`

