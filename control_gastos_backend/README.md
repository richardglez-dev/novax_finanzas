# Control de Gastos

Aplicación de finanzas personales con frontend Expo/React Native y API Express/MySQL/Firebase Storage. Nombres de componentes y pantallas en español. Arquitectura basada en el código inspeccionado de APP INMO, sin modificar sus repositorios.

## Entrega

- Backend: `C:\ReactNative\control_gastos_backend`
- Frontend: `C:\ReactNative\control_gastos_frontend`
- Análisis previo: `ANALISIS_ARQUITECTURA.md`

Los destinos originalmente solicitados `C:\control_gastos_backend` y `C:\control_gastos_frontend` quedan fuera de la raíz escribible de esta sesión. Ambos proyectos son independientes y se pueden trasladar; las instrucciones siguientes usan las rutas de entrega.

## Requisitos

Backend: Node 20.20.2 o compatible, npm, MySQL 8 y Firebase Storage privado. Frontend actualizado a Expo SDK 58, React 19.3 y React Native 0.88 para Expo Go SDK 58. Expo requiere Node 22.13 o superior compatible; el frontend incluye Node 22 como dependencia de desarrollo y sus scripts usan ese runtime local, sin cambiar el Node global del backend. Para builds iOS se necesita macOS/EAS.

## Backend desde cero

En PowerShell:

```powershell
Set-Location C:\ReactNative\control_gastos_backend
npm ci
Copy-Item .env.example .env
```

Editar `.env`: definir MYSQL_URL, JWT_SECRET aleatorio de al menos 32 caracteres y configuración nueva de Firebase. No reutilizar secretos de APP INMO. El texto de ejemplo de JWT debe reemplazarse. Nunca guardar `.env` en Git.

Ejecutar `BASE_DATOS.sql` mediante MySQL CLI o MySQL Workbench con una cuenta que pueda crear la base. En el cliente MySQL:

```sql
SOURCE C:/ReactNative/control_gastos_backend/BASE_DATOS.sql;
```

Crear un usuario exclusivo para esta base y usarlo en MYSQL_URL. No iniciar contra una base de APP INMO. Luego:

```powershell
npm start
Invoke-RestMethod http://localhost:3000/health
Invoke-RestMethod http://localhost:3000/ready
```

`health` verifica proceso; `ready` verifica MySQL. Ver `CONFIGURACION_FIREBASE.md` para configurar acceso privado y credenciales fuera del repo. El registro manual funciona sin Firebase si MySQL está disponible. OCR conserva la imagen en Storage durante revisión; si falla OCR permite completar manualmente. Si falla Storage no se debe afirmar que la fotografía quedó guardada.

Programar cada hora:

```powershell
node scripts/limpiarArchivos.js
```

Elimina borradores de más de 24 horas y reintenta la cola de borrado de imágenes. Mantener la ejecución programada es parte de la operación de Storage.

## Frontend desde cero

```powershell
Set-Location C:\ReactNative\control_gastos_frontend
npm ci
Copy-Item .env.example .env
```

Editar `EXPO_PUBLIC_API_URL` con la IP LAN del equipo y `/api`, por ejemplo `http://192.168.1.10:3000/api`. En un teléfono `localhost` apunta al propio teléfono. En Android Emulator puede usarse `http://10.0.2.2:3000/api`. Usar HTTPS en producción y permitir comunicación en firewall local para desarrollo.

```powershell
# Para Expo Go SDK 58 en el tel?fono:
npm start -- --clear
# Para generar un development build con Android SDK/JDK configurados:
npm run android
```

Android necesita JDK y Android SDK/emulador. En un Mac se puede ejecutar `npm run ios`. El cliente solicita permisos antes de cámara/galería. Para probar escaneo elegir JPEG/PNG, hasta 8 MB y 24 MP. La vista previa conserva la imagen seleccionada; el formulario permite corregir datos y exige revisión explícita del OCR.

## Verificación

```powershell
Set-Location C:\ReactNative\control_gastos_backend
npm test
node scripts/probarOCR.js
```

La prueba OCR usa una imagen artificial rotulada de prueba, con motor Tesseract real; no carga gastos ficticios en la aplicación. El primer uso descarga idiomas spa/eng y necesita red; archivos entrenados quedan en caché del directorio de ejecución. Tesseract es local y sin tarifa por consulta, pero consume CPU y no garantiza lectura correcta de tablas, papel térmico o fotos borrosas.

Para integración MySQL usar una base **exclusiva de pruebas**, previamente inicializada con el SQL:

```powershell
$env:TEST_MYSQL_URL='mysql://usuario:clave@localhost:3306/control_gastos_pruebas'
npm test
```

Adaptar la selección de base del SQL al inicializar esa base de pruebas. La prueba crea usuarios temporales y limpia sus registros. Sin TEST_MYSQL_URL la integración se omite explícitamente; no implica éxito de MySQL. No reutilizar la conexión productiva.

```powershell
Set-Location C:\ReactNative\control_gastos_frontend
npm test
npm run typecheck
npm run expo:check
npm run export:android
npm run export:ios
```

Ver `RESULTADOS_VALIDACION.md` para resultados realmente ejecutados y limitaciones; `PLAN_IMPLEMENTACION.md` contiene la lista de aceptación pendiente. No se ha validado todavía el flujo completo con teléfono, MySQL y bucket reales.

## Funcionalidades implementadas en código

Login/registro JWT; gastos manuales y edición; captura/galería/vista previa; OCR con proveedor intercambiable; revisión y corrección; productos explícitos; historial y filtros; detalle con URL privada temporal; ingresos editables; presupuestos por categoría/mes/moneda; saldo mensual; barras por categorías/días/semanas/meses; idempotencia y advertencia de duplicado; cola durable de borrado; validación servidor y errores en español.

No hay datos precargados de ingresos/gastos. Solo se inserta el catálogo de categorías. El OCR no registra movimientos automáticamente. Importes DECIMAL/string, PYG predeterminado y presentación con separador de miles. Las divisas se consultan por separado, sin conversión ni sumas entre monedas.

## Documentación

- `ANALISIS_ARQUITECTURA.md`: hallazgos y diferencias justificadas.
- `ARQUITECTURA.md`: capas, flujo, consistencia y límites.
- `BASE_DATOS.sql`: tablas, índices, claves y catálogo.
- `ENDPOINTS.md`: contratos, autorización e idempotencia.
- `CONFIGURACION_FIREBASE.md`: bucket privado, IAM y limpieza.
- `PLAN_IMPLEMENTACION.md`: fases y aceptación pendiente.
- `postman/ControlGastos.postman_collection.json`: solicitudes de API.

La extracción de productos cubre únicamente líneas de formato explícito verificable. Los campos inciertos se dejan vacíos. Para afirmar calidad sobre tickets paraguayos reales falta probar un corpus representativo con fotografías provistas por el usuario.


## Actualizaci?n a SDK 58

Se migraron Expo, React, React Native y React Navigation 7 manteniendo MVVM y componentes en espa?ol. Consultar `MIGRACION_SDK58.md` en el frontend. Cerrar con Ctrl+C el servidor Metro anterior antes de ejecutar `npm start -- --clear`; no reutilizar un proceso iniciado antes de la actualizaci?n. La prueba en tel?fono sigue siendo necesaria aunque TypeScript y los bundles compilen.
