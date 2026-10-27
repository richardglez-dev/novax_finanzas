const { test } = require("node:test"),
  assert = require("node:assert/strict"),
  request = require("supertest"),
  bcrypt = require("bcryptjs");
const { crearApp } = require("../app");
test("registro y login: hash real, JWT y respuesta sin contraseña", async () => {
  let guardado;
  const db = {
    async execute(sql, args) {
      if (sql.startsWith("INSERT INTO usuarios")) {
        guardado = {
          id: args[0],
          nombre: args[1],
          correo: args[2],
          contrasenha: args[3],
        };
        return [{ affectedRows: 1 }];
      }
      if (sql.startsWith("SELECT * FROM usuarios"))
        return [[guardado].filter(Boolean)];
      return [[]];
    },
  };
  const app = crearApp({
    db,
    secreto: "secreto-exclusivo-pruebas-32-caracteres",
  });
  const r = await request(app)
    .post("/api/usuarios/registro")
    .send({
      nombre: "Ana",
      correo: "ana@example.test",
      contrasenha: "UnaClaveParaPruebas123",
    });
  assert.equal(r.status, 201);
  assert.ok(r.body.data.session_token.startsWith("JWT "));
  assert.equal(r.body.data.contrasenha, undefined);
  assert.notEqual(guardado.contrasenha, "UnaClaveParaPruebas123");
  assert.ok(
    await bcrypt.compare("UnaClaveParaPruebas123", guardado.contrasenha),
  );
  const login = await request(app)
    .post("/api/usuarios/login")
    .send({
      correo: "ana@example.test",
      contrasenha: "UnaClaveParaPruebas123",
    });
  assert.equal(login.status, 200);
  const fallo = await request(app)
    .post("/api/usuarios/login")
    .send({ correo: "ana@example.test", contrasenha: "incorrecta" });
  assert.equal(fallo.status, 401);
});
