const { test } = require("node:test");
const assert = require("node:assert/strict");
const { importeLocal, monetario, saldo } = require("../utilidades/importes");
const { extraerTicket } = require("../servicios/ocr/extraerTicket");
const { esquemas } = require("../utilidades/validaciones");
const { validar } = require("../utilidades/imagenes");
const sharp = require("sharp");
test("guaraníes: puntos siempre son miles", () => {
  for (const [a, b] of [
    ["25.000", "25000.00"],
    ["125.500", "125500.00"],
    ["1.250.000", "1250000.00"],
    ["₲ 125.000", "125000.00"],
    ["125.000,50", "125000.50"],
  ])
    assert.equal(importeLocal(a), b);
  assert.equal(importeLocal("125.00"), null);
  assert.equal(importeLocal("12.34.5"), null);
});
test("dinero exacto y contrato JSON", () => {
  assert.equal(saldo("0.30", "0.20"), "0.10");
  assert.equal(saldo("100", "125000"), "-124900.00");
  assert.throws(() => monetario(125));
  assert.throws(() => monetario("0"));
  assert.equal(monetario("125000"), "125000.00");
});
test("extracción conservadora y fecha paraguaya", () => {
  const r = extraerTicket(
    "SUPERMERCADO PRUEBA\nRUC: 80012345-6\n26/10/2026 14:30\nFACTURA 001-001-0001234\nTOTAL GS 125.000",
  );
  assert.equal(r.importe, "125000.00");
  assert.equal(r.fecha, "2026-10-26");
  assert.equal(r.ruc, "80012345-6");
  assert.deepEqual(r.detalles, []);
  assert.equal(extraerTicket("TOTAL 25.000\nTOTAL 35.000").importe, null);
  assert.equal(extraerTicket("SUBTOTAL 25.000").importe, null);
  assert.equal(extraerTicket("31/02/2026").fecha, null);
});
test("validación rechaza fecha inexistente y cantidades negativas", () => {
  const d = { importe: "100.00", fecha: "2026-02-31", categoria_id: 1 };
  assert.throws(() => esquemas.gasto.parse(d));
  assert.throws(() =>
    esquemas.gasto.parse({
      ...d,
      fecha: "2026-02-28",
      detalles: [
        {
          producto: "x",
          cantidad: "-1",
          precio_unitario: "100",
          subtotal: "100",
        },
      ],
    }),
  );
});
test("imágenes valida bytes reales, MIME y tamaño", async () => {
  const buffer = await sharp({
    create: { width: 30, height: 30, channels: 3, background: "white" },
  })
    .png()
    .toBuffer();
  assert.equal(await validar({ buffer, mimetype: "image/png" }), "png");
  await assert.rejects(validar({ buffer, mimetype: "image/jpeg" }));
  await assert.rejects(
    validar({ buffer: Buffer.from("archivo falso"), mimetype: "image/png" }),
  );
  await assert.rejects(
    validar({
      buffer: Buffer.alloc(8 * 1024 * 1024 + 1),
      mimetype: "image/png",
    }),
  );
});

test("productos solo cuando cantidad por precio coincide con subtotal", () => {
  const r = extraerTicket(
    "2 x 12.500 Leche entera 25.000\n3 x 10.000 Pan 35.000\nDESCUENTO 1.000\nTOTAL IVA 2.181\nTOTAL 24.000",
  );
  assert.equal(r.detalles.length, 1);
  assert.equal(r.detalles[0].subtotal, "25000.00");
  assert.equal(r.descuento, "1000.00");
  assert.equal(r.impuesto, "2181.00");
});
