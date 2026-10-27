import { useEffect, useState } from "react";
import { Resumen, Gasto, Serie } from "../../../Dominio/entidades/Finanzas";
import { operaciones } from "../../../Dominio/casosUsos/finanzas/OperacionesFinanzas";
import { usarFinanzas } from "../../context/ContextoFinanzas";
import { fechaHoy } from "../../utilidades/importes";
export function usarPanelViewModel() {
  const { revision } = usarFinanzas(),
    [mes, setMes] = useState(fechaHoy().slice(0, 7)),
    [moneda, setMoneda] = useState("PYG"),
    [resumen, setResumen] = useState<Resumen | null>(null),
    [gastos, setGastos] = useState<Gasto[]>([]),
    [mensuales, setMensuales] = useState<Serie[]>([]),
    [cargando, setCargando] = useState(false),
    [error, setError] = useState("");
  async function cargar() {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) {
      setError("Ingrese un mes válido con formato AAAA-MM.");
      return;
    }
    setError("");
    setCargando(true);
    try {
      const [r, g, m] = await Promise.all([
        operaciones.resumen(mes, moneda),
        operaciones.gastos({
          desde: mes + "-01",
          hasta: new Date(
            Number(mes.slice(0, 4)),
            Number(mes.slice(5, 7)),
            0,
            12,
          )
            .toISOString()
            .slice(0, 10),
          moneda,
        }),
        operaciones.mensuales(mes, moneda),
      ]);
      setResumen(r);
      setGastos(g);
      setMensuales(m);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setCargando(false);
    }
  }
  useEffect(() => {
    void cargar();
  }, [revision, moneda]);
  return {
    mes,
    setMes,
    moneda,
    setMoneda,
    resumen,
    gastos,
    mensuales,
    cargando,
    error,
    cargar,
  };
}
