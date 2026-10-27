const bcrypt = require("bcryptjs"),
  jwt = require("jsonwebtoken");
const { randomUUID } = require("node:crypto");
const { esquemas } = require("../utilidades/validaciones");
const { fallo } = require("../utilidades/errores");
exports.crearControlador = (modelo, secreto) => {
  const sesion = (u) => ({
    id: u.id,
    nombre: u.nombre,
    correo: u.correo,
    session_token:
      "JWT " +
      jwt.sign({ id: u.id }, secreto, {
        algorithm: "HS256",
        expiresIn: "7d",
        issuer: "control-gastos",
        audience: "control-gastos-app",
      }),
  });
  return {
    async registro(req, res) {
      const d = esquemas.registro.parse(req.body),
        id = randomUUID();
      const hash = await bcrypt.hash(d.contrasenha, 12);
      await modelo.consultar(
        "INSERT INTO usuarios(id,nombre,correo,contrasenha) VALUES(?,?,?,?)",
        [id, d.nombre, d.correo, hash],
      );
      res.status(201).json({
        success: true,
        message: "Cuenta creada.",
        data: sesion({ id, ...d }),
      });
    },
    async login(req, res) {
      const d = esquemas.login.parse(req.body);
      const r = await modelo.consultar(
        "SELECT * FROM usuarios WHERE correo=?",
        [d.correo],
      );
      if (!r[0] || !(await bcrypt.compare(d.contrasenha, r[0].contrasenha)))
        throw fallo(401, "Correo o contraseña incorrectos.");
      res.json({
        success: true,
        message: "Sesión iniciada.",
        data: sesion(r[0]),
      });
    },
  };
};
