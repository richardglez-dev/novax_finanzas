import Decimal from "decimal.js";
export function convertirImporte(s: string) {
  const v = s.trim();
  if (
    !/^\d+(?:,\d{1,2})?$/.test(v) &&
    !/^\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?$/.test(v)
  )
    throw new Error("Use importes como 125.000 o 125.000,50.");
  const n = new Decimal(v.replace(/\./g, "").replace(",", "."));
  if (n.lte(0)) throw new Error("El importe debe ser mayor a cero.");
  return n.toFixed(2);
}
export function mostrarImporte(s: string, moneda = "PYG") {
  const [entero, decimal] = new Decimal(s || 0).toFixed(2).split(".");
  return (
    (moneda === "PYG" ? "₲ " : moneda + " ") +
    entero.replace(/\B(?=(\d{3})+(?!\d))/g, ".") +
    (moneda === "PYG" && decimal === "00" ? "" : "," + decimal)
  );
}
export const editarImporte = (s: string) =>
  new Decimal(s).toFixed(2).replace(".", ",");
export function fechaHoy() {
  const d = new Date();
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
}
