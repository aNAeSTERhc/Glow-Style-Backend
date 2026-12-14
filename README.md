# Glow & Style - Backend (Node.js + Express + MySQL)

## Puesta en marcha (Windows + XAMPP)
1. En XAMPP inicia **Apache y MySQL**.
2. En esta carpeta: `npm install`
3. Copia `.env.example` a `.env` (en PowerShell: `copy .env.example .env`) y cambia `JWT_SECRET`.
4. `npm run seed` -> crea la BD `glow_style`, las tablas, un admin y 9 productos.
   Admin: `admin@glowstyle.com` / `Admin#2026x`
5. `npm run dev` -> API en http://localhost:3000/api

## Endpoints (para el frontend y Swagger)
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | /api/auth/captcha | público | `{ id, svg }` imagen del CAPTCHA |
| POST | /api/auth/fortaleza | público | `{password}` -> `{fortaleza: debil/intermedia/fuerte}` |
| POST | /api/auth/registro | público | `{nombre,email,password}`; rechaza contraseña débil |
| POST | /api/auth/login | público | `{email,password,captchaId,captchaTexto}` -> `{token,usuario}` |
| POST | /api/auth/logout | token | registra la salida en el log |
| POST | /api/auth/olvide | público | `{email}` genera enlace de recuperación (15 min) |
| POST | /api/auth/restablecer | público | `{token,password}` |
| GET | /api/productos | token | lista activos (`?categoria=Ropa`, admin `?todos=true`) |
| GET | /api/productos/:id | token | un producto |
| POST | /api/productos | admin, vendedor | crear `{nombre,categoria,precio,stock,imagen}` |
| PUT | /api/productos/:id | admin, vendedor | editar |
| DELETE | /api/productos/:id | admin | **eliminación lógica** (estado = 0) |
| PATCH | /api/productos/:id/restaurar | admin | restaurar |
| GET | /api/reportes/productos.pdf | token | reporte PDF de inventario |
| GET | /api/estadisticas/productos-por-categoria | token | `{labels,cantidades,valores}` para Chart.js |
| GET | /api/logs | admin | log de acceso (usuario, ip, evento, browser, fecha) |

Autenticación: encabezado `Authorization: Bearer <token>`.
Errores: `{ mensaje, errores? }` con códigos 400/401/403/404/409/423.

## Cómo cumple cada requisito
- **Contraseña débil/intermedia/fuerte + encriptada:** `utils/password.js` + bcrypt (hash de 10 rondas).
- **Login con permisos y CAPTCHA:** roles `admin`/`vendedor` (`middlewares/auth.js`), CAPTCHA de un solo uso (vence en 5 min).
- **3 intentos:** al tercer fallo se bloquea 5 min (`MAX_INTENTOS`, `BLOQUEO_MINUTOS` en `.env`).
- **Recuperar contraseña:** token aleatorio guardado como hash SHA-256, válido 15 min, un solo uso. Sin SMTP configurado, el enlace sale en la consola del servidor.
- **Log de acceso:** tabla `logs_acceso` (ingreso, salida, fallido, bloqueo).
- **Despliegue:** en Render/Railway pon las mismas variables de `.env` y una MySQL en la nube (`DB_SSL=true` si la exige). Ejecuta `npm run seed` una vez.
