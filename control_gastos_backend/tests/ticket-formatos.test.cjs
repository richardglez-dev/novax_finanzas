const { test } = require("node:test");
const assert = require("node:assert/strict");
const { extraerTicket } = require("../servicios/ocr/extraerTicket");

test("ticket comedor: cuatro productos sin cantidad, símbolo monetario leído como 6", () => {
  const r = extraerTicket([
    "RES", "1390", "Flex Catering Empresarial", "NIF1 3",
    "ADES TROPICAL 200ML 5.000", "ADES MANZANA 200ML 5.000",
    "MIXTO PAN BLANCO 6.000", "MENU EJECUTIVO (CONDOR) 25,000",
    "TOTAL 41.000 6", "Credito Condor 41.000", "CAMBIO 06",
    "IVA Débito Fiscal 10% 3728", "Total de Impuestos 3728 €",
    "19/10/2026 08:02:51",
  ].join("\n"));
  assert.equal(r.comercio, "Flex Catering Empresarial");
  assert.equal(r.importe, "41000.00");
  assert.equal(r.fecha, "2026-10-19");
  assert.equal(r.hora, "08:02:51");
  assert.equal(r.impuesto, "3728.00");
  assert.equal(r.detalles.length, 4);
  assert.deepEqual(r.detalles.map((p) => [p.producto, p.cantidad, p.precio_unitario, p.subtotal]), [
    ["ADES TROPICAL 200ML", "1", "5000.00", "5000.00"],
    ["ADES MANZANA 200ML", "1", "5000.00", "5000.00"],
    ["MIXTO PAN BLANCO", "1", "6000.00", "6000.00"],
    ["MENU EJECUTIVO (CONDOR)", "1", "25000.00", "25000.00"],
  ]);
  assert.ok(r.advertencias.some((s) => s.includes("se asumió 1")));
});

test("supermercado: respeta cantidades explícitas y fraccionadas en varios órdenes", () => {
  for (const linea of ["2 x 5.000 Leche 10.000", "Leche 2 5.000 10.000", "2 Leche 5.000 10.000", "Leche\n2 x 5.000 10.000", "Leche 2 x 5.000", "2 x 5.000 Leche"]) {
    const r = extraerTicket("SUPERMERCADO\n" + linea + "\nTOTAL 10.000");
    assert.deepEqual(r.detalles, [{ producto: "Leche", cantidad: "2", precio_unitario: "5000.00", subtotal: "10000.00" }], linea);
    assert.equal(r.advertencias.some((s) => s.includes("se asumió")), false);
  }
  assert.equal(extraerTicket("Queso 0,5 10.000 5.000\nTOTAL 5.000").detalles[0].cantidad, "0.5");
});

test("no convierte cantidades explícitas inconsistentes ni metadatos en productos", () => {
  assert.deepEqual(extraerTicket("Pan 2 1.000 3.000\nTOTAL 3.000").detalles, []);
  assert.deepEqual(extraerTicket("NIF1 3\nRUC 1234567\nTOTAL 3").detalles, []);
  assert.deepEqual(extraerTicket("Pan 1.000\nTOTAL 2.000").detalles, []);
  assert.equal(extraerTicket("TOTAL 41.000\nTotal de Impuestos 3.728").importe, "41000.00");
  assert.equal(extraerTicket("TOTAL 41.000\nTOTAL 42.000").importe, null);
});

test("mantiene el orden y los productos repetidos en tickets mixtos", () => {
  const r = extraerTicket("Pan 1.000\n2 x 5.000 Leche 10.000\nPan 1.000\nTOTAL 12.000");
  assert.deepEqual(r.detalles.map((p) => p.producto), ["Pan", "Leche", "Pan"]);
});

test("tik3: recupera total y cuatro productos con símbolo pegado y ruido al final de fila", () => {
  for (const total of ["TOTAL 410006", "TOTAL410006", "TOTAL 41.0006"]) {
    const r = extraerTicket([
      "Flex Catering Empresarial", "NIF:1",
      "ADES TROPICAL 200ML 5.000", "ADES MANZANA 200ML 5.000 |",
      "MIXTO PAN BLANCO 6.000", "MENU EJECUTIVO (CONDOR) 25.000",
      total, "Credito Condor LA $41.000 |", "CAMBIO 0G",
    ].join("\n"));
    assert.equal(r.importe, "41000.00", total);
    assert.equal(r.detalles.length, 4, total);
    assert.ok(r.advertencias.some((s) => s.includes("Se corrigió")));
  }
});

test("no elimina dígitos de un total real terminado en 6 ni adivina sin corroboración", () => {
  const r = extraerTicket("Producto 410.006\nTOTAL 410006\nCredito $410.006");
  assert.equal(r.importe, "410006.00");
  assert.equal(r.detalles.length, 1);
  assert.equal(r.advertencias.some((s) => s.includes("Se corrigió")), false);
  assert.equal(extraerTicket("TOTAL 410006").importe, "410006.00");
});

test("símbolo 6: corrige sufijos y prefijos corroborados por productos sin línea de pago", () => {
  for (const total of ["410006", "41.0006", "641000", "641.000", "6 41.000", "41.000 6"]) {
    const r = extraerTicket("Comercio\nPan 41.000\nTOTAL " + total);
    assert.equal(r.importe, "41000.00", total);
    assert.equal(r.detalles.length, 1, total);
  }
});

test("símbolo 6: usa el pago cuando no se reconocieron todos los productos", () => {
  for (const total of ["410006", "41.0006", "641000"]) {
    const r = extraerTicket("Comercio\nPan 5.000\nTOTAL " + total + "\nTarjeta 41.000");
    assert.equal(r.importe, "41000.00", total);
  }
});

test("símbolo 6: no modifica un total legítimo que empieza o termina en 6", () => {
  for (const valor of ["641000", "410006", "6"]) {
    const r = extraerTicket("Producto " + valor + "\nTOTAL " + valor);
    assert.equal(r.importe, valor + ".00");
    assert.equal(r.advertencias.some((s) => s.includes("Se corrigió")), false);
  }
});

test("símbolo 6: la transcripción presentada también muestra el símbolo corregido", () => {
  for (const total of ["410006", "41.0006", "641000", "6 41.000", "41.000 6"]) {
    const r = extraerTicket("Pan 41.000\nTOTAL " + total);
    assert.match(r.texto_normalizado, /TOTAL 41\.000 ₲/);
  }
});

test("símbolo 6: las referencias contradictorias requieren revisión", () => {
  assert.equal(extraerTicket("Pan 41.000\nTOTAL 410006\nTarjeta 410.006").importe, null);
});
