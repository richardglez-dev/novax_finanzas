require("dotenv").config();
const db = require("./config/config")();
const app = require("./app").crearApp({ db, secreto: process.env.JWT_SECRET });
const server = app.listen(process.env.PORT || 3000, "0.0.0.0", () =>
  console.log("Control de Gastos: API iniciada."),
);
process.on("SIGTERM", () =>
  server.close(async () => {
    await db.end();
    process.exit(0);
  }),
);
