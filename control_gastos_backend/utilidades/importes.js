const Decimal = require("decimal.js");
const { fallo } = require("./errores");
function importeLocal(valor) {
  let s = String(valor ?? "")
    .trim()
    .replace(/(?:PYG|Gs\.?|₲)/gi, "")
    .trim();
  if (/^\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?$/.test(s))
    s = s.replace(/\./g, "").replace(",", ".");
  else if (/^\d+(?:,\d{1,2})?$/.test(s)) s = s.replace(",", ".");
  else return null;
  return new Decimal(s).toFixed(2);
}
function monetario(s) {
  if (
    typeof s !== "string" ||
    !/^\d{1,13}(?:\.\d{1,2})?$/.test(s) ||
    new Decimal(s).lte(0)
  )
    throw fallo(400, "Importe inválido: envíe una cadena decimal positiva.");
  return new Decimal(s).toFixed(2);
}
exports.importeLocal = importeLocal;
exports.monetario = monetario;
exports.saldo = (ingresos, gastos) =>
  new Decimal(ingresos).minus(gastos).toFixed(2);
