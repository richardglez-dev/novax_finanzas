import React, { useState } from "react";
import {
  Pagina,
  Campo,
  Boton,
  Opciones,
  monedas,
} from "../../components/Controles";
import { GraficoBarras } from "../../components/GraficoBarras";
import { usarPanelViewModel } from "../panel/ViewModel";
export function PantallaEstadisticas() {
  const v = usarPanelViewModel(),
    [modo, setModo] = useState("diarios");
  const datos =
    modo === "mensuales"
      ? v.mensuales
      : v.resumen?.[modo === "diarios" ? "diarios" : "semanales"] || [];
  return (
    <Pagina titulo="Estadísticas" cargando={v.cargando} error={v.error}>
      <Campo titulo="Mes (AAAA-MM)" valor={v.mes} alCambiar={v.setMes} />
      <Opciones valores={monedas} valor={v.moneda} alCambiar={v.setMoneda} />
      <Boton titulo="Consultar" alPresionar={v.cargar} />
      <Opciones
        valores={[
          { id: "diarios", nombre: "Días" },
          { id: "semanales", nombre: "Semanas ISO" },
          { id: "mensuales", nombre: "Meses" },
        ]}
        valor={modo}
        alCambiar={setModo}
      />
      <GraficoBarras
        datos={datos.map((d) => ({
          nombre: String(d.periodo),
          total: d.total,
        }))}
        moneda={v.moneda}
      />
    </Pagina>
  );
}
