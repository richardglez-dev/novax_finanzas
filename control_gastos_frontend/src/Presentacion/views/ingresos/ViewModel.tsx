import { useState, useEffect, useRef } from "react";
import * as Crypto from "expo-crypto";
import { Ingreso } from "../../../Dominio/entidades/Finanzas";
import { operaciones } from "../../../Dominio/casosUsos/finanzas/OperacionesFinanzas";
import { usarFinanzas } from "../../context/ContextoFinanzas";
import {
  convertirImporte,
  editarImporte,
  fechaHoy,
} from "../../utilidades/importes";
export function usarIngresosViewModel() {
  const { revision, actualizar } = usarFinanzas(),
    vacio = (): Ingreso => ({
      importe: "",
      fecha: fechaHoy(),
      descripcion: "",
      moneda: "PYG",
    }),
    [formulario, setFormulario] = useState<Ingreso>(vacio),
    [ingresos, setIngresos] = useState<Ingreso[]>([]),
    [error, setError] = useState(""),
    [cargando, setCargando] = useState(false);
  const clave = useRef(Crypto.randomUUID()),
    ocupado = useRef(false);
  useEffect(() => {
    operaciones
      .ingresos()
      .then(setIngresos)
      .catch((e) => setError(e.message));
  }, [revision]);
  async function guardar() {
    if (ocupado.current) return;
    ocupado.current = true;
    setCargando(true);
    setError("");
    try {
      await operaciones.guardarIngreso(
        { ...formulario, importe: convertirImporte(formulario.importe) },
        clave.current,
      );
      clave.current = Crypto.randomUUID();
      setFormulario(vacio());
      actualizar();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      ocupado.current = false;
      setCargando(false);
    }
  }
  function editar(i: Ingreso) {
    clave.current = Crypto.randomUUID();
    setFormulario({ ...i, importe: editarImporte(i.importe) });
  }
  return {
    formulario,
    setFormulario,
    ingresos,
    error,
    cargando,
    guardar,
    editar,
  };
}
