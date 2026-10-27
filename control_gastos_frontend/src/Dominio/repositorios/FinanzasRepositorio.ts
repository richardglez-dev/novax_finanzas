import {
  Categoria,
  Gasto,
  Ingreso,
  Resumen,
  ResultadoOCR,
  Imagen,
  Filtros,
  Serie,
} from "../entidades/Finanzas";
export interface FinanzasRepositorio {
  categorias(): Promise<Categoria[]>;
  gastos(f?: Filtros): Promise<Gasto[]>;
  detalle(id: string): Promise<Gasto>;
  guardar(g: Gasto, clave: string): Promise<{ id: string }>;
  eliminar(id: string): Promise<void>;
  ingresos(): Promise<Ingreso[]>;
  guardarIngreso(i: Ingreso, clave: string): Promise<void>;
  resumen(mes: string, moneda: string): Promise<Resumen>;
  mensuales(mes: string, moneda: string): Promise<Serie[]>;
  presupuesto(
    categoria_id: number,
    mes: string,
    importe: string,
    moneda: string,
  ): Promise<void>;
  escanear(imagen: Imagen, clave: string): Promise<ResultadoOCR>;
  imagen(gasto: string, id: string): Promise<string>;
}
