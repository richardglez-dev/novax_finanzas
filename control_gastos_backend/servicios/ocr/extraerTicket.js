const { importeLocal } = require("../../utilidades/importes");
exports.extraerTicket = (texto) => {
  const lineas = texto
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  const totales = lineas.filter(
    (s) =>
      /\bTOTAL\b/i.test(s) && !/SUB\s*TOTAL|IVA|IMPUESTO|DESCUENTO/i.test(s),
  );
  const candidatos = totales.flatMap((s) => {
    const tokens = s.match(/\d[\d.,]*/g) || [];
    const v = importeLocal(tokens.at(-1));
    return v ? [v] : [];
  });
  const unicos = [...new Set(candidatos)];
  const f = texto.match(/\b(\d{2})[/-](\d{2})[/-](\d{4})\b/);
  let fecha = f ? f[3] + "-" + f[2] + "-" + f[1] : null;
  if (fecha) {
    const d = new Date(fecha + "T12:00:00Z");
    if (isNaN(+d) || d.toISOString().slice(0, 10) !== fecha) fecha = null;
  }
  const ruc = texto.match(/\bRUC\s*[:.]?\s*(\d{5,9}-\d)\b/i)?.[1] || null;
  const hora =
    texto.match(/\b([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?\b/)?.[0] || null;
  const numero_ticket =
    texto.match(
      /(?:FACTURA|TICKET)\s*(?:N[ºo°.]*)?\s*:?\s*(\d{3}-\d{3}-\d{5,9})/i,
    )?.[1] || null;
  const comercio =
    lineas.find(
      (s) => /[a-záéíóúñ]{3}/i.test(s) && !/^RUC|FACTURA|TICKET|FECHA/i.test(s),
    ) || null;
  const detalles = [];
  for (const linea of lineas) {
    // Solo líneas explícitas: cantidad x precio_unitario descripción subtotal.
    const m = linea.match(
      /^(\d+(?:,\d{1,3})?)\s*[xX]\s*(\d[\d.,]*)\s+(.+?)\s+(\d[\d.,]*)$/,
    );
    if (!m) continue;
    const cantidad = m[1].replace(",", "."),
      precio = importeLocal(m[2]),
      subtotal = importeLocal(m[4]);
    if (precio && subtotal && Number(cantidad) > 0) {
      const Decimal = require("decimal.js");
      if (new Decimal(cantidad).mul(precio).toFixed(2) === subtotal)
        detalles.push({
          producto: m[3],
          cantidad,
          precio_unitario: precio,
          subtotal,
        });
    }
  }
  const extraerCampo = (patron) => {
    const valores = lineas
      .filter((l) => patron.test(l))
      .map((l) => importeLocal((l.match(/\d[\d.,]*/g) || []).at(-1)))
      .filter(Boolean);
    return valores.length === 1 ? valores[0] : null;
  };
  const descuento = extraerCampo(/\bDESCUENTO\b/i),
    impuesto = extraerCampo(/\bTOTAL\s+IVA\b/i);
  const categorias = [
    ["salud", /farmacia|medicamento/i],
    ["transporte", /estaci[oó]n|combustible|nafta|diesel|petro/i],
    [
      "alimentacion",
      /supermercado|superseis|stock|biggie|alimento|restaurante/i,
    ],
  ];
  return {
    comercio,
    ruc,
    fecha,
    hora,
    numero_ticket,
    importe: unicos.length === 1 ? unicos[0] : null,
    moneda: /USD|US\$/i.test(texto)
      ? "USD"
      : /BRL|R\$/i.test(texto)
        ? "BRL"
        : "PYG",
    categoria_sugerida:
      categorias.find(([, r]) => r.test(texto))?.[0] || "otros",
    detalles,
    descuento,
    impuesto,
    advertencias: [
      "Revise todos los campos antes de guardar.",
      "Se extraen únicamente productos con cantidad, precio y subtotal explícitos y consistentes; revise los faltantes.",
      ...(unicos.length !== 1 ? ["No se pudo determinar un total único."] : []),
    ],
  };
};
