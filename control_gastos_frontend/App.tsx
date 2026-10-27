import React from "react";
import { StatusBar } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import {
  ProveedorUsuario,
  usarUsuario,
} from "./src/Presentacion/context/ContextoUsuario";
import { NavegacionPrincipal } from "./src/Presentacion/navegacion/NavegacionPrincipal";

function ContenidoAplicacion() {
  const { usuario } = usarUsuario();
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: usuario ? "#F3F6F9" : "#020918" }}
      edges={["top", "left", "right"]}
    >
      <StatusBar barStyle={usuario ? "dark-content" : "light-content"} />
      <NavigationContainer>
        <NavegacionPrincipal />
      </NavigationContainer>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ProveedorUsuario>
        <ContenidoAplicacion />
      </ProveedorUsuario>
    </SafeAreaProvider>
  );
}
