import React, { createContext, useContext, useEffect, useState } from "react";
import { Usuario } from "../../Dominio/entidades/Finanzas";
import { SesionLocal } from "../../Datos/recursos/local/SesionLocal";
import { establecerAlExpirar } from "../../Datos/recursos/remoto/api/ApiGastos";
const Contexto = createContext<{
  usuario: Usuario | null;
  cargando: boolean;
  guardar: (u: Usuario) => Promise<void>;
  salir: () => Promise<void>;
}>({
  usuario: null,
  cargando: true,
  guardar: async () => {},
  salir: async () => {},
});
export function ProveedorUsuario({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null),
    [cargando, setCargando] = useState(true);
  const salir = async () => {
    await SesionLocal.eliminar();
    setUsuario(null);
  };
  useEffect(() => {
    SesionLocal.obtener()
      .then(setUsuario)
      .catch(() => setUsuario(null))
      .finally(() => setCargando(false));
    establecerAlExpirar(() => {
      void salir();
    });
    return () => establecerAlExpirar(() => {});
  }, []);
  return (
    <Contexto.Provider
      value={{
        usuario,
        cargando,
        salir,
        guardar: async (u) => {
          await SesionLocal.guardar(u);
          setUsuario(u);
        },
      }}
    >
      {children}
    </Contexto.Provider>
  );
}
export const usarUsuario = () => useContext(Contexto);
