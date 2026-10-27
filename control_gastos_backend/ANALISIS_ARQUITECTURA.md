# Análisis de arquitectura APP INMO

Inspección directa: 26/10/2026. Referencias de solo lectura: C:\inmobiliaria y C:\app_inmo_backend. No se leyeron .env, cuentas de servicio ni claves privadas. Este informe precede a la implementación.

## 1. Arquitectura encontrada

Frontend TypeScript con Expo. App.tsx compone NavigationContainer, GestureHandlerRootView y PrincipalStackNavigator. Las capas reales son src/Datos, src/Dominio y src/Presentacion. Las pantallas usan hooks ViewModel.tsx; Context API conserva usuario y colecciones. Dominio declara entidades, interfaces de repositorios y casos de uso funcionales; algunos contratos importan tipos de Datos y expo-image-picker, por lo que la separación no es completamente independiente de infraestructura. Los casos de uso suelen instanciar el repositorio concreto directamente.

Backend CommonJS, servidor.js configura Express, cors, morgan, Passport y multer en memoria; los módulos de rutas reciben app y upload. Controladores llaman modelos y utilidades. Los modelos contienen SQL parametrizado sobre mysql2/promise. No existe una capa general servicios: las orquestaciones específicas están en utilidades y ciertos modelos, como agendaSegura.js. Hay código antiguo comentado y algunos archivos con mezcla ESM/CommonJS.

## 2. Directorios

Frontend raíz: android, assets, src, tests, configuración Expo/Babel/Metro/TypeScript. src/Datos/{repositorios,recursos/local,recursos/remoto/{api,Modelos}}; src/Dominio/{entidades,repositorios,tipos,casosUsos}; src/Presentacion/{views,components,context,hooks,navegacion,theme,utilidades}; src/config. views organiza home, register, roles, principal, admin, asesor, cliente y compartidas, con subcarpetas por operación. casosUsos agrupa autenticacion, usuarioLocal, usuario, categorias, propiedades, agendamientos y complementos.
Backend: config, rutas, controladores, modelos, utilidades, db, tests, uploads; además archivos de documentación y configuración. Los directorios de roles y funciones inmobiliarias no se trasladarán.

## 3. Patrones comprobados

- home/ViewModel.tsx valida, controla loading/errorMessage y usa useRef para impedir doble envío; llama loginCasoUso y guarda sesión mediante usuarioContext.
- ContextApiUsuario.tsx carga/persiste sesión con casos de uso y AsyncStorage. ContextApiCategoria.tsx centraliza CRUD y recarga la lista.
- AutRepositorioImp implementa AutRepositorio; devuelve success/message/data y convierte AxiosError en mensajes. Formularios multipart contienen image y JSON.
- ApiInmobiliaria.tsx crea clientes JSON e imágenes y un interceptor que lee usuario.session_token. La URL está escrita en código, no se encontró EXPO_PUBLIC en esa capa.
- PrincipalStackNavigator define parámetros TypeScript; hay stacks y bottom tabs por rol. RoundedButton, CustomTextInput, ConfirmDialog y ModalPickImage son componentes reutilizables; AppTheme centraliza colores.
- Los ViewModels usan expo-image-picker para galería/cámara, quality:1 y edición. No se presupone un sistema central de permisos: el código examinado del alta de categorías no solicita explícitamente permiso antes de abrir cámara.
- config/passport.js extrae Authorization con esquema JWT, verifica firma y busca usuario por id. usuarioControlador firma session_token con prefijo JWT; login expira a 7 días y registro no declara expiración. bcrypt está en modelos/usuarios.js.
- config/config.js crea pool mysql2/promise con MYSQL_URL. El mensaje de conexión se imprime sin SELECT 1 activo: no demuestra conectividad.
- cloud_storage.js usa @google-cloud/storage y FIREBASE_SERVICE_ACCOUNT; configura tokens de descarga persistentes. config/firebase.js inicializa Admin desde variables; firebaseAdmin.js constituye otra variante con archivo local y mezcla módulos. No se copiarán credenciales ni nombres de buckets.
- Manejo global de errores existe, pero hay validaciones y catch repetidos en controladores. agendaSegura.js muestra transacciones/bloqueos y autorización más estricta en operaciones recientes. Hay pruebas node:test .cjs pero npm test del backend sigue siendo un placeholder.

