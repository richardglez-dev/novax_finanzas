const bucket = require("../config/firebase");
exports.guardar = async (path, buffer, mimetype) => {
  await bucket()
    .file(path)
    .save(buffer, {
      resumable: false,
      metadata: { contentType: mimetype, cacheControl: "private, no-store" },
    });
};
exports.eliminar = async (path) =>
  bucket().file(path).delete({ ignoreNotFound: true });
exports.firmar = async (path) => {
  const [url] = await bucket()
    .file(path)
    .getSignedUrl({
      version: "v4",
      action: "read",
      expires: Date.now() + 5 * 60000,
    });
  return url;
};
exports.leer = async (path) => {
  const [buffer] = await bucket().file(path).download();
  return buffer;
};
