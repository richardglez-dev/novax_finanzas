import React, { createContext, useContext, useState, useEffect } from "react";
import { Categoria } from "../../Dominio/entidades/Finanzas";
import { operaciones } from "../../Dominio/casosUsos/finanzas/OperacionesFinanzas";
const Contexto = createContext<{
  categorias: Categoria[];
  revision: number;
  actualizar: () => void;
}>({ categorias: [], revision: 0, actualizar: () => {} });
export function ProveedorFinanzas({ children }: { children: React.ReactNode }) {
  const [categorias, setCategorias] = useState<Categoria[]>([]),
    [revision, setRevision] = useState(0);
  useEffect(() => {
    operaciones
      .categorias()
      .then(setCategorias)
      .catch(() => {});
  }, [revision]);
  return (
    <Contexto.Provider
      value={{
        categorias,
        revision,
        actualizar: () => setRevision((v) => v + 1),
      }}
    >
      {children}
    </Contexto.Provider>
  );
}
export const usarFinanzas = () => useContext(Contexto);
