const Decimal = require("decimal.js");
const { importeLocal } = require("../../utilidades/importes");

function dinero(s) {
  if (/^\d{1,3}(?:,\d{3})+$/.test(s)) s = s.replace(/,/g, ".");
  return importeLocal(s);
}

function montoDeLinea(linea) {
  // No usar el último token: el OCR puede confundir el símbolo ₲ con un 6.
  const m = linea.match(/(?:^|[\s$₲€])(\d[\d.,]*)(?=\s|$|[₲€$])/);
  return m ? dinero(m[1]) : null;
}
const esTotal = (s) => /^TOTAL(?=\b|\d)/i.test(s) && !/SUB\s*TOTAL|IVA|IMPUESTO|DESCUENTO/i.test(s);
const noProducto = /^(?:total|sub\s*total|iva|impuesto|descuento|efectivo|vuelto|cambio|cr[eé]dito|d[eé]bito|tarjeta|pago|ruc|nif|factura|ticket|fecha|hora|orden|cliente|servido|tel[eé]fono|tel\.?|caja|cajero|timbrado|cantidad|cant\.?|descripci[oó]n|c[oó]digo)\b/i;

function extraerDetalles(lineas, importe) {
  const cantidad = "(\\d{1,7}(?:[.,]\\d{1,3})?)", precio = "(\\d[\\d.,]*)";
  const formatos = [
    { r: new RegExp(`^${cantidad}\\s*[xX]\\s*${precio}\\s+(.+?)\\s+${precio}$`), i: [3, 1, 2, 4] },
    { r: new RegExp(`^(.+?)\\s+${cantidad}\\s+(?:[xX]\\s*)?${precio}\\s+${precio}$`), i: [1, 2, 3, 4] },
    { r: new RegExp(`^${cantidad}\\s+(.+?)\\s+${precio}\\s+${precio}$`), i: [2, 1, 3, 4] },
    { r: new RegExp(`^${cantidad}\\s*[xX]\\s*${precio}\\s+(.+?)$`), i: [3, 1, 2, 0] },
    { r: new RegExp(`^(.+?)\\s+${cantidad}\\s*[xX]\\s*${precio}$`), i: [1, 2, 3, 0] },
  ];
  const detalles = [], simples = [];
  const orden = new Map();
  const limite = lineas.findIndex(esTotal);
  const filas = limite < 0 ? lineas : lineas.slice(0, limite);
  for (let n = 0; n < filas.length; n++) {
    let linea = filas[n];
    if (noProducto.test(linea) || /^(?:RUC|NIF)/i.test(linea)) continue;
    // Descripción arriba; cantidad x precio [subtotal] en la siguiente línea.
    if (/^[\p{L}][\p{L}\d\s().%/-]+$/u.test(linea) &&
        /^\d+(?:[.,]\d{1,3})?\s*[xX]\s*\d[\d.,]*(?:\s+\d[\d.,]*)?$/.test(filas[n + 1] || "")) {
      linea += " " + filas[++n];
    }
    let encontrado = false;
    for (const { r, i: [nombre, cant, unitario, total] } of formatos) {
      const m = linea.match(r);
      if (!m || !/\p{L}/u.test(m[nombre])) continue;
      const unidades = m[cant].replace(",", "."), precio_unitario = dinero(m[unitario]);
      if (precio_unitario === null || new Decimal(unidades).lte(0)) continue;
      const calculado = new Decimal(unidades).mul(precio_unitario).toFixed(2);
      const subtotal = total ? dinero(m[total]) : calculado;
      encontrado = true;
      if (calculado === subtotal) {
        detalles.push({ producto: m[nombre], cantidad: unidades, precio_unitario, subtotal });
        orden.set(detalles.at(-1), n);
      }
      break;
    }
    if (encontrado) continue;
    const simple = linea.match(/^(.+?)\s+(\d[\d.,]*)$/);
    if (!simple || !/\p{L}/u.test(simple[1]) || /\s\d+(?:[.,]\d+)?(?:\s*[xX])?\s+\d[\d.,]*$/.test(simple[1])) continue;
    const subtotal = dinero(simple[2]);
    if (subtotal && new Decimal(subtotal).gt(0)) {
      simples.push({ producto: simple[1], cantidad: "1", precio_unitario: subtotal, subtotal });
      orden.set(simples.at(-1), n);
    }
  }
  // Solo se aceptan filas sin cantidad si completan exactamente el total.
  const suma = [...detalles, ...simples].reduce((s, p) => s.plus(p.subtotal), new Decimal(0));
  const usarSimples = simples.length > 0 && importe !== null && suma.eq(importe);
  return {
    detalles: usarSimples ? [...detalles, ...simples].sort((a, b) => orden.get(a) - orden.get(b)) : detalles,
    cantidadAsumida: usarSimples,
    sumaCandidata: detalles.length + simples.length ? suma.toFixed(2) : null,
  };
}

