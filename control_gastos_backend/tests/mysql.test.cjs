const { test } = require("node:test"),
  assert = require("node:assert/strict");
test(
  "integración MySQL real: transacciones e aislamiento",
  { skip: !process.env.TEST_MYSQL_URL },
  async () => {
    const mysql = require("mysql2/promise"),
      { randomUUID } = require("node:crypto"),
      { crearModelo } = require("../modelos/finanzas");
    const db = mysql.createPool({
        uri: process.env.TEST_MYSQL_URL,
        dateStrings: true,
      }),
      m = crearModelo(db),
      u = randomUUID(),
      v = randomUUID();
    try {
      await db.execute(
        "INSERT INTO usuarios(id,nombre,correo,contrasenha) VALUES(?,?,?,?),(?,?,?,?)",
        [
          u,
          "Prueba",
          u + "@test.local",
          "hash",
          v,
          "Otra",
          v + "@test.local",
          "hash",
        ],
      );
      const clave = randomUUID(),
        d = {
          categoria_id: 8,
          importe: "125000.00",
          moneda: "PYG",
          fecha: "2026-10-26",
          comercio: "Comercio de prueba",
          descripcion: "",
          descuento: "0",
          impuesto: "0",
          detalles: [],
        };
      const [a, b] = await Promise.all([
        m.crearGasto(u, d, clave),
        m.crearGasto(u, d, clave),
      ]);
      assert.equal(a.id, b.id);
      await assert.rejects(m.detalle(v, a.id), (e) => e.status === 404);
      await assert.rejects(
        m.crearGasto(u, d, randomUUID()),
        (e) => e.codigo === "TICKET_DUPLICADO",
      );
      assert.equal((await m.detalle(u, a.id)).importe, "125000.00");
      await m.eliminarGasto(u, a.id);
    } finally {
      await db.execute("DELETE FROM gastos WHERE usuario_id IN (?,?)", [u, v]);
      await db.execute("DELETE FROM usuarios WHERE id IN (?,?)", [u, v]);
      await db.end();
    }
  },
);
