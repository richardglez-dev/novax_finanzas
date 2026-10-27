import React from "react";
import { Text, View } from "react-native";
import Decimal from "decimal.js";
import {
  Pagina,
  Campo,
  Boton,
  Opciones,
  monedas,
} from "../../components/Controles";
import { usarPresupuestosViewModel } from "./ViewModel";
import { mostrarImporte } from "../../utilidades/importes";
import { estilos as e } from "../../theme/Tema";
export function PantallaPresupuestos() {
  const v = usarPresupuestosViewModel();
  return (
    <Pagina
      titulo="Presupuestos"
      cargando={v.cargando || v.guardando}
      error={v.error}
    >
      <Campo titulo="Mes (AAAA-MM)" valor={v.mes} alCambiar={v.setMes} />
      <Opciones valores={monedas} valor={v.moneda} alCambiar={v.setMoneda} />
      <Boton secundario titulo="Consultar mes" alPresionar={v.cargar} />
      <Opciones
        valores={v.categorias.map((c) => ({
          id: String(c.id),
          nombre: c.nombre,
        }))}
        valor={v.categoria}
        alCambiar={v.setCategoria}
      />
      <Campo
        titulo="Límite mensual"
        valor={v.importe}
        alCambiar={v.setImporte}
        numerico
      />
      <Boton
        titulo="Guardar presupuesto"
        alPresionar={v.guardar}
        deshabilitado={v.guardando}
      />
      {v.resumen?.presupuestos.map((p) => (
        <View key={p.id} style={e.tarjeta}>
          <Text style={e.subtitulo}>{p.categoria}</Text>
          <Text>
            {mostrarImporte(p.consumido, v.moneda)} de{" "}
            {mostrarImporte(p.importe, v.moneda)}
          </Text>
          <Text>
            {new Decimal(p.consumido).div(p.importe).mul(100).toFixed(1)}%
            consumido
          </Text>
          <Text>Disponible: {mostrarImporte(p.disponible, v.moneda)}</Text>
        </View>
      ))}
    </Pagina>
  );
}
