import React from "react";
import {
  Pagina,
  Campo,
  Boton,
  Opciones,
  monedas,
} from "../../components/Controles";
import { usarIngresosViewModel } from "./ViewModel";
import { mostrarImporte } from "../../utilidades/importes";
import { Text } from "react-native";
export function PantallaIngresos() {
  const v = usarIngresosViewModel(),
    f = v.formulario;
  return (
    <Pagina titulo="Ingresos" cargando={v.cargando} error={v.error}>
      <Campo
        titulo="Importe"
        valor={f.importe}
        alCambiar={(s) => v.setFormulario((x) => ({ ...x, importe: s }))}
        numerico
      />
      <Campo
        titulo="Fecha (AAAA-MM-DD)"
        valor={f.fecha}
        alCambiar={(s) => v.setFormulario((x) => ({ ...x, fecha: s }))}
      />
      <Campo
        titulo="Concepto"
        valor={f.descripcion}
        alCambiar={(s) => v.setFormulario((x) => ({ ...x, descripcion: s }))}
      />
      <Opciones
        valores={monedas}
        valor={f.moneda}
        alCambiar={(s) => v.setFormulario((x) => ({ ...x, moneda: s }))}
      />
      <Boton
        titulo={f.id ? "Guardar cambios" : "Registrar ingreso"}
        alPresionar={v.guardar}
        deshabilitado={v.cargando}
      />
      {!v.ingresos.length && <Text>Aún no registraste ingresos.</Text>}
      {v.ingresos.map((i) => (
        <Boton
          secundario
          key={i.id}
          titulo={
            i.fecha +
            " · " +
            i.descripcion +
            " · " +
            mostrarImporte(i.importe, i.moneda)
          }
          alPresionar={() => v.editar(i)}
        />
      ))}
    </Pagina>
  );
}
