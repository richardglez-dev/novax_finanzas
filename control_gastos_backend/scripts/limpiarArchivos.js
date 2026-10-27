require("dotenv").config();
const db = require("../config/config")();
const m = require("../modelos/finanzas").crearModelo(db),
  t = require("../servicios/ticketsServicio").crearServicio(m);
(async () => {
  try {
    const usuarios = await m.consultar(
      "SELECT DISTINCT usuario_id FROM procesamientos_ocr WHERE estado<>'consumido' AND created_at < NOW()-INTERVAL 1 DAY",
    );
    for (const { usuario_id } of usuarios)
      await m.transaccion(usuario_id, async (c) => {
        const [borradores] = await c.execute(
          "SELECT id,storage_path FROM procesamientos_ocr WHERE usuario_id=? AND estado<>'consumido' AND created_at < NOW()-INTERVAL 1 DAY FOR UPDATE",
          [usuario_id],
        );
        for (const b of borradores) {
          if (b.storage_path)
            await c.execute(
              "INSERT IGNORE INTO archivos_pendientes(storage_path) VALUES(?)",
              [b.storage_path],
            );
          await c.execute(
            "DELETE FROM procesamientos_ocr WHERE id=? AND usuario_id=?",
            [b.id, usuario_id],
          );
        }
      });
    await t.limpiar();
    console.log("Limpieza completada.");
  } finally {
    await db.end();
  }
})().catch(() => {
  console.error(
    "No se pudo completar la limpieza. Se reintentará en la próxima ejecución.",
  );
  process.exitCode = 1;
});
