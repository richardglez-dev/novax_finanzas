# Plan y estado de implementación

1. Análisis: realizado antes del código. Evidencia en ANALISIS_ARQUITECTURA.md; referencias de solo lectura.
2. Diseño: capas, SQL normalizado, contratos API y proveedor Tesseract implementados.
3. Backend: código y pruebas locales implementados; integración MySQL/Firebase pendiente de servicios nuevos.
4. Frontend: pantallas, ViewModels, Context API, navegación y repositorios implementados; validar en dispositivo.
5. OCR: motor real comprobado con imagen artificial de prueba; extracción y revisión implementadas. Evaluación con fotografías reales paraguayas pendiente.
6. Estadísticas/presupuestos: consultas agregadas por moneda, período/categoría y gráficos implementados. Contrastar resultados con MySQL real pendiente.
7. Validaciones: tests locales automatizados; prueba MySQL condicional; aún sin prueba de extremo a extremo en dispositivo y bucket real.
8. Documentación: instalación, Firebase, endpoints, Postman y límites incluidos. No equivale a aceptación operativa final.

## Pasos que faltan para aceptación

- Proveer MySQL 8 nuevo y ejecutar BASE_DATOS.sql; configurar usuario SQL con permisos necesarios.
- Crear bucket privado y credenciales nuevas. Configurar backend .env fuera de control de versiones.
- Ejecutar TEST_MYSQL_URL contra una base exclusiva de pruebas ya inicializada. No usar base con datos reales.
- Ejecutar app mediante Expo Go SDK 58 o development build compatible con SDK 58 en teléfono/emulador. Configurar IP de API y permisos cámara/galería.
- Registrar dos cuentas; verificar autenticación, gasto manual, ingreso, presupuesto, filtros, edición y saldo.
- Fotografiar ticket real y uno ilegible; confirmar revisión y guardar. Comprobar DECIMAL en SQL, objeto privado y URL temporal desde detalle.
- Repetir guardado con igual clave; repetir ticket con distinta clave y confirmar advertencia. Probar recursos de la otra cuenta y límites de imágenes.
- Eliminar gasto y comprobar eliminación eventual en Storage; simular indisponibilidad Storage y reintentar limpieza.
- Validar en Android e iOS, incluido teclado, áreas seguras, accesibilidad y errores de permisos.

Las rutas de entrega se ubican bajo C:\ReactNative por permisos del entorno; pueden trasladarse luego a los destinos originalmente propuestos sin rutas absolutas en el código de ejecución.

Actualizaci?n autorizada: el frontend migra a Expo SDK 58; el an?lisis de APP INMO conserva las versiones hist?ricas originales como evidencia.
