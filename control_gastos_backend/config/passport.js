const { Passport } = require("passport");
const { Strategy, ExtractJwt } = require("passport-jwt");
module.exports = (db, secreto) => {
  const passport = new Passport();
  passport.use(
    new Strategy(
      {
        jwtFromRequest: ExtractJwt.fromAuthHeaderWithScheme("JWT"),
        secretOrKey: secreto,
        algorithms: ["HS256"],
        issuer: "control-gastos",
        audience: "control-gastos-app",
      },
      async (payload, done) => {
        try {
          const [rows] = await db.execute(
            "SELECT id,nombre,correo FROM usuarios WHERE id=?",
            [payload.id],
          );
          done(null, rows[0] || false);
        } catch (e) {
          done(e);
        }
      },
    ),
  );
  return passport;
};
