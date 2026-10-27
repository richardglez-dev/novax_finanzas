import { useEffect, useState } from "react";
import { Gasto, Filtros } from "../../../Dominio/entidades/Finanzas";
import { operaciones } from "../../../Dominio/casosUsos/finanzas/OperacionesFinanzas";
import { usarFinanzas } from "../../context/ContextoFinanzas";
import { convertirImporte } from "../../utilidades/importes";
export function usarHistorialViewModel() {
  const { revision, categorias } = usarFinanzas(),
    [gastos, setGastos] = useState<Gasto[]>([]),
    [filtros, setFiltros] = useState<Filtros>({}),
    [error, setError] = useState(""),
    [cargando, setCargando] = useState(false),
    [pagina, setPagina] = useState(0);
  async function cargar(mas = false) {
    setCargando(true);
    setError("");
    try {
      const p = mas ? pagina + 1 : 0;
      const r = await operaciones.gastos({
        ...Object.fromEntries(Object.entries(filtros).filter(([, v]) => v)),
        minimo: filtros.minimo ? convertirImporte(filtros.minimo) : undefined,
        maximo: filtros.maximo ? convertirImporte(filtros.maximo) : undefined,
        pagina: String(p),
      });
      setGastos((g) => (mas ? [...g, ...r] : r));
      setPagina(p);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setCargando(false);
    }
  }
  useEffect(() => {
    void cargar();
  }, [revision]);
  return { gastos, filtros, setFiltros, categorias, error, cargando, cargar };
}
