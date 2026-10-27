import React from "react";
import { View, Text } from "react-native";
import { estilos as e, colores } from "../theme/Tema";
import { mostrarImporte } from "../utilidades/importes";
export function GraficoBarras({
  datos,
  moneda,
}: {
  datos: { nombre: string; total: string }[];
  moneda: string;
}) {
  const max = Math.max(1, ...datos.map((d) => Number(d.total)));
  return (
    <View style={e.tarjeta}>
      {datos.length === 0 ? (
        <Text style={e.etiqueta}>
          Todavía no hay movimientos en este período.
        </Text>
      ) : (
        datos.map((d, i) => (
          <View key={i} style={{ gap: 4 }}>
            <Text style={e.texto}>
              {d.nombre} · {mostrarImporte(d.total, moneda)}
            </Text>
            <View
              style={{ height: 8, backgroundColor: "#E4ECEF", borderRadius: 4 }}
            >
              <View
                style={{
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: colores.primario,
                  width: ((Number(d.total) / max) * 100 + "%") as any,
                }}
              />
            </View>
          </View>
        ))
      )}
    </View>
  );
}
