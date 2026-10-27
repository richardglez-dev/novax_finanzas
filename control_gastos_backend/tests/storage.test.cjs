const { test } = require("node:test"),
  assert = require("node:assert/strict");
const { crearServicio } = require("../servicios/ticketsServicio");
test("fotografía privada: autorización antes de generar URL y TTL breve", async () => {
  let firmadas = 0;
  const almacen = {
    firmar: async (p) => {
      firmadas++;
      assert.equal(p, "usuarios/u/gastos/g/ticket.png");
      return "https://storage.example.test/temporal";
    },
  };
  const modelo = {
    propio: async (t, id, u) => {
      if (u !== "u")
        throw Object.assign(new Error("No encontrado"), { status: 404 });
    },
    consultar: async () => [{ storage_path: "usuarios/u/gastos/g/ticket.png" }],
  };
  const t = crearServicio(modelo, almacen);
  await assert.rejects(t.imagen("otro", "g", "i"));
  assert.equal(firmadas, 0);
  assert.deepEqual(await t.imagen("u", "g", "i"), {
    url: "https://storage.example.test/temporal",
    expira_en: 300,
  });
});
test("eliminación fallida conserva cola durable para reintento", async () => {
  let borrada = false;
  const modelo = {
    consultar: async (sql) => {
      if (sql.startsWith("DELETE")) borrada = true;
      return [{ storage_path: "privado" }];
    },
  };
  const t = crearServicio(modelo, {
    eliminar: async () => {
      throw new Error("Storage no disponible");
    },
  });
  await assert.rejects(t.limpiar());
  assert.equal(borrada, false);
});

test("subida conserva bytes originales y devuelve borrador revisable", async () => {
  const sharp = require("sharp"),
    { randomUUID } = require("node:crypto");
  const buffer = await sharp({
      create: { width: 50, height: 50, channels: 3, background: "white" },
    })
      .png()
      .toBuffer(),
    id = randomUUID(),
    usuario = randomUUID();
  const cambios = [];
  const modelo = {
    transaccion: async (u, fn) => fn({ execute: async () => [[]] }),
    consultar: async (sql, args) => {
      cambios.push({ sql, args });
      return [];
    },
  };
  let subida = false;
  const almacen = {
    guardar: async (path, bytes, mime) => {
      assert.ok(path.startsWith("facturas_gastos/usuarios/" + usuario + "/gastos/" + id + "/"));
      assert.equal(bytes, buffer);
      assert.equal(mime, "image/png");
      subida = true;
    },
  };
  const proveedor = () => ({
    nombre: "prueba",
    reconocer: async () => ({
      texto: "SUPERMERCADO\nTOTAL 125.000",
      confianza: 90,
    }),
  });
  const r = await crearServicio(modelo, almacen, proveedor).procesar(
    usuario,
    { buffer, mimetype: "image/png" },
    id,
  );
  assert.ok(subida);
  assert.equal(r.estado, "completado");
  assert.equal(r.resultado.importe, "125000.00");
  assert.ok(cambios.some((c) => c.sql.includes("estado='completado'")));
});

test("OCR presenta el símbolo corregido y conserva la transcripción original", async () => {
  const sharp = require("sharp");
  const { randomUUID } = require("node:crypto");
  const buffer = await sharp({ create: { width: 30, height: 30, channels: 3, background: "white" } }).png().toBuffer();
  const texto = "Comercio\nPan 41.000\nTOTAL 410006\nTarjeta 41.000";
  let textoGuardado;
  const modelo = {
    transaccion: async (u, fn) => fn({ execute: async () => [[]] }),
    consultar: async (sql, args) => {
      if (sql.includes("estado='completado'")) textoGuardado = args[0];
      return [];
    },
  };
  const r = await crearServicio(modelo, { guardar: async () => {} }, () => ({
    nombre: "prueba", reconocer: async () => ({ texto, confianza: 90 }),
  })).procesar(randomUUID(), { buffer, mimetype: "image/png" }, randomUUID());
  assert.equal(r.resultado.importe, "41000.00");
  assert.match(r.texto, /TOTAL 41\.000 ₲/);
  assert.equal(textoGuardado, texto);
});

test("OCR en caché también presenta la transcripción normalizada", async () => {
  const sharp = require("sharp");
  const buffer = await sharp({ create: { width: 30, height: 30, channels: 3, background: "white" } }).png().toBuffer();
  const resultado = { texto_normalizado: "TOTAL 41.000 ₲" };
  const modelo = { transaccion: async (u, fn) => fn({ execute: async () => [[{
    id: "ocr", estado: "completado", texto: "TOTAL 410006", resultado: JSON.stringify(resultado),
  }]] }) };
  const r = await crearServicio(modelo, {}, () => { throw new Error("No reprocesar"); })
    .procesar("usuario", { buffer, mimetype: "image/png" }, "clave");
  assert.equal(r.texto, resultado.texto_normalizado);
});
