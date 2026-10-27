import React from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Campo, Boton } from "../../components/Controles";
import { usarAccesoViewModel } from "./ViewModel";
import { colores } from "../../theme/Tema";

const fondoLogin = require("../../../../assets/Login/fondo_novax.png");

export function PantallaAcceso() {
  const v = usarAccesoViewModel();
  const { height } = useWindowDimensions();
  const margenes = useSafeAreaInsets();

  return (
    <View style={estilos.pantalla}>
      <Image
        source={fondoLogin}
        style={estilos.imagenFondo}
        resizeMode="contain"
        accessible={false}
      />
      <KeyboardAvoidingView
        style={estilos.contenedor}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          style={estilos.contenedor}
          contentContainerStyle={[
            estilos.contenido,
            {
              paddingTop: Math.min(height * 0.32, 280),
              paddingBottom: Math.max(margenes.bottom, 16) + 8,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          <View style={estilos.formulario}>
            <View style={estilos.encabezado}>
              <View style={estilos.acento} />
              <Text style={estilos.titulo}>
                {v.registro ? "Creá tu cuenta" : "Bienvenido"}
              </Text>
              <Text style={estilos.descripcion}>
                {v.registro
                  ? "Comenzá a organizar tus finanzas."
                  : "Ingresá para administrar tus finanzas."}
              </Text>
            </View>
            {v.registro && (
              <Campo titulo="Nombre" valor={v.nombre} alCambiar={v.setNombre} />
            )}
            <Campo titulo="Correo" valor={v.correo} alCambiar={v.setCorreo} />
            <Campo
              titulo="Contraseña"
              valor={v.contrasenha}
              alCambiar={v.setContrasenha}
              seguro
            />
            {!!v.error && (
              <Text accessibilityRole="alert" style={estilos.error}>
                {v.error}
              </Text>
            )}
            {v.cargando && (
              <View style={estilos.carga}>
                <ActivityIndicator color="#087FE8" />
                <Text style={estilos.descripcion}>Conectando...</Text>
              </View>
            )}
            <Boton
              colorFondo="#087FE8"
              titulo={v.registro ? "Registrarme" : "Ingresar"}
              alPresionar={v.enviar}
              deshabilitado={v.cargando}
            />
            <Boton
              secundario
              colorFondo="#EDF5FF"
              colorTexto="#1765AA"
              titulo={v.registro ? "Ya tengo una cuenta" : "Crear una cuenta"}
              alPresionar={() => v.setRegistro(!v.registro)}
              deshabilitado={v.cargando}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: "#020918" },
  imagenFondo: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
  },
  contenedor: { flex: 1 },
  contenido: {
    flexGrow: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  formulario: {
    width: "100%",
    maxWidth: 380,
    padding: 24,
    gap: 12,
    borderRadius: 28,
    backgroundColor: "rgba(255, 255, 255, 0.97)",
    borderWidth: 1,
    borderColor: "rgba(185, 222, 255, 0.6)",
    boxShadow: "0px 12px 32px rgba(0, 0, 0, 0.28)",
  },
  acento: { width: 40, height: 4, borderRadius: 2, backgroundColor: "#087FE8", marginBottom: 6 },
  encabezado: { gap: 6, marginBottom: 6, alignItems: "center" },
  titulo: { fontSize: 24, fontWeight: "700", color: "#112940", textAlign: "center" },
  descripcion: { fontSize: 14, lineHeight: 20, color: "#526B79" },
  error: { color: colores.error, fontSize: 14, lineHeight: 20 },
  carga: { flexDirection: "row", alignItems: "center", gap: 8 },
});
