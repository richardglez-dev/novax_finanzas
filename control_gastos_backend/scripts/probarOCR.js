// Fixture artificial para medir motor real; no es dato de la aplicación ni ticket real de usuario.
const sharp = require("sharp");
const { crearProveedor } = require("../servicios/ocr/proveedorOCR");
const { extraerTicket } = require("../servicios/ocr/extraerTicket");
(async () => {
  const svg =
    '<svg width="1300" height="450"><rect width="100%" height="100%" fill="white"/><g font-family="Arial" font-size="52" fill="black"><text x="50" y="90">SUPERMERCADO PRUEBA</text><text x="50" y="180">26/10/2026</text><text x="50" y="280">TOTAL 125.000</text></g></svg>';
  const imagen = await sharp(Buffer.from(svg)).png().toBuffer();
  const r = await crearProveedor().reconocer(imagen);
  const d = extraerTicket(r.texto);
  console.log(
    JSON.stringify(
      {
        texto: r.texto,
        importe: d.importe,
        fecha: d.fecha,
        confianza: r.confianza,
      },
      null,
      2,
    ),
  );
  if (d.importe !== "125000.00")
    throw new Error("El OCR no recuperó el total esperado.");
})().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
