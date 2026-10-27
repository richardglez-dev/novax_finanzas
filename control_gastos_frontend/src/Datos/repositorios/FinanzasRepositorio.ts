import { FinanzasRepositorio } from "../../Dominio/repositorios/FinanzasRepositorio";
import {
  Categoria,
  Gasto,
  Ingreso,
  Resumen,
  ResultadoOCR,
  Imagen,
  Filtros,
  Serie,
} from "../../Dominio/entidades/Finanzas";
import { ApiGastos as api, datos } from "../recursos/remoto/api/ApiGastos";
export class FinanzasRepositorioImp implements FinanzasRepositorio {
  categorias() {
    return datos<Categoria[]>(api.get("/categorias"));
  }
  gastos(f: Filtros = {}) {
    return datos<Gasto[]>(api.get("/gastos", { params: f }));
  }
  detalle(id: string) {
    return datos<Gasto>(api.get("/gastos/" + id));
  }
  guardar(g: Gasto, clave: string) {
    return datos<{ id: string }>(
      g.id
        ? api.put("/gastos/" + g.id, g)
        : api.post("/gastos", g, { headers: { "Idempotency-Key": clave } }),
    );
  }
  async eliminar(id: string) {
    await api.delete("/gastos/" + id);
  }
  ingresos() {
    return datos<Ingreso[]>(api.get("/ingresos"));
  }
  async guardarIngreso(i: Ingreso, clave: string) {
    if (i.id) await api.put("/ingresos/" + i.id, i);
    else
      await api.post("/ingresos", i, { headers: { "Idempotency-Key": clave } });
  }
  resumen(mes: string, moneda: string) {
    return datos<Resumen>(
      api.get("/estadisticas", { params: { mes, moneda } }),
    );
  }
  mensuales(mes: string, moneda: string) {
    return datos<Serie[]>(
      api.get("/estadisticas/mensuales", { params: { mes, moneda } }),
    );
  }
  async presupuesto(
    categoria_id: number,
    mes: string,
    importe: string,
    moneda: string,
  ) {
    await api.put("/presupuestos", { categoria_id, mes, importe, moneda });
  }
  escanear(imagen: Imagen, clave: string) {
    const form = new FormData();
    form.append("image", {
      uri: imagen.uri,
      name: imagen.fileName || "ticket.jpg",
      type: imagen.mimeType || "image/jpeg",
    } as unknown as Blob);
    return datos<ResultadoOCR>(
      api.post("/ocr", form, {
        headers: {
          "Idempotency-Key": clave,
          "Content-Type": "multipart/form-data",
        },
      }),
    );
  }
  async imagen(gasto: string, id: string) {
    return (
      await datos<{ url: string }>(
        api.get("/gastos/" + gasto + "/imagenes/" + id),
      )
    ).url;
  }
}
