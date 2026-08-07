import React, { useState, useCallback } from "react";
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, FlatList, ActivityIndicator,
  ImageBackground, Dimensions, Image, RefreshControl,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { api, RecetaResumen, Categoria } from "../api/client";
import { imagenParaCategoria, imagenParaReceta } from "../api/foodImages";

const BG = "#F0F3F8";
const ACCENT = "#FF6B6B";
const DARK = "#2D3748";
const MUTED = "#A0AABF";
const { width } = Dimensions.get("window");

function RecetaMiniCard({ receta, onPress }: { receta: RecetaResumen; onPress: () => void }) {
  const tiempo = (receta.tiempo_preparacion ?? 0) + (receta.tiempo_coccion ?? 0);
  return (
    <TouchableOpacity activeOpacity={0.85} style={styles.miniCard} onPress={onPress}>
      <View style={styles.miniCardShadow}>
        <Image source={{ uri: imagenParaReceta(receta.nombre) }} style={styles.miniCardImg} resizeMode="cover" />
        <TouchableOpacity style={styles.heartBadge}>
          <Feather name="heart" size={14} color={ACCENT} />
        </TouchableOpacity>
        <View style={styles.miniCardBody}>
          <Text style={styles.miniCardNombre} numberOfLines={2}>{receta.nombre}</Text>
          <View style={styles.miniCardMeta}>
            {tiempo > 0 && <Text style={styles.metaText}><Feather name="clock" size={10} color={MUTED} /> {tiempo} min</Text>}
            {receta.dificultad && <Text style={styles.metaText}> · {receta.dificultad}</Text>}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function HomeScreen({ navigation }: any) {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [recientes, setRecientes] = useState<RecetaResumen[]>([]);
  const [cargando, setCargando] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // ✅ FIX DEL BUG: useFocusEffect se ejecuta cada vez que la pantalla se enfoca,
  // no solo al montar. Esto garantiza que los datos siempre están frescos.
  const cargarDatos = useCallback(() => {
    setCargando(true);
    Promise.all([api.getCategorias(), api.getRecetas()])
      .then(([cats, recs]) => {
        setCategorias(cats);
        setRecientes(recs.slice(0, 8));
      })
      .catch(() => {}) // Silencia el error para no crashear
      .finally(() => { setCargando(false); setRefreshing(false); });
  }, []);

  useFocusEffect(cargarDatos);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    cargarDatos();
  }, [cargarDatos]);

  const raiz = categorias.filter((c) => c.categoria_padre_id === null);

  if (cargando && !refreshing) {
    return <ActivityIndicator style={{ flex: 1, backgroundColor: BG }} size="large" color={ACCENT} />;
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={ACCENT} />}
    >
      {/* ── Saludo ── */}
      <Text style={styles.greeting}>¡Hola, Usuario!</Text>
      <Text style={styles.subtitle}>¿Qué se te antoja preparar hoy?</Text>

      {/* ── Recetas Destacadas (carrusel con foto) ── */}
      <View style={styles.titleRow}>
        <Feather name="star" size={20} color="#FF6B6B" />
        <Text style={styles.sectionTitle}>Recetas Destacadas</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.carouselRow}>
        {raiz.map((cat) => {
          const subs = categorias.filter((c) => c.categoria_padre_id === cat.id);
          return (
            <TouchableOpacity
              key={cat.id}
              activeOpacity={0.88}
              style={styles.featuredCard}
              onPress={() =>
                subs.length > 0
                  ? navigation.navigate("Subcategorias", { categoria: cat, subcategorias: subs })
                  : navigation.navigate("RecetasList", { categoria: cat })
              }
            >
              <ImageBackground
                source={{ uri: imagenParaCategoria(cat.nombre) }}
                style={styles.featuredBg}
                imageStyle={styles.featuredBgImg}
              >
                <LinearGradient
                  colors={["transparent", "rgba(0,0,0,0.72)"]}
                  style={styles.featuredGradient}
                >
                  <Text style={styles.featuredNombre}>{cat.nombre}</Text>
                </LinearGradient>
              </ImageBackground>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* ── Nuevas Disponibles ── */}
      {recientes.length > 0 && (
        <>
          <View style={styles.titleRow}>
            <Feather name="zap" size={20} color="#FF6B6B" />
            <Text style={styles.sectionTitle}>Nuevas Disponibles</Text>
          </View>
          <FlatList
            data={recientes}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={{ paddingBottom: 8 }}
            renderItem={({ item }) => (
              <RecetaMiniCard
                receta={item}
                onPress={() => navigation.navigate("RecetaDetalle", { recetaId: item.id })}
              />
            )}
          />
        </>
      )}

      {/* ── Recetas Publicadas por la Comunidad (placeholder) ── */}
      <View style={styles.titleRow}>
        <Feather name="users" size={20} color="#FF6B6B" />
        <Text style={styles.sectionTitle}>De la Comunidad</Text>
      </View>
      <View style={styles.communityPlaceholder}>
        <Feather name="users" size={32} color={MUTED} />
        <Text style={styles.communityText}>
          Cuando otros usuarios publiquen sus recetas, aparecerán aquí.
        </Text>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  content: { padding: 25, paddingTop: 20 },

  greeting: { fontSize: 30, fontWeight: "900", color: DARK, letterSpacing: -0.5 },
  subtitle: { fontSize: 16, color: MUTED, marginBottom: 28, marginTop: 4 },

  titleRow: { flexDirection: "row", alignItems: "center", marginBottom: 16, gap: 8 },
  sectionTitle: { fontSize: 20, fontWeight: "800", color: DARK, letterSpacing: -0.3 },

  // Carrusel
  carouselRow: { marginBottom: 32 },
  featuredCard: {
    width: width * 0.58, marginRight: 16, borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#C4D0E0", shadowOffset: { width: 6, height: 8 },
    shadowOpacity: 0.5, shadowRadius: 12, elevation: 6,
  },
  featuredBg: { width: "100%", height: 180 },
  featuredBgImg: { borderRadius: 20 },
  featuredGradient: { flex: 1, justifyContent: "flex-end", padding: 16, borderRadius: 20 },
  featuredNombre: { color: "#FFF", fontSize: 16, fontWeight: "800", letterSpacing: -0.2 },

  // Tarjetas mini
  miniCard: { width: 160, marginRight: 16 },
  miniCardShadow: {
    borderRadius: 18, overflow: "hidden", backgroundColor: BG,
    shadowColor: "#C4D0E0", shadowOffset: { width: 6, height: 6 },
    shadowOpacity: 0.6, shadowRadius: 10, elevation: 4,
  },
  miniCardImg: { width: "100%", height: 110 },
  heartBadge: {
    position: "absolute", top: 10, right: 10,
    backgroundColor: "rgba(240,243,248,0.9)", borderRadius: 20, padding: 6,
  },
  miniCardBody: { padding: 12 },
  miniCardNombre: { fontSize: 14, fontWeight: "700", color: DARK, marginBottom: 6 },
  miniCardMeta: { flexDirection: "row", alignItems: "center" },
  metaText: { fontSize: 11, color: MUTED },

  // Comunidad placeholder
  communityPlaceholder: {
    backgroundColor: BG, borderRadius: 18, padding: 28,
    alignItems: "center", gap: 12,
    shadowColor: "#C4D0E0", shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.5, shadowRadius: 8, borderWidth: 1,
    borderColor: "#E2E8F0", borderStyle: "dashed",
  },
  communityText: {
    fontSize: 14, color: MUTED, textAlign: "center", lineHeight: 21,
  },
});
