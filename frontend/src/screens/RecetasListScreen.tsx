import React, { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Image } from "react-native";
import { Feather } from "@expo/vector-icons";
import { api, RecetaResumen, Categoria } from "../api/client";
import { getSourceParaReceta } from "../api/foodImages";

export default function RecetasListScreen({ route, navigation }: any) {
  const { categoria }: { categoria: Categoria } = route.params;
  const [recetas, setRecetas] = useState<RecetaResumen[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    navigation.setOptions({ title: categoria.nombre });
    api
      .getRecetas({ categoriaId: categoria.id })
      .then(setRecetas)
      .finally(() => setCargando(false));
  }, [categoria]);

  if (cargando) return <ActivityIndicator style={styles.centro} size="large" color="#FF6B6B" />;

  if (recetas.length === 0) {
    return (
      <View style={styles.centro}>
        <Feather name="inbox" size={48} color="#A0AABF" />
        <Text style={styles.emptyText}>Todavía no hay recetas en "{categoria.nombre}".</Text>
      </View>
    );
  }

  return (
    <View style={styles.contenedor}>
      <FlatList
        data={recetas}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={styles.topShadow}>
            <View style={styles.bottomShadow}>
              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.tarjeta}
                onPress={() => navigation.navigate("RecetaDetalle", { recetaId: item.id })}
              >
                <Image
                  source={getSourceParaReceta(item)}
                  style={styles.tarjetaImg}
                  resizeMode="cover"
                />
                <View style={styles.tarjetaBody}>
                  <Text style={styles.tarjetaTexto}>{item.nombre}</Text>
                  <View style={styles.metaRow}>
                    {(item.tiempo_preparacion ?? 0) + (item.tiempo_coccion ?? 0) > 0 && (
                      <View style={styles.metaChip}>
                        <Feather name="clock" size={11} color="#A0AABF" />
                        <Text style={styles.tarjetaSub}> {(item.tiempo_preparacion ?? 0) + (item.tiempo_coccion ?? 0)} min</Text>
                      </View>
                    )}
                    {item.dificultad && (
                      <View style={styles.metaChip}>
                        <Feather name="bar-chart-2" size={11} color="#A0AABF" />
                        <Text style={styles.tarjetaSub}> {item.dificultad}</Text>
                      </View>
                    )}
                    <View style={styles.metaChip}>
                      <Feather name="users" size={11} color="#A0AABF" />
                      <Text style={styles.tarjetaSub}> {item.porciones_base} porc.</Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, padding: 20, backgroundColor: "#F0F3F8" },
  centro: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#F0F3F8", gap: 14 },
  emptyText: { fontSize: 15, color: "#A0AABF", textAlign: "center" },
  topShadow: {
    shadowColor: '#FFFFFF', shadowOffset: { width: -6, height: -6 },
    shadowOpacity: 1, shadowRadius: 8, borderRadius: 18,
    backgroundColor: "#F0F3F8", elevation: 2, marginBottom: 18,
  },
  bottomShadow: {
    shadowColor: '#C4D0E0', shadowOffset: { width: 6, height: 6 },
    shadowOpacity: 0.8, shadowRadius: 8, borderRadius: 18,
    backgroundColor: "#F0F3F8", overflow: "hidden",
  },
  tarjeta: { backgroundColor: "#F0F3F8", borderRadius: 18 },
  tarjetaImg: { width: "100%", height: 140, borderTopLeftRadius: 18, borderTopRightRadius: 18 },
  tarjetaBody: { padding: 16 },
  tarjetaTexto: { fontSize: 17, fontWeight: "800", color: "#2D3748", marginBottom: 10 },
  metaRow: { flexDirection: "row", gap: 12, flexWrap: "wrap" },
  metaChip: { flexDirection: "row", alignItems: "center" },
  tarjetaSub: { fontSize: 12, color: "#A0AABF" },
});
