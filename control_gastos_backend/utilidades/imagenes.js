const sharp = require("sharp");
const { fallo } = require("./errores");
exports.validar = async (file) => {
  if (!file || !file.buffer?.length)
    throw fallo(400, "Seleccione una imagen JPEG o PNG.");
  if (file.buffer.length > 8 * 1024 * 1024)
    throw fallo(413, "La imagen supera 8 MB.");
  let meta;
  try {
    meta = await sharp(file.buffer, { limitInputPixels: 24000000 }).metadata();
  } catch {
    throw fallo(400, "La imagen no es válida o supera 24 megapíxeles.");
  }
  if (!meta.width || !meta.height || meta.width * meta.height > 24000000)
    throw fallo(400, "La imagen supera 24 megapíxeles.");
  if (
    !["jpeg", "png"].includes(meta.format) ||
    !["image/jpeg", "image/png"].includes(file.mimetype) ||
    file.mimetype !== "image/" + meta.format
  )
    throw fallo(
      400,
      "Solo se admiten imágenes JPEG y PNG con formato correcto.",
    );
  return meta.format;
};
