import { useState, useRef } from "react";
import { usarUsuario } from "../../context/ContextoUsuario";
import {
  loginCasoUso,
  registroCasoUso,
} from "../../../Dominio/casosUsos/autenticacion/Autenticar";
export function usarAccesoViewModel() {
  const [nombre, setNombre] = useState(""),
    [correo, setCorreo] = useState(""),
    [contrasenha, setContrasenha] = useState(""),
    [registro, setRegistro] = useState(false),
    [cargando, setCargando] = useState(false),
    [error, setError] = useState("");
  const ocupado = useRef(false),
    { guardar } = usarUsuario();
  async function enviar() {
    if (ocupado.current) return;
    setError("");
    if (
      !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo) ||
      !contrasenha ||
      (registro && (nombre.trim().length < 2 || contrasenha.length < 10))
    ) {
      setError(
        "Complete los datos. Para registrarse use nombre y contraseña de al menos 10 caracteres.",
      );
      return;
    }
    ocupado.current = true;
    setCargando(true);
    try {
      await guardar(
        await (registro
          ? registroCasoUso(nombre.trim(), correo.trim(), contrasenha)
          : loginCasoUso(correo.trim(), contrasenha)),
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      ocupado.current = false;
      setCargando(false);
    }
  }
  return {
    nombre,
    setNombre,
    correo,
    setCorreo,
    contrasenha,
    setContrasenha,
    registro,
    setRegistro,
    cargando,
    error,
    enviar,
  };
}
