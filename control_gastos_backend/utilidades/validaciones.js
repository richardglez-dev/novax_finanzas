const { z } = require("zod");
const { monetario } = require("./importes");
const fecha = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((s) => {
    const d = new Date(s + "T12:00:00Z");
    return !isNaN(+d) && d.toISOString().slice(0, 10) === s;
  }, "Fecha inexistente");
const importe = z.string().transform(monetario);
const detalle = z.object({
  producto: z.string().trim().min(1).max(200),
  cantidad: z
    .string()
    .regex(/^\d{1,7}(?:\.\d{1,3})?$/)
    .refine((s) => Number(s) > 0),
  precio_unitario: importe,
  subtotal: importe,
});
const gasto = z.object({
  importe,
  fecha,
  moneda: z.enum(["PYG", "USD", "BRL", "ARS"]).default("PYG"),
  comercio: z.string().trim().max(160).default(""),
  descripcion: z.string().max(1000).default(""),
  categoria_id: z.coerce.number().int().positive(),
  ruc: z.string().max(30).nullable().optional(),
  hora: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/)
    .nullable()
    .optional(),
  numero_ticket: z.string().max(80).nullable().optional(),
  descuento: z
    .string()
    .regex(/^\d{1,13}(?:\.\d{1,2})?$/)
    .default("0.00"),
  impuesto: z
    .string()
    .regex(/^\d{1,13}(?:\.\d{1,2})?$/)
    .default("0.00"),
  detalles: z.array(detalle).max(200).default([]),
  ocr_id: z.string().uuid().optional(),
  revisado: z.boolean().optional(),
  permitir_duplicado: z.boolean().default(false),
});
exports.esquemas = {
  gasto,
  ingreso: z.object({
    importe,
    fecha,
    moneda: z.enum(["PYG", "USD", "BRL", "ARS"]).default("PYG"),
    descripcion: z.string().trim().min(1).max(200),
  }),
  presupuesto: z.object({
    mes: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
    categoria_id: z.coerce.number().int().positive(),
    importe,
    moneda: z.enum(["PYG", "USD", "BRL", "ARS"]).default("PYG"),
  }),
  registro: z.object({
    nombre: z.string().trim().min(2).max(100),
    correo: z
      .string()
      .email()
      .max(190)
      .transform((s) => s.toLowerCase()),
    contrasenha: z
      .string()
      .min(10)
      .max(72)
      .refine(
        (s) => Buffer.byteLength(s, "utf8") <= 72,
        "La contraseña supera 72 bytes UTF-8",
      ),
  }),
  login: z.object({
    correo: z
      .string()
      .email()
      .transform((s) => s.toLowerCase()),
    contrasenha: z.string().min(1).max(72),
  }),
};
exports.fecha = fecha;
exports.id = (s) => z.string().uuid().parse(s);
exports.clave = (s) => z.string().uuid().parse(s);
