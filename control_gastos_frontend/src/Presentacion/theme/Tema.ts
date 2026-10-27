import { StyleSheet } from "react-native";
export const colores = {
  fondo: "#F3F6F9",
  texto: "#142A37",
  primario: "#087F75",
  error: "#B3353A",
  borde: "#D8E2E8",
};
export const estilos = StyleSheet.create({
  pagina: { flex: 1, backgroundColor: colores.fondo },
  contenido: { padding: 20, gap: 14, paddingBottom: 50 },
  titulo: { fontSize: 28, fontWeight: "700", color: colores.texto },
  subtitulo: { fontSize: 18, fontWeight: "600", color: colores.texto },
  texto: { fontSize: 15, color: colores.texto },
  tarjeta: {
    padding: 18,
    backgroundColor: "#fff",
    borderRadius: 18,
    gap: 9,
    borderWidth: 1,
    borderColor: "#E7EDF0",
  },
  fila: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  error: { color: colores.error, fontSize: 14 },
  etiqueta: { fontSize: 13, color: "#526B79" },
  importe: { fontSize: 28, fontWeight: "700", color: colores.primario },
});
