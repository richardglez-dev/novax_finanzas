# Firebase Storage privado

## Railway

El backend acepta el JSON completo en `FIREBASE_SERVICE_ACCOUNT_JSON`.

1. Desplegar la versión del backend que incluye esta opción en `config/firebase.js`.
2. En el servicio **backend**, abrir **Variables → New Variable**.
3. Crear `FIREBASE_SERVICE_ACCOUNT_JSON`. Abrir el archivo JSON local con un editor,
   copiar su contenido completo y pegarlo como valor, desde `{` hasta `}`.
   No agregar comillas alrededor del JSON ni convertirlo a un objeto de variables
   usando el editor RAW. Conservar los escapes `\n` de `private_key` tal como están.
4. Configurar `FIREBASE_STORAGE_BUCKET=appgastos-140c8.firebasestorage.app`.
5. Eliminar de Railway `GOOGLE_APPLICATION_CREDENTIALS` si apunta a una ruta Windows.
   La configuración local puede conservar esa variable con la ruta al archivo.
6. Aplicar los cambios y desplegar nuevamente el backend. Probar un escaneo desde
   la aplicación; `/health` y `/ready` no verifican Firebase.

La variable con JSON tiene prioridad sobre Application Default Credentials. Nunca
usar el prefijo `EXPO_PUBLIC_` para esta credencial ni subir el archivo a Git.
Las imágenes nuevas se almacenan bajo `facturas_gastos/usuarios/...`.

Referencia: https://docs.railway.com/variables

## Configuración general

1. Crear un proyecto Firebase nuevo para Control de Gastos y habilitar su bucket de Storage; verificar plan, facturación y costos vigentes en la consola. No se promete almacenamiento gratuito.
2. Crear una identidad de servicio con permisos limitados al bucket: leer, crear y borrar objetos. Para firmar con identidad de workload puede requerirse IAM signBlob; con clave privada nueva el SDK firma localmente. Nunca reutilizar APP INMO.
3. Configurar FIREBASE_STORAGE_BUCKET con el nombre del bucket (sin gs://). GOOGLE_APPLICATION_CREDENTIALS apunta a una credencial nueva **fuera del repositorio**; en hosting preferir identidad del entorno (Application Default Credentials).
4. Activar prevención de acceso público y retirar allUsers/allAuthenticatedUsers de IAM. No generar tokens de descarga Firebase persistentes. Aplicar storage.rules: denegación completa al SDK cliente, pues todas las operaciones pasan por Admin y JWT del backend. Admin ignora reglas cliente: el control efectivo es IAM más autorización de API.
5. Ejecutar API, procesar imagen real, revisar/guardar, pedir URL del detalle y verificar acceso anónimo al path directo denegado. La URL firmada es una capacidad temporal de 5 minutos: quien la posea puede leer mientras dure. No registrar ni compartir esas URLs.
6. Programar node scripts/limpiarArchivos.js cada hora. DB conserva cola de eliminaciones fallidas; se reintenta en la siguiente ejecución. Caducan borradores sin confirmar a las 24 h. No crear reglas de lifecycle que borren indiscriminadamente todos los objetos de gastos.

Se conserva el archivo original (sin reescribirlo al validar), con MIME real JPEG/PNG; máximo 8 MB y 24 megapíxeles. Rutas UUID por usuario y gasto; DB guarda path, nunca URL persistente. El path se registra antes de subir para recuperar procesos interrumpidos. Se reserva id de gasto durante OCR. MySQL y Storage no comparten transacción: el patrón de cola durable y limpieza eventual evita perder referencias ante fallos; el servicio debe tener el programador de limpieza operativo.

Verificación pendiente aquí: no hay credencial ni bucket nuevos provistos. Los tests de almacenamiento usan dobles inyectados y verifican autorización y cola, no conectividad Firebase real.

Referencias: https://firebase.google.com/docs/admin/setup ; https://firebase.google.com/docs/storage/security ; https://cloud.google.com/storage/docs/access-control/signed-urls .
