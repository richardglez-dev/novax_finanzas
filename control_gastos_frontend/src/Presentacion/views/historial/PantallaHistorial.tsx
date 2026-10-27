import React from "react";
import { Text } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RutasPrincipales } from "../../navegacion/tipos";
import { Pagina, Campo, Boton, Opciones } from "../../components/Controles";
import { usarHistorialViewModel } from "./ViewModel";
import { mostrarImporte } from "../../utilidades/importes";
export function PantallaHistorial() {
  const v = usarHistorialViewModel(),
    n = useNavigation<NativeStackNavigationProp<RutasPrincipales>>();
  return (
    <Pagina titulo="Historial" error={v.error} cargando={v.cargando}>
      {(["desde", "hasta", "comercio", "minimo", "maximo"] as const).map(
        (c) => (
          <Campo
            key={c}
            titulo={
              c === "desde"
                ? "Desde (AAAA-MM-DD)"
                : c === "hasta"
                  ? "Hasta (AAAA-MM-DD)"
                  : c
            }
            valor={v.filtros[c] || ""}
            alCambiar={(s) => v.setFiltros((f) => ({ ...f, [c]: s }))}
          />
        ),
      )}
      <Opciones
        valores={[
          { id: "", nombre: "Todas" },
          ...v.categorias.map((c) => ({ id: String(c.id), nombre: c.nombre })),
        ]}
        valor={v.filtros.categoria_id || ""}
        alCambiar={(s) => v.setFiltros((f) => ({ ...f, categoria_id: s }))}
      />
      <Boton
        titulo="Filtrar"
        alPresionar={() => v.cargar()}
        deshabilitado={v.cargando}
      />
      {!v.gastos.length && <Text>No hay gastos para estos filtros.</Text>}
      {v.gastos.map((g) => (
        <Boton
          secundario
          key={g.id}
          titulo={
            g.fecha +
            " · " +
            (g.comercio || "Gasto manual") +
            " · " +
            mostrarImporte(g.importe, g.moneda)
          }
          alPresionar={() => n.navigate("Detalle", { id: g.id! })}
        />
      ))}
      {v.gastos.length > 0 && (
        <Boton
          secundario
          titulo="Cargar más"
          alPresionar={() => v.cargar(true)}
          deshabilitado={v.cargando}
        />
      )}
    </Pagina>
  );
}
