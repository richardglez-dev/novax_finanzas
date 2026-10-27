const { randomUUID } = require("node:crypto");
const { fallo } = require("../utilidades/errores");
const { saldo } = require("../utilidades/importes");
exports.crearModelo = (db) => {
  const consultar = async (sql, args = []) => {
    const [r] = await db.execute(sql, args);
    return r;
  };
  const propio = async (tabla, id, usuario, c = db) => {
    const [r] = await c.execute(
      "SELECT * FROM " + tabla + " WHERE id=? AND usuario_id=?",
      [id, usuario],
    );
    if (!r[0]) throw fallo(404, "Registro no encontrado.");
    return r[0];
  };
  const transaccion = async (usuario, fn) => {
    const c = await db.getConnection();
    try {
      await c.beginTransaction();
      await c.execute("SELECT id FROM usuarios WHERE id=? FOR UPDATE", [
        usuario,
      ]);
      const r = await fn(c);
      await c.commit();
      return r;
    } catch (e) {
      await c.rollback();
      throw e;
    } finally {
      c.release();
    }
  };
  const detalle = async (usuario, id) => {
    const g = await propio("gastos", id, usuario);
    g.detalles = await consultar(
      "SELECT producto,cantidad,precio_unitario,subtotal FROM detalle_gastos WHERE gasto_id=?",
      [id],
    );
    g.imagenes = await consultar(
      "SELECT id,mime FROM imagenes_gastos WHERE gasto_id=?",
      [id],
    );
    if (g.ocr_id) {
      const filas = await consultar(
        "SELECT texto FROM procesamientos_ocr WHERE id=? AND usuario_id=?",
        [g.ocr_id, usuario],
      );
      g.texto_ocr = filas[0]?.texto || null;
    }
    return g;
  };
  return {
    consultar,
    propio,
    transaccion,
    detalle,
    async crearGasto(usuario, d, clave) {
      return transaccion(usuario, async (c) => {
        const [existentes] = await c.execute(
          "SELECT id FROM gastos WHERE usuario_id=? AND clave_operacion=?",
          [usuario, clave],
        );
        if (existentes[0]) return { id: existentes[0].id, reintento: true };
        let ocr = null;
        if (d.ocr_id) {
          ocr = await propio("procesamientos_ocr", d.ocr_id, usuario, c);
          if (d.revisado !== true)
            throw fallo(400, "Confirme que revisó el ticket.");
          if (!["completado", "fallido"].includes(ocr.estado))
            throw fallo(409, "El ticket no está disponible para registrar.");
        }
        const [duplicados] = await c.execute(
          "SELECT id FROM gastos WHERE usuario_id=? AND ((? IS NOT NULL AND huella=?) OR (? <> '' AND comercio=? AND fecha=? AND importe=? AND moneda=?)) LIMIT 1",
          [
            usuario,
            ocr?.huella || null,
            ocr?.huella || null,
            d.comercio,
            d.comercio,
            d.fecha,
            d.importe,
            d.moneda,
          ],
        );
        if (duplicados.length && !d.permitir_duplicado)
          throw fallo(
            409,
            "Existe un gasto similar. Revise el historial y confirme si desea registrarlo de todas formas.",
            "TICKET_DUPLICADO",
          );
        const id = d.ocr_id || randomUUID();
        await c.execute(
          "INSERT INTO gastos(id,usuario_id,categoria_id,importe,moneda,fecha,hora,comercio,descripcion,ruc,numero_ticket,descuento,impuesto,origen,ocr_id,clave_operacion,huella) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
          [
            id,
            usuario,
            d.categoria_id,
            d.importe,
            d.moneda,
            d.fecha,
            d.hora || null,
            d.comercio,
            d.descripcion,
            d.ruc || null,
            d.numero_ticket || null,
            d.descuento,
            d.impuesto,
            ocr ? "ocr" : "manual",
            d.ocr_id || null,
            clave,
            ocr?.huella || null,
          ],
        );
        for (const p of d.detalles)
          await c.execute(
            "INSERT INTO detalle_gastos(gasto_id,producto,cantidad,precio_unitario,subtotal) VALUES(?,?,?,?,?)",
            [id, p.producto, p.cantidad, p.precio_unitario, p.subtotal],
          );
        if (ocr) {
          if (ocr.storage_path)
            await c.execute(
              "INSERT INTO imagenes_gastos(id,gasto_id,storage_path,mime) VALUES(?,?,?,?)",
              [randomUUID(), id, ocr.storage_path, ocr.mime],
            );
          await c.execute(
            "UPDATE procesamientos_ocr SET estado='consumido' WHERE id=? AND usuario_id=?",
            [ocr.id, usuario],
          );
        }
        return { id, reintento: false };
      });
    },
    async actualizarGasto(usuario, id, d) {
      return transaccion(usuario, async (c) => {
        await propio("gastos", id, usuario, c);
        await c.execute(
          "UPDATE gastos SET categoria_id=?,importe=?,moneda=?,fecha=?,hora=?,comercio=?,descripcion=?,ruc=?,numero_ticket=?,descuento=?,impuesto=? WHERE id=? AND usuario_id=?",
          [
            d.categoria_id,
            d.importe,
            d.moneda,
            d.fecha,
            d.hora || null,
            d.comercio,
            d.descripcion,
            d.ruc || null,
            d.numero_ticket || null,
            d.descuento,
            d.impuesto,
            id,
            usuario,
          ],
        );
        await c.execute("DELETE FROM detalle_gastos WHERE gasto_id=?", [id]);
        for (const p of d.detalles)
          await c.execute(
            "INSERT INTO detalle_gastos(gasto_id,producto,cantidad,precio_unitario,subtotal) VALUES(?,?,?,?,?)",
            [id, p.producto, p.cantidad, p.precio_unitario, p.subtotal],
          );
        return { id };
      });
    },
    async listarGastos(usuario, f) {
      let sql =
          "SELECT g.*,c.nombre AS categoria FROM gastos g JOIN categorias c ON c.id=g.categoria_id WHERE g.usuario_id=?",
        args = [usuario];
      for (const [campo, op, v] of [
        ["fecha", ">=", f.desde],
        ["fecha", "<=", f.hasta],
        ["categoria_id", "=", f.categoria_id],
        ["importe", ">=", f.minimo],
        ["importe", "<=", f.maximo],
        ["moneda", "=", f.moneda],
      ]) {
        if (v) {
          sql += " AND g." + campo + op + "?";
          args.push(v);
        }
      }
      if (f.comercio) {
        sql += " AND g.comercio LIKE ?";
        args.push("%" + f.comercio + "%");
      }
      sql +=
        " ORDER BY g.fecha DESC,g.created_at DESC LIMIT 100 OFFSET " +
        Number(f.pagina || 0) * 100;
      return consultar(sql, args);
    },
    async eliminarGasto(usuario, id) {
      return transaccion(usuario, async (c) => {
        const g = await propio("gastos", id, usuario, c);
        const [imgs] = await c.execute(
          "SELECT storage_path FROM imagenes_gastos WHERE gasto_id=?",
          [id],
        );
        for (const im of imgs)
          await c.execute(
            "INSERT IGNORE INTO archivos_pendientes(storage_path) VALUES(?)",
            [im.storage_path],
          );
        await c.execute("DELETE FROM gastos WHERE id=? AND usuario_id=?", [
          id,
          usuario,
        ]);
        if (g.ocr_id)
          await c.execute(
            "DELETE FROM procesamientos_ocr WHERE id=? AND usuario_id=?",
            [g.ocr_id, usuario],
          );
        return { id };
      });
    },
    async crearIngreso(usuario, d, clave) {
      return transaccion(usuario, async (c) => {
        const [r] = await c.execute(
          "SELECT id FROM ingresos WHERE usuario_id=? AND clave_operacion=?",
          [usuario, clave],
        );
        if (r[0]) return r[0];
        const id = randomUUID();
        await c.execute(
          "INSERT INTO ingresos(id,usuario_id,importe,moneda,fecha,descripcion,clave_operacion) VALUES(?,?,?,?,?,?,?)",
          [id, usuario, d.importe, d.moneda, d.fecha, d.descripcion, clave],
        );
        return { id };
      });
    },
    async resumen(usuario, mes, moneda) {
      const desde = mes + "-01",
        hasta = new Date(
          Date.UTC(Number(mes.slice(0, 4)), Number(mes.slice(5, 7)), 1),
        )
          .toISOString()
          .slice(0, 10);
      const [g, i, cat, dias, semanas, pres] = await Promise.all([
        consultar(
          "SELECT COALESCE(SUM(importe),0) AS total FROM gastos WHERE usuario_id=? AND moneda=? AND fecha>=? AND fecha<?",
          [usuario, moneda, desde, hasta],
        ),
        consultar(
          "SELECT COALESCE(SUM(importe),0) AS total FROM ingresos WHERE usuario_id=? AND moneda=? AND fecha>=? AND fecha<?",
          [usuario, moneda, desde, hasta],
        ),
        consultar(
          "SELECT c.nombre,CAST(SUM(g.importe) AS CHAR) AS total FROM gastos g JOIN categorias c ON c.id=g.categoria_id WHERE g.usuario_id=? AND g.moneda=? AND g.fecha>=? AND g.fecha<? GROUP BY c.id,c.nombre",
          [usuario, moneda, desde, hasta],
        ),
        consultar(
          "SELECT fecha AS periodo,CAST(SUM(importe) AS CHAR) AS total FROM gastos WHERE usuario_id=? AND moneda=? AND fecha>=? AND fecha<? GROUP BY fecha ORDER BY fecha",
          [usuario, moneda, desde, hasta],
        ),
        consultar(
          "SELECT YEARWEEK(fecha,3) AS periodo,CAST(SUM(importe) AS CHAR) AS total FROM gastos WHERE usuario_id=? AND moneda=? AND fecha>=? AND fecha<? GROUP BY YEARWEEK(fecha,3) ORDER BY periodo",
          [usuario, moneda, desde, hasta],
        ),
        consultar(
          "SELECT p.*,c.nombre AS categoria,CAST(COALESCE(SUM(g.importe),0) AS CHAR) AS consumido FROM presupuestos p JOIN categorias c ON c.id=p.categoria_id LEFT JOIN gastos g ON g.usuario_id=p.usuario_id AND g.categoria_id=p.categoria_id AND g.moneda=p.moneda AND g.fecha>=? AND g.fecha<? WHERE p.usuario_id=? AND p.mes=? AND p.moneda=? GROUP BY p.id,c.nombre",
          [desde, hasta, usuario, mes, moneda],
        ),
      ]);
      return {
        mes,
        moneda,
        gastos: String(g[0].total),
        ingresos: String(i[0].total),
        saldo: saldo(i[0].total, g[0].total),
        categorias: cat,
        diarios: dias,
        semanales: semanas,
        presupuestos: pres.map((p) => ({
          ...p,
          disponible: saldo(p.importe, p.consumido),
        })),
      };
    },
  };
};
