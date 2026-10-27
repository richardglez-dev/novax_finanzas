# Arquitectura de Control de Gastos

Se conserva el esquema real de APP INMO: frontend Datos/Dominio/Presentacion y backend rutas/controladores/modelos/utilidades. Los nombres propios están en español; ViewModel conserva la convención encontrada. No hay Redux ni Zustand.

## Frontend

App → ProveedorUsuario (SecureStore) → NavegacionPrincipal → pestañas Inicio/Historial/Ingresos/Límites/Estadísticas y stack Registrar/Escanear/Detalle. Pantallas renderizan; ViewModels contienen estado, validación y eventos; ContextoFinanzas comparte categorías y revisión de caché; casos de uso exponen repositorios; contratos y entidades viven en Dominio. Datos encapsula Axios y sesión. Como en APP INMO, la composición de casos de uso importa la implementación concreta, decisión pragmática conservada y documentada. Axios adjunta session_token y centraliza errores; 401 cierra sesión. No se envían claves administrativas al cliente.

## Backend

servidor.js carga env, construye pool y app. app.js es fábrica testeable; Passport consulta usuario, JWT HS256 tiene emisor/audiencia/expiración; controladores validan con Zod y modelos acceden a MySQL con parámetros. Las operaciones de dinero usan DECIMAL SQL y Decimal.js; la API transporta strings. UUID por operación permite reintentos. Las escrituras de gastos bloquean fila de usuario dentro de transacción antes de consultar duplicados o consumir OCR. La autorización se aplica en SQL antes de consultar detalles/firmar objetos.

## OCR

Imagen → verificación MIME/bytes/dimensiones → fila OCR y path reservado → Storage privado → proveedor reconocer(Buffer) → extracción conservadora → revisión móvil → transacción gasto/detalles/imagen/consumo OCR. No se registran gastos en el escaneo. Fallo de OCR permite completar campos; fallo de Storage también permite gasto manual sin afirmar que existe imagen. Tesseract.js usa CPU y archivos spa/eng descargados al primer uso; se limita concurrencia y duración. Los proveedores futuros deben implementar nombre y reconocer, sin modificar controladores ni pantallas. No se conecta IA con claves ocultas ni se simulan datos.

## Consistencia y seguridad

No hay transacción distribuida Firebase/MySQL. Borradores persistentes registran el objeto antes de subir; una cola durable gestiona borrados y reintentos. Limpieza con bloqueo del usuario evita competir con confirmación. Objetos privados se firman solo tras autorización, por 300 s. Datos históricos no dependen del presupuesto. Estadísticas filtran moneda; no suman divisas sin tipo de cambio. Fechas de compra se guardan DATE local sin conversión UTC; semanas ISO para agrupación. Saldo es ingreso menos gasto del período seleccionado.

## Límites y crecimiento

Tesseract procesa un trabajo simultáneo por instancia con espera limitada; no es todavía una cola distribuida. Para volumen alto separar workers, cola durable y estados asíncronos, manteniendo contrato de proveedor. La calidad sobre tickets paraguayos requiere corpus real anonimizado y evaluación. La extracción de productos solo cubre formato inequívoco; campos faltantes permanecen editables y nulos. No se implementó recuperación de contraseña ni renovación/revocación de JWT, fuera del alcance mínimo de login/registro. El JWT persiste hasta 7 días; cambiar secreto revoca todas las sesiones. Se debe desplegar HTTPS, respaldos MySQL, IAM mínimo y ejecución programada de limpieza antes de uso productivo.
