import { useState, useEffect } from "react";
import { Gasto } from "../../../Dominio/entidades/Finanzas";
import { operaciones } from "../../../Dominio/casosUsos/finanzas/OperacionesFinanzas";
import { usarFinanzas } from "../../context/ContextoFinanzas";
export function usarDetalleViewModel(id: string) {
  const { revision, actualizar } = usarFinanzas(),
    [gasto, setGasto] = useState<Gasto | null>(null),
    [url, setUrl] = useState(""),
    [cargando, setCargando] = useState(false),
    [error, setError] = useState("");
  async function cargar() {
    setCargando(true);
    try {
      setGasto(await operaciones.detalle(id));
      setError("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setCargando(false);
    }
  }
  useEffect(() => {
    void cargar();
  }, [id, revision]);
  async function verImagen(imagen: string) {
    try {
      setUrl(await operaciones.imagen(id, imagen));
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function eliminar() {
    await operaciones.eliminar(id);
    actualizar();
  }
  return { gasto, url, cargando, error, verImagen, eliminar, cargar };
}
