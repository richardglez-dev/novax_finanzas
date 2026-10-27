const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");

function cargar(json, opciones = {}) {
  const archivo = path.resolve(__dirname, "../config/firebase.js");
  const cambios = {}, destino = {};
  const m = new Module(archivo, module);
  m.require = (nombre) => {
    assert.equal(nombre, "firebase-admin");
    return {
      apps: opciones.cache ? [opciones.cache] : [],
      credential: {
        applicationDefault: () => { cambios.adc = true; return "adc"; },
        cert: (cuenta) => { cambios.cuenta = cuenta; return "certificado"; },
      },
      initializeApp: (config) => { cambios.config = config; return "app"; },
      storage: () => ({ bucket: () => destino }),
    };
  };
  m._compile(fs.readFileSync(archivo, "utf8"), archivo);
  const antes = {
    FIREBASE_SERVICE_ACCOUNT_JSON: process.env.FIREBASE_SERVICE_ACCOUNT_JSON,
    FIREBASE_STORAGE_BUCKET: process.env.FIREBASE_STORAGE_BUCKET,
  };
  process.env.FIREBASE_STORAGE_BUCKET = "bucket-prueba";
  if (json === undefined) delete process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  else process.env.FIREBASE_SERVICE_ACCOUNT_JSON = json;
  try {
    if (opciones.sinBucket) delete process.env.FIREBASE_STORAGE_BUCKET;
    assert.equal(m.exports(), destino);
    return cambios;
  } finally {
    for (const [k, v] of Object.entries(antes)) {
      if (v === undefined) delete process.env[k]; else process.env[k] = v;
    }
  }
}

test("Firebase: JSON de Railway se carga sin necesitar un archivo local", () => {
  const r = cargar(JSON.stringify({ type: "service_account", project_id: "prueba", client_email: "cuenta@example.test", private_key: "PRUEBA\\nCLAVE" }));
  assert.equal(r.config.credential, "certificado");
  assert.equal(r.config.storageBucket, "bucket-prueba");
  assert.equal(r.cuenta.private_key, "PRUEBA\nCLAVE");
  assert.equal(r.adc, undefined);
});

test("Firebase: sin JSON conserva las credenciales locales predeterminadas", () => {
  assert.equal(cargar().config.credential, "adc");
  assert.equal(cargar("  ").config.credential, "adc");
});

test("Firebase: errores de JSON no filtran fragmentos privados", () => {
  for (const json of ["{secreto-que-no-debe-salir}", "{}", "null", JSON.stringify({ type: "service_account" })]) {
    assert.throws(() => cargar(json), (e) => e.status === 503 && !e.message.includes("secreto-que-no-debe-salir") && /FIREBASE_SERVICE_ACCOUNT_JSON/.test(e.message));
  }
  assert.throws(() => cargar(undefined, { sinBucket: true }), /Configure Firebase Storage/);
});

test("Firebase: reutiliza la aplicación inicializada", () => {
  const r = cargar("no-releer", { cache: {} });
  assert.deepEqual(r, {});
});
