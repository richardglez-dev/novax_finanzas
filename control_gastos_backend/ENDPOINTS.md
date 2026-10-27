# API Control de Gastos

Base: http://localhost:3000/api. JSON UTF-8; respuesta {success,message,data}; errores {success:false,message,codigo?}. Fechas AAAA-MM-DD, mes AAAA-MM. Importes canónicos son **strings** decimales sin miles: "125000.00". Todas las rutas salvo registro/login y health/ready requieren Authorization: JWT <token>. Nunca se toma usuario_id del cuerpo.

| Método | Ruta                         | Uso                                                                                                |
| ------ | ---------------------------- | -------------------------------------------------------------------------------------------------- |
| POST   | /usuarios/registro           | nombre, correo, contrasenha (10–72 caracteres)                                                     |
| POST   | /usuarios/login              | correo, contrasenha; devuelve session_token con prefijo JWT                                        |
| GET    | /categorias                  | Catálogo compartido                                                                                |
| GET    | /gastos                      | Filtros desde, hasta, categoria_id, comercio, minimo, maximo, moneda, pagina (base 0; 100 filas)   |
| POST   | /gastos                      | Registrar; Idempotency-Key UUID obligatorio                                                        |
| GET    | /gastos/:id                  | Incluye productos e identificadores de imágenes                                                    |
| PUT    | /gastos/:id                  | Reemplaza campos editables y detalles; conserva origen e imagen                                    |
| DELETE | /gastos/:id                  | Elimina y encola borrado durable de la fotografía                                                  |
| POST   | /ocr                         | Multipart image; Idempotency-Key UUID obligatorio; JPEG/PNG hasta 8 MB/24 MP                       |
| GET    | /gastos/:id/imagenes/:imagen | Devuelve URL firmada válida 300 segundos                                                           |
| GET    | /ingresos                    | Últimos 200 ingresos del usuario                                                                   |
| POST   | /ingresos                    | importe, fecha, descripcion, moneda; Idempotency-Key UUID                                          |
| PUT    | /ingresos/:id                | Modifica ingreso propio                                                                            |
| DELETE | /ingresos/:id                | Elimina ingreso propio                                                                             |
| PUT    | /presupuestos                | categoria_id, mes, importe, moneda; upsert por usuario/categoría/mes/moneda                        |
| GET    | /estadisticas                | mes obligatorio, moneda predeterminada PYG; saldo, categorías, diarios, semanas ISO y presupuestos |
| GET    | /estadisticas/mensuales      | mes obligatorio (selecciona año), moneda; serie de gastos por mes                                  |

/health y /ready están fuera de /api. Health comprueba proceso; ready ejecuta SELECT 1 en MySQL. Health no acredita disponibilidad Firebase.

Ejemplo gasto: {"importe":"125000.00","fecha":"2026-10-26","categoria_id":1,"moneda":"PYG","comercio":"Comercio","descripcion":"Compra","detalles":[{"producto":"Leche","cantidad":"2","precio_unitario":"12500.00","subtotal":"25000.00"}]}.

Para guardar OCR agregar ocr_id y revisado:true. El backend permite únicamente borradores propios completados o fallidos. Si falló la subida se guarda sin imagen, con advertencia en OCR; no se simula éxito de Storage. Las imágenes se almacenan durante el procesamiento para preservar el original hasta revisión; los borradores abandonados caducan por limpieza a las 24 h. El id reservado para el futuro gasto coincide con el OCR, por lo que el path final conserva usuarios/{usuarioId}/gastos/{gastoId}/{uuid}.jpeg.

El OCR devuelve {id,estado,texto,resultado,confianza?}. resultado incluye campos nullable y advertencias. Nunca crea un gasto. No admite ejecución automática sin revisión. Extracción de productos limitada a líneas explícitas cantidad x precio descripción subtotal con multiplicación consistente. IVA únicamente si hay una línea inequívoca TOTAL IVA; no infiere impuestos desde tasas. USD/BRL se detectan por indicadores explícitos; revisar siempre moneda.

Un reintento debe conservar la misma clave y cuerpo. La clave identifica la operación: si se modifica el cuerpo conservando la clave, se devuelve el primer registro; no se crea otro. Distintas claves con misma huella o mismo comercio/fecha/importe/moneda generan 409 TICKET_DUPLICADO. El usuario puede confirmar permitir_duplicado:true. Comprobación y escritura se serializan con bloqueo de la fila del usuario en MySQL, también entre procesos. OCR no puede consumirse dos veces.

Códigos: 400 validación, 401 sesión, 404 recurso ajeno/inexistente, 409 duplicado/conflicto, 413 tamaño, 429 límite, 500 error genérico. POST OCR puede devolver estado fallido con HTTP 200: el cliente debe inspeccionar estado y error. Autenticación: 20 intentos/15 min por IP; OCR: 6/min por IP y un reconocimiento activo por proceso. Detrás de proxy configure trust proxy de forma específica antes de producción.

Postman: importar postman/ControlGastos.postman_collection.json, configurar baseUrl, correo, contrasenha; las solicitudes registro/login guardan automáticamente token. No exportar tokens reales junto al repositorio.

En Postman, cambie claveOperacion para cada operación nueva y consérvela al reintentar la misma solicitud. La colección no renueva esta clave automáticamente para evitar duplicados accidentales.
