const { randomUUID } = require("node:crypto");
const { z } = require("zod");
const { esquemas, id, clave, fecha } = require("../utilidades/validaciones");
const { monetario } = require("../utilidades/importes");
exports.crearControlador = (m, t) => {
  const ok = (res, data, status = 200) =>
    res
      .status(status)
      .json({ success: true, message: "Operación completada.", data });
  const filtros = z.object({
    desde: fecha.optional(),
    hasta: fecha.optional(),
    categoria_id: z.coerce.number().int().positive().optional(),
    minimo: z.string().transform(monetario).optional(),
    maximo: z.string().transform(monetario).optional(),
    comercio: z.string().max(160).optional(),
    moneda: z.enum(["PYG", "USD", "BRL", "ARS"]).optional(),
    pagina: z.coerce.number().int().min(0).max(100000).optional(),
  });
  const periodo = (q) =>
    z
      .object({
        mes: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
        moneda: z.enum(["PYG", "USD", "BRL", "ARS"]).default("PYG"),
      })
      .parse(q);
  return {
    categorias: async (req, res) =>
      ok(res, await m.consultar("SELECT * FROM categorias ORDER BY id")),
    listar: async (req, res) =>
      ok(res, await m.listarGastos(req.user.id, filtros.parse(req.query))),
    detalle: async (req, res) =>
      ok(res, await m.detalle(req.user.id, id(req.params.id))),
    crear: async (req, res) =>
      ok(
        res,
        await m.crearGasto(
          req.user.id,
          esquemas.gasto.parse(req.body),
          clave(req.get("Idempotency-Key")),
        ),
        201,
      ),
    actualizar: async (req, res) =>
      ok(
        res,
        await m.actualizarGasto(
          req.user.id,
          id(req.params.id),
          esquemas.gasto.parse(req.body),
        ),
      ),
    eliminar: async (req, res) => {
      const r = await m.eliminarGasto(req.user.id, id(req.params.id));
      await t.limpiar().catch(() => {});
      ok(res, r);
    },
    ocr: async (req, res) =>
      ok(
        res,
        await t.procesar(
          req.user.id,
          req.file,
          clave(req.get("Idempotency-Key")),
        ),
      ),
    imagen: async (req, res) =>
      ok(
        res,
        await t.imagen(req.user.id, id(req.params.id), id(req.params.imagen)),
      ),
    ingresos: async (req, res) =>
      ok(
        res,
        await m.consultar(
          "SELECT * FROM ingresos WHERE usuario_id=? ORDER BY fecha DESC LIMIT 200",
          [req.user.id],
        ),
      ),
    crearIngreso: async (req, res) =>
      ok(
        res,
        await m.crearIngreso(
          req.user.id,
          esquemas.ingreso.parse(req.body),
          clave(req.get("Idempotency-Key")),
        ),
        201,
      ),
    actualizarIngreso: async (req, res) => {
      const registro = id(req.params.id),
        d = esquemas.ingreso.parse(req.body);
      await m.propio("ingresos", registro, req.user.id);
      await m.consultar(
        "UPDATE ingresos SET importe=?,fecha=?,moneda=?,descripcion=? WHERE id=? AND usuario_id=?",
        [d.importe, d.fecha, d.moneda, d.descripcion, registro, req.user.id],
      );
      ok(res, { id: registro });
    },
    eliminarIngreso: async (req, res) => {
      const registro = id(req.params.id);
      await m.propio("ingresos", registro, req.user.id);
      await m.consultar("DELETE FROM ingresos WHERE id=? AND usuario_id=?", [
        registro,
        req.user.id,
      ]);
      ok(res, { id: registro });
    },
    presupuesto: async (req, res) => {
      const d = esquemas.presupuesto.parse(req.body);
      await m.consultar(
        "INSERT INTO presupuestos(id,usuario_id,categoria_id,mes,importe,moneda) VALUES(?,?,?,?,?,?) ON DUPLICATE KEY UPDATE importe=VALUES(importe)",
        [randomUUID(), req.user.id, d.categoria_id, d.mes, d.importe, d.moneda],
      );
      ok(res, d);
    },
    resumen: async (req, res) => {
      const d = periodo(req.query);
      ok(res, await m.resumen(req.user.id, d.mes, d.moneda));
    },
    mensual: async (req, res) => {
      const d = periodo(req.query);
      ok(
        res,
        await m.consultar(
          "SELECT DATE_FORMAT(fecha,'%Y-%m') AS periodo,CAST(SUM(importe) AS CHAR) AS total FROM gastos WHERE usuario_id=? AND moneda=? AND YEAR(fecha)=? GROUP BY periodo ORDER BY periodo",
          [req.user.id, d.moneda, d.mes.slice(0, 4)],
        ),
      );
    },
  };
};
