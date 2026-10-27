import React from "react";
import { ActivityIndicator, Text } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { usarUsuario } from "../context/ContextoUsuario";
import { ProveedorFinanzas } from "../context/ContextoFinanzas";
import { PantallaAcceso } from "../views/acceso/PantallaAcceso";
import { PantallaPanel } from "../views/panel/PantallaPanel";
import { PantallaHistorial } from "../views/historial/PantallaHistorial";
import { PantallaIngresos } from "../views/ingresos/PantallaIngresos";
import { PantallaPresupuestos } from "../views/presupuestos/PantallaPresupuestos";
import { PantallaEstadisticas } from "../views/estadisticas/PantallaEstadisticas";
import { PantallaRegistrarGasto, PantallaEscanearTicket} from "../views/gastos/PantallaRegistrarGasto";
import { PantallaDetalleGasto } from "../views/detalle/PantallaDetalleGasto";
import { RutasPrincipales } from "./tipos";
const Pila = createNativeStackNavigator<RutasPrincipales>(),
  Pestanas = createBottomTabNavigator();
function PanelPestanas() {
  return (
    <Pestanas.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#087F75",
        tabBarLabelStyle: { fontSize: 10 },
        tabBarIcon: ({ color }) => <Text style={{ color }}>●</Text>,
      }}
    >
      <Pestanas.Screen name="Inicio" component={PantallaPanel} />
      <Pestanas.Screen name="Historial" component={PantallaHistorial} />
      <Pestanas.Screen name="Ingresos" component={PantallaIngresos} />
      <Pestanas.Screen name="Límites" component={PantallaPresupuestos} />
      <Pestanas.Screen name="Estadísticas" component={PantallaEstadisticas} />
    </Pestanas.Navigator>
  );
}
export function NavegacionPrincipal() {
  const { usuario, cargando } = usarUsuario();
  if (cargando) return <ActivityIndicator style={{ flex: 1 }} />;
  if (!usuario) return <PantallaAcceso />;
  return (
    <ProveedorFinanzas>
      <Pila.Navigator
        screenOptions={{
          headerTintColor: "#087F75",
          headerTitle: "Control de Gastos",
        }}
      >
        <Pila.Screen name="Panel" component={PanelPestanas} />
        <Pila.Screen name="Registrar" component={PantallaRegistrarGasto} />
        <Pila.Screen name="Escanear" component={PantallaEscanearTicket} />
        <Pila.Screen name="Detalle" component={PantallaDetalleGasto} />
      </Pila.Navigator>
    </ProveedorFinanzas>
  );
}
