# Resultados de validación

Fecha: 26/10/2026. Entorno Windows, Node 20.20.2, npm 10.8.2.

| Verificación | Resultado y alcance |
|---|---|
| Backend npm test | 17 aprobadas, 0 fallidas y 1 omitida (MySQL real) |
| Frontend npm test | 1 aprobada, conversión/presentación monetaria sobre código real del cliente |
| Frontend npm run typecheck | Aprobado, TypeScript sin errores |
| Expo export Android | Bundle Hermes generado, 779 módulos |
| Expo export iOS | Bundle Hermes generado, 780 módulos |
| Compatibilidad Expo install --check | Sin diferencias con matriz SDK 52 en modo offline; CLI advierte que validación offline es limitada |
| Inicio HTTP de Express | Puerto efímero real y GET /health 200; persistencia inyectada, no conexión SQL real |
| OCR Tesseract real | Imagen artificial de prueba: TOTAL 125.000 → 125000.00; fecha 26/10/2026 → 2026-10-26; confianza informada 95 |
| MySQL real | No ejecutado: TEST_MYSQL_URL ausente; tampoco hay servicio MySQL detectado ni daemon Docker disponible |
| Firebase real | No ejecutado: no se proveyeron bucket ni credencial nuevos |
| Cámara/galería/dispositivo | Código y bundle verificados; no ejecutado en teléfono ni emulador |
| Fotografías reales de tickets | No provistas, pendiente medir exactitud |

Las pruebas de API usan Supertest, JWT reales y bcrypt real con persistencia controlada. Verifican protección de rutas, error 404 para recursos ajenos, idempotencia, advertencia de duplicado y confirmación OCR. Las pruebas de Storage inyectan un almacén controlado: verifican bytes originales, path por usuario/gasto, autorización antes de firmar y conservación de cola ante falla. **No acreditan una conexión Firebase real.** La prueba de MySQL está incluida y se omite sin configuración explícita.

La imagen artificial de prueba únicamente ejercita el motor OCR real; no es ticket real ni prueba de exactitud general. No se insertaron gastos/ingresos ficticios en la aplicación. El único catálogo precargado es categorías. Tesseract descargó idiomas y produjo una transcripción desde píxeles; no se simuló su resultado. Hubo aviso de caché Fontconfig fuera de raíz escribible, sin impedir la prueba OCR.

## Aceptación pendiente

La aplicación **no se declara operativa de extremo a extremo**. Falta ejecutar SQL en MySQL 8 nuevo, configurar Firebase privado y JWT, verificar registro/persistencia/estadísticas con SQL real, y probar permisos/cámara/galería/revisión/imagen en dispositivo. También verificar carga, descarga y eliminación con un bucket real y ejecutar limpieza programada. El OCR conservador puede dejar campos vacíos; no se promete reconocer cualquier diseño de factura.

Las exportaciones son bundles JavaScript/Hermes, no APK/IPA ni instalación nativa. La versión SDK se mantuvo compatible con APP INMO, sin afirmar soporte de Expo Go actual. Consultar PLAN_IMPLEMENTACION.md para la lista completa de validación manual.


## Validaci?n posterior: actualizaci?n a SDK 58

Frontend actualizado a Expo 58.0.19, React 19.3, React Native 0.88 y React Navigation 7. TypeScript y la prueba monetaria aprobaron; Expo Doctor 20/20; compatibilidad de dependencias aprobada; bundles Android (916 m?dulos) e iOS (921 m?dulos) generados. Se comprob? el manifiesto HTTP de un servidor temporal para Expo Go SDK 58. Node local 22.23.4, sin cambio global. Detalles en control_gastos_frontend/MIGRACION_SDK58.md. El informe inicial anterior corresponde a SDK 52. Prueba en tel?fono pendiente.
