exports.fallo = (status, message, codigo) =>
  Object.assign(new Error(message), { status, codigo });
exports.asyncRuta = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
exports.errores = (err, req, res, next) => {
  let status = err.status || 500,
    message =
      status < 500
        ? err.message
        : "No se pudo completar la operación. Intente nuevamente.";
  if (err.name === "ZodError") {
    status = 400;
    message = err.issues
      .map((i) => i.path.join(".") + ": " + i.message)
      .join("; ");
  }
  if (err.code === "LIMIT_FILE_SIZE") {
    status = 413;
    message = "La imagen supera 8 MB.";
  }
  if (err.name === "MulterError" && status === 500) {
    status = 400;
    message = "Adjunte una única imagen en el campo image.";
  }
  if (err.code === "ER_DUP_ENTRY") {
    status = 409;
    message = "El registro ya existe. Revise antes de repetir la operación.";
  }
  if (err.code === "ER_NO_REFERENCED_ROW_2") {
    status = 400;
    message = "La categoría o referencia no existe.";
  }
  res.status(status).json({ success: false, message, codigo: err.codigo });
};