## 4. Flujo

Screen → ViewModel → Context y/o caso de uso → implementación repositorio → Axios/interceptor JWT → ruta/Passport → controlador → modelo SQL → mysql2 pool. Las respuestas success/message/data vuelven a ViewModel/Context. Imágenes viajan en multipart al backend y una utilidad guarda el archivo y devuelve URL.

## 5. Tecnologías declaradas

Frontend: Expo ~52.0.0; React 18.3.1; RN 0.76.9; TS ^5.3.3; Navigation native ^6.1.18, native-stack ^6.11.0, tabs ^6.6.1; Axios ^1.8.4; image-picker ~16.0.6; AsyncStorage 1.23.1; Firebase ^10.12.4; screens ~4.4.0; safe-area 4.12.0. Backend: Express ^4.21.2; mysql2 ^3.17.4 (también mysql ^2.18.1 heredado); Passport ^0.4.1; passport-jwt ^4.0.1; jsonwebtoken ^9.0.2; bcryptjs ^3.0.2; firebase-admin ^13.5.0; storage ^7.16.0; multer ^1.4.5-lts.2; dotenv ^17.4.2. Son rangos de manifests, no afirmaciones de versiones ejecutadas. Entorno observado Node 20.20.2, npm 10.8.2.

## 6. Convenciones conservadas

Nombres españoles y capas con mayúsculas, ViewModel por pantalla, Context API sin Redux/Zustand, React Navigation, Axios, casos de uso funcionales e interfaces de repositorios; API /api, success/message/data, session_token JWT, rutas/controladores/modelos/utilidades y CommonJS en backend, consultas parametrizadas y async/await.

## 7. Propuesta

Dos proyectos separados bajo C:\ReactNative, única raíz escribible. Destinos solicitados C:\control_gastos_frontend y C:\control_gastos_backend quedan documentados para traslado posterior. Frontend conserva capas; sesión en SecureStore, configuración EXPO_PUBLIC_API_URL. Backend conserva estructura, agrega servicios solo para OCR y orquestación de tickets, errores y validación centralizados. MySQL 8 con DECIMAL y strings monetarios en JSON. OCR Tesseract.js local con proveedor intercambiable, extracción conservadora y confirmación obligatoria. Firebase Admin guarda objetos privados, DB guarda paths, detalle obtiene URL firmada breve. Persistencia transaccional e idempotencia por usuario, huella del archivo y advertencia de duplicados. No se suman monedas distintas sin conversión.

## 8. Diferencias justificadas

SecureStore protege mejor JWT que AsyncStorage; variables reemplazan URL fija; todos los JWT expiran; autorización siempre usa req.user.id. Se elimina exposición de tokens Firebase permanentes y logging de información privada. Se limitan tamaño, formato real y píxeles de imágenes. Tesseract evita claves/costo por consulta, consume CPU y requiere datos de idioma descargados; tickets borrosos o tablas complejas pueden dar campos nulos. Ningún resultado incierto se completa inventándolo. Se usarán dependencias compatibles con SDK 52 para conservar la base; requiere development build o cliente compatible, sin afirmar compatibilidad con Expo Go actual.

Fuentes técnicas consultadas: https://docs.expo.dev/versions/v52.0.0/ ; https://github.com/naptha/tesseract.js/blob/master/docs/examples.md ; https://docs.cloud.google.com/storage/docs/access-control/signed-urls . La configuración real y las pruebas de conexión se informarán separadamente.
