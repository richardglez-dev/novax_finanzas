const { test } = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path"),
  Module = require("node:module");
const base = path.resolve(__dirname, "..");
const ts = require(path.join(base, "node_modules/typescript"));
const archivo = path.join(base, "src/Presentacion/utilidades/importes.ts");
const salida = ts.transpileModule(fs.readFileSync(archivo, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
}).outputText;
const m = new Module(archivo, module);
m.filename = archivo;
m.paths = Module._nodeModulePaths(path.dirname(archivo));
m._compile(salida, archivo);
const { convertirImporte, mostrarImporte, editarImporte } = m.exports;
test("cliente: importe paraguayo conserva miles y centavos al editar", () => {
  assert.equal(convertirImporte("125.000"), "125000.00");
  assert.equal(convertirImporte("125.000,50"), "125000.50");
  assert.equal(convertirImporte(editarImporte("125000.50")), "125000.50");
  assert.equal(mostrarImporte("125000.00"), "₲ 125.000");
  assert.throws(() => convertirImporte("125.00"));
  assert.throws(() => convertirImporte("0"));
});
