import React from "react";
import { View, Text } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RutasPrincipales } from "../../navegacion/tipos";
import {
  Pagina,
  Boton,
  Campo,
  Opciones,
  monedas,
} from "../../components/Controles";
import { GraficoBarras } from "../../components/GraficoBarras";
import { usarPanelViewModel } from "./ViewModel";
import { mostrarImporte } from "../../utilidades/importes";
import { usarUsuario } from "../../context/ContextoUsuario";
import { estilos as e } from "../../theme/Tema";
export function PantallaPanel() {
  const v = usarPanelViewModel(),
    n = useNavigation<NativeStackNavigationProp<RutasPrincipales>>(),
    u = usarUsuario();
  return (
    <Pagina
      titulo={"Hola, " + u.usuario?.nombre}
      cargando={v.cargando}
      error={v.error}
    >
      <Campo titulo="Mes (AAAA-MM)" valor={v.mes} alCambiar={v.setMes} />
      <Opciones valores={monedas} valor={v.moneda} alCambiar={v.setMoneda} />
      <Boton secundario titulo="Actualizar período" alPresionar={v.cargar} />
      {v.resumen && (
        <>
          <View style={e.tarjeta}>
            <Text style={e.etiqueta}>Saldo del mes</Text>
            <Text style={e.importe}>
              {mostrarImporte(v.resumen.saldo, v.moneda)}
            </Text>
            <Text style={e.texto}>
              Ingresos: {mostrarImporte(v.resumen.ingresos, v.moneda)}
            </Text>
            <Text style={e.texto}>
              Gastos: {mostrarImporte(v.resumen.gastos, v.moneda)}
            </Text>
          </View>
          <Boton
            titulo="Escanear ticket"
            alPresionar={() => n.navigate("Escanear")}
          />
          <Boton
            secundario
            titulo="Registrar gasto manual"
            alPresionar={() => n.navigate("Registrar")}
          />
          <Text style={e.subtitulo}>Distribución por categoría</Text>
          <GraficoBarras datos={v.resumen.categorias} moneda={v.moneda} />
          <Text style={e.subtitulo}>Presupuestos disponibles</Text>
          {v.resumen.presupuestos.length === 0 && (
            <Text>No hay presupuestos definidos.</Text>
          )}
          {v.resumen.presupuestos.map((p) => (
            <Text key={p.id} style={e.texto}>
              {p.categoria}: {mostrarImporte(p.disponible, v.moneda)}
            </Text>
          ))}
        </>
      )}
      <Text style={e.subtitulo}>Gastos recientes</Text>
      {!v.gastos.length && (
        <Text style={e.etiqueta}>Todavía no hay gastos en este período.</Text>
      )}
      {v.gastos.slice(0, 5).map((g) => (
        <Boton
          secundario
          key={g.id}
          titulo={g.comercio + " · " + mostrarImporte(g.importe, g.moneda)}
          alPresionar={() => n.navigate("Detalle", { id: g.id! })}
        />
      ))}
      <Boton
        secundario
        titulo="Cerrar sesión"
        alPresionar={() => {
          void u.salir();
        }}
      />
    </Pagina>
  );
}
