import { useState, useRef } from "react";
import { usarPanelViewModel } from "../panel/ViewModel";
import { usarFinanzas } from "../../context/ContextoFinanzas";
import { operaciones } from "../../../Dominio/casosUsos/finanzas/OperacionesFinanzas";
import { convertirImporte } from "../../utilidades/importes";
export function usarPresupuestosViewModel() {
  const panel = usarPanelViewModel(),
    { categorias, actualizar } = usarFinanzas(),
    [categoria, setCategoria] = useState("8"),
    [importe, setImporte] = useState(""),
    [error, setError] = useState(""),
    [guardando, setGuardando] = useState(false),
    ocupado = useRef(false);
  async function guardar() {
    if (ocupado.current) return;
    ocupado.current = true;
    setGuardando(true);
    setError("");
    try {
      await operaciones.presupuesto(
        Number(categoria),
        panel.mes,
        convertirImporte(importe),
        panel.moneda,
      );
      setImporte("");
      actualizar();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      ocupado.current = false;
      setGuardando(false);
    }
  }
  return {
    ...panel,
    categorias,
    categoria,
    setCategoria,
    importe,
    setImporte,
    guardar,
    guardando,
    error: error || panel.error,
  };
}
