import React, { useState, useCallback } from "react";
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, ActivityIndicator, Dimensions,
  ImageBackground, RefreshControl,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { api, RecetaResumen, Categoria } from "../api/client";
import { imagenParaCategoria } from "../api/foodImages";

const BG = "#F0F3F8";
const ACCENT = "#FF6B6B";
const DARK = "#2D3748";
const MUTED = "#A0AABF";
const { width } = Dimensions.get("window");

export default function RecetasScreen({ navigation }: any) {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [recetas, setRecetas] = useState<RecetaResumen[]>([]);
  const [cargando, setCargando] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // ✅ Bug fix: useFocusEffect en lugar de useEffect
  const cargarDatos = useCallback(() => {
    setCargando(true);
    Promise.all([api.getCategorias(), api.getRecetas()])
      .then(([cats, recs]) => { setCategorias(cats); setRecetas(recs); })
      .catch(() => {})
      .finally(() => { setCargando(false); setRefreshing(false); });
  }, []);

  useFocusEffect(cargarDatos);

  const onRefresh = useCallback(() => { setRefreshing(true); cargarDatos(); }, [cargarDatos]);

  // Hojas del árbol de categorías (las que tienen padre o las raíz sin hijos)
  const display = categorias.filter(
    (c) => c.categoria_padre_id !== null ||
      !categorias.some((o) => o.categoria_padre_id === c.id)
  );
  const gridCats = display.length ? display : categorias;

  if (cargando && !refreshing) {
    return <ActivityIndicator style={{ flex: 1, backgroundColor: BG }} size="large" color={ACCENT} />;
  }

  const cardW = (width - 56) / 2;
  const cardH = cardW * 1.2;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Catálogo</Text>
      {gridCats.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>
            Aún no hay categorías cargadas.{"\n"}
            Asegurate que el servidor esté corriendo.
          </Text>
        </View>
      ) : (
        <FlatList
          data={gridCats}
          keyExtractor={(item) => String(item.id)}
          numColumns={2}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
          columnWrapperStyle={styles.row}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={ACCENT} />}
          renderItem={({ item }) => {
            const count = recetas.filter((r) => r.categoria_id === item.id).length;
            return (
              <TouchableOpacity
                activeOpacity={0.85}
                style={[styles.card, { width: cardW, height: cardH }]}
                onPress={() => navigation.navigate("RecetasList", { categoria: item })}
              >
                <ImageBackground
                  source={{ uri: imagenParaCategoria(item.nombre) }}
                  style={StyleSheet.absoluteFillObject}
                  imageStyle={styles.cardImg}
                >
                  <LinearGradient
                    colors={["transparent", "rgba(0,0,0,0.75)"]}
                    style={styles.cardGradient}
                  >
                    <View style={styles.cardFooter}>
                      <Text style={styles.cardNombre} numberOfLines={2}>{item.nombre}</Text>
                      <Text style={styles.cardCount}>
                        {count > 0 ? `${count} receta${count !== 1 ? "s" : ""}` : "Próximamente"}
                      </Text>
                    </View>
                  </LinearGradient>
                </ImageBackground>
              </TouchableOpacity>
            );
          }}
        />
      )}

      {/* FAB - Botón Flotante para agregar recetas desde el inicio */}
      <TouchableOpacity style={styles.fab} activeOpacity={0.8} onPress={() => navigation.navigate("CrearReceta")}>
        <Feather name="plus" size={32} color="#FFF" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG, paddingTop: 20 },
  title: { fontSize: 26, fontWeight: "900", color: DARK, paddingHorizontal: 20, marginBottom: 20, letterSpacing: -0.5 },
  grid: { paddingHorizontal: 16, paddingBottom: 30 },
  row: { justifyContent: "space-between", marginBottom: 14 },
  card: { borderRadius: 20, overflow: "hidden", shadowColor: "#C4D0E0", shadowOffset: { width: 6, height: 8 }, shadowOpacity: 0.5, shadowRadius: 12, elevation: 6 },
  cardImg: { borderRadius: 20 },
  cardGradient: { flex: 1, padding: 14, justifyContent: "flex-end" },
  cardFooter: { gap: 3 },
  cardNombre: { color: "#FFF", fontSize: 14, fontWeight: "800", letterSpacing: -0.2 },
  cardCount: { color: "rgba(255,255,255,0.75)", fontSize: 11 },
  empty: { flex: 1, justifyContent: "center", alignItems: "center", padding: 40 },
  emptyText: { fontSize: 15, color: MUTED, textAlign: "center", lineHeight: 22 },
  fab: {
    position: "absolute", bottom: 20, right: 20,
    width: 60, height: 60, borderRadius: 30, backgroundColor: ACCENT,
    justifyContent: "center", alignItems: "center",
    shadowColor: ACCENT, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4, shadowRadius: 8, elevation: 6,
  }
});
