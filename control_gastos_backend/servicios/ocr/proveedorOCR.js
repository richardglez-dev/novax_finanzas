// Contrato: reconocer(Buffer) => Promise<{texto:string,confianza:number}>.
const { fallo } = require("../../utilidades/errores");
let ocupado = false;
exports.crearProveedor = () => {
  if ((process.env.OCR_PROVIDER || "tesseract") !== "tesseract")
    throw fallo(503, "Proveedor OCR no configurado.");
  return {
    nombre: "tesseract",
    async reconocer(buffer) {
      if (ocupado)
        throw fallo(
          429,
          "El OCR está ocupado. Intente nuevamente en unos segundos.",
        );
      ocupado = true;
      let worker,
        timer,
        cancelado = false;
      try {
        const { createWorker } = require("tesseract.js");
        const tarea = (async () => {
          worker = await createWorker(process.env.OCR_LANG || "spa+eng");
          if (cancelado) {
            await worker.terminate();
            throw fallo(504, "OCR cancelado.");
          }
          // Mantener descripción e importe en la misma fila del comprobante.
          await worker.setParameters({
            tessedit_pageseg_mode: "6",
            preserve_interword_spaces: "1",
          });
          // Normalizar orientación y decodificación para el OCR. La foto que
          // se conserva en Storage sigue siendo el archivo original.
          const imagen = await require("sharp")(buffer).rotate().toBuffer();
          const { data } = await worker.recognize(imagen);
          return { texto: data.text, confianza: data.confidence };
        })();
        return await Promise.race([
          tarea,
          new Promise((_, reject) => {
            timer = setTimeout(
              () =>
                reject(
                  fallo(
                    504,
                    "El OCR superó el tiempo disponible. Puede registrar manualmente.",
                  ),
                ),
              90000,
            );
          }),
        ]);
      } finally {
        cancelado = true;
        clearTimeout(timer);
        if (worker) await worker.terminate();
        ocupado = false;
      }
    },
  };
};
