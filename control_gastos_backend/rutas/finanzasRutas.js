const { asyncRuta: a } = require("../utilidades/errores");
module.exports = (app, c, auth, upload) => {
  app.use("/api", auth);
  app.get("/api/categorias", a(c.categorias));
  app.get("/api/gastos", a(c.listar));
  app.post("/api/gastos", a(c.crear));
  app.get("/api/gastos/:id", a(c.detalle));
  app.put("/api/gastos/:id", a(c.actualizar));
  app.delete("/api/gastos/:id", a(c.eliminar));
  app.get("/api/gastos/:id/imagenes/:imagen", a(c.imagen));
  app.post("/api/ocr", upload.single("image"), a(c.ocr));
  app.get("/api/ingresos", a(c.ingresos));
  app.post("/api/ingresos", a(c.crearIngreso));
  app.put("/api/ingresos/:id", a(c.actualizarIngreso));
  app.delete("/api/ingresos/:id", a(c.eliminarIngreso));
  app.put("/api/presupuestos", a(c.presupuesto));
  app.get("/api/estadisticas", a(c.resumen));
  app.get("/api/estadisticas/mensuales", a(c.mensual));
};
