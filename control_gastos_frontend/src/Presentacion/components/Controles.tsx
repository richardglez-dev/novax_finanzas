import React from "react";
import {
  Pressable,
  Text,
  TextInput,
  View,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { colores, estilos as e } from "../theme/Tema";
export function Boton({
  titulo,
  alPresionar,
  deshabilitado = false,
  secundario = false,
  colorFondo,
  colorTexto,
}: {
  titulo: string;
  alPresionar: () => void;
  deshabilitado?: boolean;
  secundario?: boolean;
  colorFondo?: string;
  colorTexto?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={deshabilitado}
      onPress={alPresionar}
      style={{
        padding: 14,
        borderRadius: 12,
        backgroundColor: colorFondo ?? (secundario ? "#E0EFEC" : colores.primario),
        opacity: deshabilitado ? 0.5 : 1,
      }}
    >
      <Text
        style={{
          textAlign: "center",
          fontWeight: "600",
          color: colorTexto ?? (secundario ? colores.primario : "#fff"),
        }}
      >
        {titulo}
      </Text>
    </Pressable>
  );
}
export function Campo({
  titulo,
  valor,
  alCambiar,
  seguro = false,
  numerico = false,
  multilinea = false,
}: {
  titulo: string;
  valor: string;
  alCambiar: (s: string) => void;
  seguro?: boolean;
  numerico?: boolean;
  multilinea?: boolean;
}) {
  return (
    <View style={{ gap: 5 }}>
      <Text style={e.etiqueta}>{titulo}</Text>
      <TextInput
        accessibilityLabel={titulo}
        value={valor}
        onChangeText={alCambiar}
        secureTextEntry={seguro}
        keyboardType={numerico ? "decimal-pad" : "default"}
        autoCapitalize="none"
        multiline={multilinea}
        style={{
          padding: 13,
          backgroundColor: "#fff",
          borderWidth: 1,
          borderColor: colores.borde,
          borderRadius: 10,
          color: colores.texto,
          minHeight: 48,
        }}
      />
    </View>
  );
}
export function Pagina({
  titulo,
  children,
  cargando = false,
  error = "",
}: {
  titulo: string;
  children: React.ReactNode;
  cargando?: boolean;
  error?: string;
}) {
  return (
    <KeyboardAvoidingView
      style={e.pagina}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={e.contenido}
      >
        <Text style={e.titulo}>{titulo}</Text>
        {cargando && <ActivityIndicator color={colores.primario} />}
        {!!error && (
          <Text accessibilityRole="alert" style={e.error}>
            {error}
          </Text>
        )}
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
export function Opciones({
  valores,
  valor,
  alCambiar,
}: {
  valores: { id: string; nombre: string }[];
  valor: string;
  alCambiar: (v: string) => void;
}) {
  return (
    <View style={e.fila}>
      {valores.map((v) => (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: v.id === valor }}
          key={v.id}
          onPress={() => alCambiar(v.id)}
          style={{
            padding: 10,
            borderRadius: 20,
            backgroundColor: v.id === valor ? colores.primario : "#E5EBEF",
          }}
        >
          <Text style={{ color: v.id === valor ? "white" : colores.texto }}>
            {v.nombre}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
export const monedas = ["PYG", "USD", "BRL", "ARS"].map((id) => ({
  id,
  nombre: id,
}));
