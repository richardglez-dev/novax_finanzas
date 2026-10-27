export interface Usuario {
  id: string;
  nombre: string;
  correo: string;
  session_token: string;
}
export interface Categoria {
  id: number;
  nombre: string;
  slug: string;
}
export interface Producto {
  producto: string;
  cantidad: string;
  precio_unitario: string;
  subtotal: string;
}
export interface Gasto {
  texto_ocr?: string | null;
  id?: string;
  importe: string;
  moneda: string;
  fecha: string;
  comercio: string;
  descripcion: string;
  categoria_id: number;
  ruc?: string | null;
  hora?: string | null;
  numero_ticket?: string | null;
  descuento?: string;
  impuesto?: string;
  detalles: Producto[];
  ocr_id?: string;
  revisado?: boolean;
  permitir_duplicado?: boolean;
  imagenes?: { id: string; mime: string }[];
}
export interface Ingreso {
  id?: string;
  importe: string;
  moneda: string;
  fecha: string;
  descripcion: string;
}
export interface Presupuesto {
  id: string;
  categoria: string;
  categoria_id: number;
  importe: string;
  consumido: string;
  disponible: string;
}
export interface Serie {
  periodo: string;
  total: string;
}
export interface Resumen {
  mes: string;
  moneda: string;
  ingresos: string;
  gastos: string;
  saldo: string;
  categorias: { nombre: string; total: string }[];
  diarios: Serie[];
  semanales: Serie[];
  presupuestos: Presupuesto[];
}
export interface ResultadoOCR {
  id: string;
  estado: string;
  texto?: string;
  error?: string;
  resultado: null | {
    comercio: string | null;
    ruc: string | null;
    fecha: string | null;
    hora: string | null;
    numero_ticket: string | null;
    importe: string | null;
    moneda: string;
    categoria_sugerida: string;
    descuento: string | null;
    impuesto: string | null;
    advertencias: string[];
    detalles: Producto[];
  };
}
export interface Imagen {
  uri: string;
  mimeType?: string | null;
  fileName?: string | null;
  fileSize?: number;
}
export interface Filtros {
  desde?: string;
  hasta?: string;
  categoria_id?: string;
  comercio?: string;
  minimo?: string;
  maximo?: string;
  moneda?: string;
  pagina?: string;
}