exports.extraerTicket = (texto) => {
  const lineas = texto.split(/\r?\n/).map((s) => s.trim().replace(/\s*[|¦]+\s*$/, "").trim()).filter(Boolean);
  const { sumaCandidata } = extraerDetalles(lineas, null);
  const pagos = lineas.filter((s) => /^(?:cr[eé]dito|d[eé]bito|tarjeta|pago)\b/i.test(s)).map(montoDeLinea).filter(Boolean);
  let totalCorregido = false;
  const candidatos = lineas.filter(esTotal).map((s) => {
    const campo = s.replace(/^TOTAL(?=\b|\d)\s*[:=]?/i, "").trim();
    const original = montoDeLinea(campo);
    const token = campo.match(/(?:^|[\s$₲€])(\d[\d.,]*)(?=\s|$|[₲€$])/)?.[1];
    // Solo quitar un 6 pegado al importe si existe evidencia independiente.
    // Si el importe original cuadra, conservarlo: puede terminar realmente en 6.
    if (token && /^(?:\d{4,}|\d{1,3}(?:\.\d{3})+)6$/.test(token) && original !== sumaCandidata) {
      const alternativo = dinero(token.slice(0, -1));
      if (alternativo !== null && alternativo === sumaCandidata && (!original || pagos.includes(alternativo))) {
        totalCorregido = true;
        return alternativo;
      }
      // No presentar un importe diez veces mayor si hay una ambigüedad sin resolver.
      if (alternativo !== null && alternativo === sumaCandidata) return null;
    }
    return original;
  }).filter(Boolean);
  const unicos = [...new Set(candidatos)], importe = unicos.length === 1 ? unicos[0] : null;
  const f = texto.match(/\b(\d{2})[/-](\d{2})[/-](\d{4})\b/);
  let fecha = f ? `${f[3]}-${f[2]}-${f[1]}` : null;
  if (fecha) {
    const d = new Date(fecha + "T12:00:00Z");
    if (isNaN(+d) || d.toISOString().slice(0, 10) !== fecha) fecha = null;
  }
  const ruc = texto.match(/\bRUC\s*[:.]?\s*(\d{5,9}-\d)\b/i)?.[1] || null;
  const hora = texto.match(/\b([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?\b/)?.[0] || null;
  const numero_ticket = texto.match(/(?:FACTURA|TICKET)\s*(?:N[ºo°.]*)?\s*:?\s*(\d{3}-\d{3}-\d{5,9})/i)?.[1] || null;
  const limite = lineas.findIndex(esTotal);
  const encabezado = limite < 0 ? lineas : lineas.slice(0, limite);
  const nombres = encabezado.filter((s) => /[a-záéíóúñ]{3}/i.test(s) && !noProducto.test(s) && !/\d/.test(s));
  const comercio = nombres.find((s) => /[a-záéíóúñ]{3}\s+[a-záéíóúñ]{3}/i.test(s)) || nombres[0] || null;
  const extraerCampo = (patron) => {
    const valores = lineas.filter((s) => patron.test(s)).map((s) => montoDeLinea(s.replace(patron, ""))).filter(Boolean);
    return valores.length === 1 ? valores[0] : null;
  };
  const descuento = extraerCampo(/^DESCUENTO\b\s*[:=]?/i);
  const impuesto = extraerCampo(/^TOTAL\s+(?:IVA|DE\s+IMPUESTOS|IMPUESTOS)\b\s*[:=]?/i);
  const { detalles, cantidadAsumida } = extraerDetalles(lineas, importe);
  const categorias = [
    ["salud", /farmacia|medicamento/i],
    ["transporte", /estaci[oó]n|combustible|nafta|diesel|petro/i],
    ["alimentacion", /supermercado|superseis|stock|biggie|alimento|restaurante|catering|comedor/i],
  ];
  return {
    comercio, ruc, fecha, hora, numero_ticket, importe,
    moneda: /USD|US\$/i.test(texto) ? "USD" : /BRL|R\$/i.test(texto) ? "BRL" : "PYG",
    categoria_sugerida: categorias.find(([, r]) => r.test(texto))?.[0] || "otros",
    detalles, descuento, impuesto,
    advertencias: [
      "Revise todos los campos antes de guardar.",
      ...(totalCorregido ? ["Se corrigió el símbolo monetario leído como un 6 al final del total, contrastándolo con los importes del ticket. Revise el total."] : []),
      ...(cantidadAsumida ? ["El ticket no imprime cantidades en algunos productos: se asumió 1 unidad y el importe de la línea como precio unitario. Verifique esas cantidades."] : []),
      ...(detalles.length === 0 ? ["No se pudieron identificar productos consistentes; revise la transcripción."] : []),
      ...(importe === null ? ["No se pudo determinar un total único."] : []),
    ],
  };
};
