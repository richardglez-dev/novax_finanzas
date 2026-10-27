import React from "react";
import { usarFinanzas } from "../../context/ContextoFinanzas";
import { Image, Text, Alert } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RutasPrincipales } from "../../navegacion/tipos";
import { Pagina, Boton } from "../../components/Controles";
import { usarDetalleViewModel } from "./ViewModel";
import { mostrarImporte } from "../../utilidades/importes";
import { estilos as e } from "../../theme/Tema";
export function PantallaDetalleGasto({
  route,
  navigation,
}: NativeStackScreenProps<RutasPrincipales, "Detalle">) {
  const { categorias } = usarFinanzas();
  const v = usarDetalleViewModel(route.params.id),
    g = v.gasto;
  return (
    <Pagina titulo="Detalle del gasto" cargando={v.cargando} error={v.error}>
      {g && (
        <>
          <Text style={e.importe}>{mostrarImporte(g.importe, g.moneda)}</Text>
          {[g.comercio, g.fecha, g.hora, g.ruc, g.numero_ticket, g.descripcion]
            .filter(Boolean)
            .map((s, i) => (
              <Text key={i} style={e.texto}>
                {s}
              </Text>
            ))}
          <Text style={e.texto}>
            Categoría:{" "}
            {categorias.find((c) => Number(c.id) === Number(g.categoria_id))
              ?.nombre || g.categoria_id}
          </Text>
          <Text style={e.texto}>
            Descuento: {mostrarImporte(g.descuento || "0", g.moneda)} ·
            Impuesto: {mostrarImporte(g.impuesto || "0", g.moneda)}
          </Text>
          {g.texto_ocr && (
            <>
              <Text style={e.subtitulo}>Transcripción original</Text>
              <Text selectable style={e.etiqueta}>
                {g.texto_ocr}
              </Text>
            </>
          )}
          {g.detalles.map((p, i) => (
            <Text key={i}>
              {p.cantidad} × {p.producto}:{" "}
              {mostrarImporte(p.subtotal, g.moneda)}
            </Text>
          ))}
          {g.imagenes?.map((im) => (
            <Boton
              key={im.id}
              titulo="Consultar fotografía original"
              alPresionar={() => v.verImagen(im.id)}
            />
          ))}
          {v.url && (
            <Image
              source={{ uri: v.url }}
              resizeMode="contain"
              style={{ height: 450, width: "100%" }}
              onError={() =>
                Alert.alert(
                  "Imagen no disponible",
                  "Vuelva a solicitar la fotografía para renovar su acceso temporal.",
                )
              }
            />
          )}
          <Boton
            secundario
            titulo="Editar gasto"
            alPresionar={() => navigation.navigate("Registrar", { id: g.id })}
          />
          <Boton
            secundario
            titulo="Eliminar gasto"
            alPresionar={() =>
              Alert.alert(
                "Eliminar gasto",
                "Se eliminará el gasto y su fotografía.",
                [
                  { text: "Cancelar", style: "cancel" },
                  {
                    text: "Eliminar",
                    style: "destructive",
                    onPress: () => {
                      v.eliminar()
                        .then(() => navigation.popToTop())
                        .catch((e) =>
                          Alert.alert("No se pudo eliminar", e.message),
                        );
                    },
                  },
                ],
              )
            }
          />
        </>
      )}
    </Pagina>
  );
}
