const { test } = require("node:test"),
  assert = require("node:assert/strict"),
  request = require("supertest"),
  jwt = require("jsonwebtoken");
const { randomUUID } = require("node:crypto");
const { crearApp } = require("../app");
const { crearModelo } = require("../modelos/finanzas");
const secreto = "secreto-exclusivo-pruebas-32-caracteres",
  usuario = randomUUID(),
  otro = randomUUID(),
  gasto = randomUUID();
function token(id) {
  return (
    "JWT " +
    jwt.sign({ id }, secreto, {
      issuer: "control-gastos",
      audience: "control-gastos-app",
      expiresIn: "1h",
    })
  );
}
const db = {
  async execute(sql, args) {
    if (sql.startsWith("SELECT id,nombre,correo FROM usuarios"))
      return [
        [{ id: args[0], nombre: "Prueba", correo: "prueba@example.test" }],
      ];
    if (sql.startsWith("SELECT * FROM gastos"))
      return [args[1] === usuario ? [{ id: gasto, usuario_id: usuario }] : []];
    if (sql.startsWith("SELECT * FROM ingresos")) return [[]];
    if (sql.startsWith("SELECT * FROM procesamientos_ocr")) return [[]];
    if (sql === "SELECT 1") return [[{ 1: 1 }]];
    return [[]];
  },
};
db.getConnection = async () => ({
  execute: db.execute,
  beginTransaction: async () => {},
  commit: async () => {},
  rollback: async () => {},
  release() {},
});
const app = crearApp({ db, secreto });
test("API salud y protección JWT", async () => {
  assert.equal((await request(app).get("/health")).status, 200);
  assert.equal((await request(app).get("/api/gastos")).status, 401);
  assert.equal(
    (await request(app).get("/api/gastos").set("Authorization", "JWT invalido"))
      .status,
    401,
  );
});
test("API ajeno no puede leer, editar, eliminar ni pedir imagen", async () => {
  for (const metodo of ["get", "put", "delete"]) {
    let r = request(app)
      [metodo]("/api/gastos/" + gasto)
      .set("Authorization", token(otro));
    if (metodo === "put")
      r = r.send({ importe: "100.00", fecha: "2026-10-26", categoria_id: 8 });
    const respuesta = await r;
    assert.equal(respuesta.status, 404);
  }
  assert.equal(
    (
      await request(app)
        .get("/api/gastos/" + gasto + "/imagenes/" + randomUUID())
        .set("Authorization", token(otro))
    ).status,
    404,
  );
});
test("API valida gastos e idempotencia y formato imagen antes del OCR", async () => {
  assert.equal(
    (
      await request(app)
        .post("/api/gastos")
        .set("Authorization", token(usuario))
        .send({ importe: 125000 })
    ).status,
    400,
  );
  assert.equal(
    (
      await request(app)
        .post("/api/ocr")
        .set("Authorization", token(usuario))
        .set("Idempotency-Key", randomUUID())
        .attach("image", Buffer.from("falso"), "x.png")
    ).status,
    400,
  );
});
test("modelo autorización usa usuario en SQL y no filtra después", async () => {
  const m = crearModelo(db);
  await assert.rejects(
    m.propio("gastos", gasto, otro),
    (e) => e.status === 404,
  );
  assert.equal((await m.propio("gastos", gasto, usuario)).id, gasto);
});
test("idempotencia devuelve gasto previo sin volver a insertar", async () => {
  let inserciones = 0;
  const c = {
    beginTransaction: async () => {},
    commit: async () => {},
    rollback: async () => {},
    release() {},
    execute: async (sql) => {
      if (sql.startsWith("INSERT")) inserciones++;
      return sql.startsWith("SELECT id FROM gastos") ? [[{ id: gasto }]] : [[]];
    },
  };
  const m = crearModelo({ getConnection: async () => c });
  assert.deepEqual(await m.crearGasto(usuario, {}, randomUUID()), {
    id: gasto,
    reintento: true,
  });
  assert.equal(inserciones, 0);
});
test("OCR exige confirmación incluso si hay importe", async () => {
  const c = {
    beginTransaction: async () => {},
    commit: async () => {},
    rollback: async () => {},
    release() {},
    execute: async (sql) => [
      sql.startsWith("SELECT * FROM procesamientos_ocr")
        ? [{ id: randomUUID(), estado: "completado" }]
        : [],
    ],
  };
  const m = crearModelo({ getConnection: async () => c });
  await assert.rejects(
    m.crearGasto(
      usuario,
      { ocr_id: randomUUID(), revisado: false },
      randomUUID(),
    ),
    (e) => e.status === 400,
  );
});

test("gasto duplicado con distinta clave requiere confirmación", async () => {
  let insertado = false;
  const c = {
    beginTransaction: async () => {},
    commit: async () => {},
    rollback: async () => {},
    release() {},
    execute: async (sql) => {
      if (sql.startsWith("INSERT")) insertado = true;
      return [sql.includes("huella=?") ? [{ id: gasto }] : []];
    },
  };
  const m = crearModelo({ getConnection: async () => c });
  await assert.rejects(
    m.crearGasto(
      usuario,
      {
        comercio: "Comercio",
        fecha: "2026-10-26",
        importe: "125000.00",
        moneda: "PYG",
      },
      randomUUID(),
    ),
    (e) => e.codigo === "TICKET_DUPLICADO",
  );
  assert.equal(insertado, false);
});
