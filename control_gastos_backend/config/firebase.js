const admin = require("firebase-admin");
function obtenerCredencial() {
  const json = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!json?.trim()) return admin.credential.applicationDefault();
  try {
    const cuenta = JSON.parse(json);
    if (cuenta?.type !== "service_account" ||
        typeof cuenta.project_id !== "string" || !cuenta.project_id.trim() ||
        typeof cuenta.client_email !== "string" || !cuenta.client_email.trim() ||
        typeof cuenta.private_key !== "string" || !cuenta.private_key.trim()) {
      throw new Error("Cuenta de servicio incompleta.");
    }
    cuenta.private_key = cuenta.private_key.replace(/\\n/g, "\n");
    return admin.credential.cert(cuenta);
  } catch {
    // JSON.parse puede incluir fragmentos del secreto en su mensaje: no exponerlo.
    throw Object.assign(new Error(
      "FIREBASE_SERVICE_ACCOUNT_JSON no contiene una cuenta de servicio válida. Revise el JSON configurado en el backend.",
    ), { status: 503 });
  }
}
module.exports = () => {
  if (!process.env.FIREBASE_STORAGE_BUCKET)
    throw Object.assign(
      new Error("Configure Firebase Storage para adjuntar tickets."),
      { status: 503 },
    );
  const app =
    admin.apps[0] ||
    admin.initializeApp({
      credential: obtenerCredencial(),
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
    });
  return admin.storage(app).bucket();
};
