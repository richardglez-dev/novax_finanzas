const { randomUUID, createHash } = require("node:crypto");
const { validar } = require("../utilidades/imagenes");
const { crearProveedor } = require("./ocr/proveedorOCR");
const { extraerTicket } = require("./ocr/extraerTicket");
const storage = require("../utilidades/cloud_storage");
const { fallo } = require("../utilidades/errores");
exports.crearServicio = (
  modelo,
  almacen = storage,
  proveedor = crearProveedor,
) => ({
  async procesar(usuario, file, clave) {
    const formato = await validar(file),
      huella = createHash("sha256").update(file.buffer).digest("hex");
    let registro = await modelo.transaccion(usuario, async (c) => {
      const [r] = await c.execute(
        "SELECT * FROM procesamientos_ocr WHERE id=? AND usuario_id=?",
        [clave, usuario],
      );
      if (r[0]) return { ...r[0], existente: true };
      await c.execute(
        "INSERT INTO procesamientos_ocr(id,usuario_id,proveedor,huella,mime) VALUES(?,?,?,?,?)",
        [
          clave,
          usuario,
          process.env.OCR_PROVIDER || "tesseract",
          huella,
          file.mimetype,
        ],
      );
      return { id: clave };
    });
    if (registro.existente) {
      if (["pendiente", "procesando"].includes(registro.estado))
        throw fallo(409, "El ticket todavía se está procesando.");
      const resultado = typeof registro.resultado === "string"
        ? JSON.parse(registro.resultado) : registro.resultado;
      return {
        id: registro.id,
        estado: registro.estado,
        resultado,
        texto: resultado?.texto_normalizado || registro.texto,
        error: registro.error,
      };
    }
    const path =
      "facturas_gastos/usuarios/" +
      usuario +
      "/gastos/" +
      clave +
      "/" +
      randomUUID() +
      "." +
      formato;
    // Registrar path ANTES de subir: limpieza puede recuperar fallos/crashes intermedios.
    await modelo.consultar(
      "UPDATE procesamientos_ocr SET storage_path=?,estado='procesando' WHERE id=? AND usuario_id=?",
      [path, clave, usuario],
    );
    let subida = false;
    try {
      await almacen.guardar(path, file.buffer, file.mimetype);
      subida = true;
      const p = proveedor();
      await modelo.consultar(
        "UPDATE procesamientos_ocr SET proveedor=? WHERE id=? AND usuario_id=?",
        [p.nombre, clave, usuario],
      );
      const r = await p.reconocer(file.buffer),
        resultado = extraerTicket(r.texto);
      await modelo.consultar(
        "UPDATE procesamientos_ocr SET estado='completado',texto=?,resultado=?,error=NULL WHERE id=? AND usuario_id=?",
        [r.texto, JSON.stringify(resultado), clave, usuario],
      );
      return {
        id: clave,
        estado: "completado",
        texto: resultado.texto_normalizado || r.texto,
        resultado,
        confianza: r.confianza,
      };
    } catch (e) {
      if (!subida) {
        await modelo.consultar(
          "INSERT IGNORE INTO archivos_pendientes(storage_path) VALUES(?)",
          [path],
        );
        await modelo.consultar(
          "UPDATE procesamientos_ocr SET storage_path=NULL WHERE id=? AND usuario_id=?",
          [clave, usuario],
        );
      }
      await modelo.consultar(
        "UPDATE procesamientos_ocr SET estado='fallido',error=? WHERE id=? AND usuario_id=?",
        [
          "No se pudo procesar el ticket. Puede completar los datos manualmente.",
          clave,
          usuario,
        ],
      );
      return {
        id: clave,
        estado: "fallido",
        resultado: null,
        error:
          "No se pudo procesar el ticket. Complete los campos manualmente; la fotografía se conservará si se pudo subir.",
      };
    }
  },
  async imagen(usuario, gasto, imagen) {
    await modelo.propio("gastos", gasto, usuario);
    const rows = await modelo.consultar(
      "SELECT storage_path FROM imagenes_gastos WHERE id=? AND gasto_id=?",
      [imagen, gasto],
    );
    if (!rows[0]) throw fallo(404, "Imagen no encontrada.");
    return { url: await almacen.firmar(rows[0].storage_path), expira_en: 300 };
  },
  async limpiar() {
    const rows = await modelo.consultar(
      "SELECT storage_path FROM archivos_pendientes",
    );
    for (const r of rows) {
      await almacen.eliminar(r.storage_path);
      await modelo.consultar(
        "DELETE FROM archivos_pendientes WHERE storage_path=?",
        [r.storage_path],
      );
    }
  },
});
