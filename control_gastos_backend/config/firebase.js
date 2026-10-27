const admin = require("firebase-admin");
module.exports = () => {
  if (!process.env.FIREBASE_STORAGE_BUCKET)
    throw Object.assign(
      new Error("Configure Firebase Storage para adjuntar tickets."),
      { status: 503 },
    );
  const app =
    admin.apps[0] ||
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
    });
  return admin.storage(app).bucket();
};
