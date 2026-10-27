const express = require("express"),
  helmet = require("helmet"),
  cors = require("cors"),
  multer = require("multer");
const { rateLimit } = require("express-rate-limit");
const { asyncRuta, errores } = require("./utilidades/errores");
exports.crearApp = ({ db, secreto, almacen, proveedor } = {}) => {
  if (!secreto || secreto.length < 32 || secreto.includes("REEMPLAZAR"))
    throw new Error("Configure JWT_SECRET con al menos 32 caracteres.");
  const app = express(),
  m = require("./modelos/finanzas").crearModelo(db),
  t = require("./servicios/ticketsServicio").crearServicio(
    m,
    almacen,
    proveedor,
  );

// Configuración para el proxy inverso de Railway
app.set("trust proxy", 1);

const passport = require("./config/passport")(db, secreto);
  app.disable("x-powered-by");
  app.use(helmet());
  app.use(
    cors({
      origin: (process.env.CORS_ORIGIN || "http://localhost:8081").split(","),
    }),
  );
  app.use(express.json({ limit: "128kb" }));
  app.use(passport.initialize());
  app.get("/health", (req, res) => res.json({ status: "ok" }));
  app.get(
    "/ready",
    asyncRuta(async (req, res) => {
      await db.execute("SELECT 1");
      res.json({ status: "ok", mysql: true });
    }),
  );
  const u = require("./controladores/usuarioControlador").crearControlador(
    m,
    secreto,
  );
  const limite = rateLimit({
    windowMs: 15 * 60000,
    limit: 20,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {
      success: false,
      message: "Demasiados intentos. Espere unos minutos.",
    },
  });
  app.post("/api/usuarios/registro", limite, asyncRuta(u.registro));
  app.post("/api/usuarios/login", limite, asyncRuta(u.login));
  const auth = (req, res, next) =>
    passport.authenticate("jwt", { session: false }, (err, user) => {
      if (err) return next(err);
      if (!user)
        return res
          .status(401)
          .json({ success: false, message: "Inicie sesión nuevamente." });
      req.user = user;
      next();
    })(req, res, next);
  app.use(
    "/api/ocr",
    rateLimit({
      windowMs: 60000,
      limit: 6,
      message: {
        success: false,
        message: "Espere antes de procesar otro ticket.",
      },
    }),
  );
  require("./rutas/finanzasRutas")(
    app,
    require("./controladores/finanzasControlador").crearControlador(m, t),
    auth,
    multer({
      storage: multer.memoryStorage(),
      limits: { fileSize: 8 * 1024 * 1024, files: 1, fields: 2 },
    }),
  );
  app.use((req, res) =>
    res.status(404).json({ success: false, message: "Ruta no encontrada." }),
  );
  app.use(errores);
  return app;
};
