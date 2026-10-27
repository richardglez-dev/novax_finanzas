import React, { useEffect } from "react";
import { Image, Text, View, Switch } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RutasPrincipales } from "../../navegacion/tipos";
import {
  Pagina,
  Campo,
  Boton,
  Opciones,
  monedas,
} from "../../components/Controles";
import { usarGastoViewModel } from "./ViewModel";
import { estilos as e } from "../../theme/Tema";
type Props = NativeStackScreenProps<RutasPrincipales, "Registrar">;
export function PantallaRegistrarGasto({ route, navigation }: Props) {
  const v = usarGastoViewModel(route.params?.id);
  return (
    <FormularioGasto
      v={v}
      alGuardar={(id) => navigation.replace("Detalle", { id })}
    />
  );
}
export function PantallaEscanearTicket({
  navigation,
}: NativeStackScreenProps<RutasPrincipales, "Escanear">) {
  const v = usarGastoViewModel();
  return (
    <FormularioGasto
      v={v}
      escanear
      alGuardar={(id) => navigation.replace("Detalle", { id })}
    />
  );
}
function FormularioGasto({
  v,
  escanear = false,
  alGuardar,
}: {
  v: ReturnType<typeof usarGastoViewModel>;
  escanear?: boolean;
  alGuardar: (id: string) => void;
}) {
  useEffect(() => {
    if (v.guardado) alGuardar(v.guardado);
  }, [v.guardado]);
  const g = v.gasto;
  return (
    <Pagina
      titulo={
        escanear ? "Escanear ticket" : g.id ? "Editar gasto" : "Registrar gasto"
      }
      cargando={v.cargando}
      error={v.error}
    >
      {escanear && (
        <View style={e.tarjeta}>
          <Text style={e.texto}>
            Fotografíe el ticket completo, con buena luz y sin reflejos. Se
            admiten JPEG y PNG hasta 8 MB.
          </Text>
          <Boton
            titulo="Tomar fotografía"
            alPresionar={() => v.elegir(true)}
            deshabilitado={v.cargando}
          />
          <Boton
            secundario
            titulo="Elegir de galería"
            alPresionar={() => v.elegir(false)}
            deshabilitado={v.cargando}
          />
          {v.imagen && (
            <>
              <Image
                source={{ uri: v.imagen.uri }}
                style={{ height: 280, width: "100%" }}
                resizeMode="contain"
              />
              <Boton
                titulo="Confirmar y procesar imagen"
                alPresionar={v.procesar}
                deshabilitado={v.cargando}
              />
            </>
          )}
          {v.ocr && (
            <>
              <Text selectable style={e.etiqueta}>
                {v.ocr.texto || "OCR sin texto. Puede registrar manualmente."}
              </Text>
              {v.ocr.resultado?.advertencias.map((s, i) => (
                <Text key={i} style={e.etiqueta}>
                  {s}
                </Text>
              ))}
            </>
          )}
        </View>
      )}
      <Campo
        titulo="Importe (ej. 125.000)"
        valor={g.importe}
        alCambiar={(s) => v.cambiar("importe", s)}
        numerico
      />
      <Opciones
        valores={monedas}
        valor={g.moneda}
        alCambiar={(s) => v.cambiar("moneda", s)}
      />
      <Campo
        titulo="Fecha (AAAA-MM-DD)"
        valor={g.fecha}
        alCambiar={(s) => v.cambiar("fecha", s)}
      />
      <Campo
        titulo="Comercio"
        valor={g.comercio}
        alCambiar={(s) => v.cambiar("comercio", s)}
      />
      <Text style={e.subtitulo}>Categoría</Text>
      <Opciones
        valores={v.categorias.map((c) => ({
          id: String(c.id),
          nombre: c.nombre,
        }))}
        valor={String(g.categoria_id)}
        alCambiar={(s) => v.cambiar("categoria_id", Number(s))}
      />
      <Campo
        titulo="Descripción"
        valor={g.descripcion}
        alCambiar={(s) => v.cambiar("descripcion", s)}
        multilinea
      />
      <Campo
        titulo="RUC"
        valor={g.ruc || ""}
        alCambiar={(s) => v.cambiar("ruc", s)}
      />
      <Campo
        titulo="Número de factura"
        valor={g.numero_ticket || ""}
        alCambiar={(s) => v.cambiar("numero_ticket", s)}
      />
      <Campo
        titulo="Hora (HH:mm, opcional)"
        valor={g.hora || ""}
        alCambiar={(s) => v.cambiar("hora", s || null)}
      />
      <Text style={e.subtitulo}>Productos</Text>
      {g.detalles.map((p, i) => (
        <View key={i} style={e.tarjeta}>
          {(
            ["producto", "cantidad", "precio_unitario", "subtotal"] as const
          ).map((c) => (
            <Campo
              key={c}
              titulo={c.replace("_", " ")}
              valor={p[c]}
              alCambiar={(s) =>
                v.cambiar(
                  "detalles",
                  g.detalles.map((x, n) => (n === i ? { ...x, [c]: s } : x)),
                )
              }
            />
          ))}
          <Boton
            secundario
            titulo="Quitar producto"
            alPresionar={() =>
              v.cambiar(
                "detalles",
                g.detalles.filter((_, n) => n !== i),
              )
            }
          />
        </View>
      ))}
      <Text style={e.etiqueta}>
        Precios de productos: decimal sin miles, por ejemplo 25000.00. No se
        completan productos inciertos automáticamente.
      </Text>
      <Boton
        secundario
        titulo="Agregar producto"
        alPresionar={() =>
          v.cambiar("detalles", [
            ...g.detalles,
            { producto: "", cantidad: "1", precio_unitario: "", subtotal: "" },
          ])
        }
      />
      <Campo
        titulo="Descuento (decimal sin miles)"
        valor={g.descuento || "0.00"}
        alCambiar={(s) => v.cambiar("descuento", s)}
      />
      <Campo
        titulo="Impuesto (decimal sin miles)"
        valor={g.impuesto || "0.00"}
        alCambiar={(s) => v.cambiar("impuesto", s)}
      />
      {v.ocr && (
        <View style={e.fila}>
          <Switch value={v.revisado} onValueChange={v.setRevisado} />
          <Text style={e.texto}>Revisé y corregí los datos del ticket.</Text>
        </View>
      )}
      <Boton
        titulo="Guardar gasto"
        alPresionar={() => v.guardar()}
        deshabilitado={v.cargando}
      />
    </Pagina>
  );
}
