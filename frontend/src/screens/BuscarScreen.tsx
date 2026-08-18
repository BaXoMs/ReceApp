import React, { useState, useEffect, useCallback } from "react";
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  FlatList, ActivityIndicator, Image, ScrollView,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { api, RecetaResumen } from "../api/client";
import { getSourceParaReceta, getSourceParaCategoria } from "../api/foodImages";
import { FOOD_IMAGES } from "../api/foodImages";

const BG = "#F0F3F8";
const ACCENT = "#FF6B6B";
const DARK = "#2D3748";
const MUTED = "#A0AABF";

// Categorías populares con foto pequeña
const POPULARES = [
  { label: "Pizzas",          img: FOOD_IMAGES.pizzas },
  { label: "Panes",           img: FOOD_IMAGES.pan_salado },
  { label: "Bebidas",         img: FOOD_IMAGES.bebidas },
  { label: "Recetas Rápidas", img: FOOD_IMAGES.comidas },
  { label: "Café",            img: FOOD_IMAGES.bebidas_calientes },
  { label: "Postres",         img: FOOD_IMAGES.pan_dulce },
];

// Ingredientes sugeridos (sin emojis, con icono de Feather)
const INGREDIENTES = [
  { label: "Pizzas",   icon: "circle" },
  { label: "Panes",    icon: "layers" },
  { label: "Bebidas",  icon: "droplet" },
];

export default function BuscarScreen({ navigation }: any) {
  const [query, setQuery] = useState("");
  const [todas, setTodas] = useState<RecetaResumen[]>([]);
  const [resultados, setResultados] = useState<RecetaResumen[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    api.getRecetas().then((r) => setTodas(r)).finally(() => setCargando(false));
  }, []);

  const buscar = useCallback((texto: string) => {
    setQuery(texto);
    if (!texto.trim()) { setResultados([]); return; }
    const lower = texto.toLowerCase();
    setResultados(todas.filter((r) => r.nombre.toLowerCase().includes(lower)));
  }, [todas]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Búsqueda Avanzada</Text>

      {/* ── Barra de búsqueda ── */}
      <View style={styles.searchOuter}>
        <View style={styles.searchInner}>
          <Feather name="search" size={18} color={MUTED} style={{ marginRight: 10 }} />
          <TextInput
            placeholder="Buscar recetas, ingredientes..."
            placeholderTextColor={MUTED}
            value={query}
            onChangeText={buscar}
            style={styles.searchInput}
            autoCapitalize="none"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => buscar("")}>
              <Feather name="x" size={18} color={MUTED} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {cargando ? (
        <ActivityIndicator color={ACCENT} style={{ marginTop: 40 }} />
      ) : query.length > 0 ? (
        // ── Resultados de búsqueda ──
        <FlatList
          data={resultados}
          keyExtractor={(item) => String(item.id)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20 }}
          ListEmptyComponent={
            <View style={{ alignItems: "center", marginTop: 40, gap: 12 }}>
              <Feather name="search" size={40} color={MUTED} />
              <Text style={styles.emptyText}>Sin resultados para "{query}"</Text>
            </View>
          }
          renderItem={({ item }) => {
            const tiempo = (item.tiempo_preparacion ?? 0) + (item.tiempo_coccion ?? 0);
            return (
              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.resultRow}
                onPress={() => navigation.navigate("RecetaDetalle", { recetaId: item.id })}
              >
                <Image
                  source={getSourceParaReceta(item)}
                  style={styles.resultImg}
                  resizeMode="cover"
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.resultNombre}>{item.nombre}</Text>
                  <Text style={styles.resultMeta}>
                    {tiempo > 0 ? `${tiempo} min` : ""}
                    {item.dificultad ? ` · ${item.dificultad}` : ""}
                  </Text>
                </View>
                <Feather name="chevron-right" size={18} color={MUTED} />
              </TouchableOpacity>
            );
          }}
        />
      ) : (
        // ── Estado de reposo: sugerencias ──
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Búsquedas populares */}
          <Text style={styles.sectionTitle}>Búsquedas populares</Text>
          <View style={styles.popularesGrid}>
            {POPULARES.map((item) => (
              <TouchableOpacity
                key={item.label}
                style={styles.popularCard}
                onPress={() => buscar(item.label)}
              >
                <Image source={getSourceParaCategoria(item.label)} style={styles.popularImg} resizeMode="cover" />
                <Text style={styles.popularLabel}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Búsqueda por ingrediente */}
          <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Búsqueda por Ingrediente</Text>
          {INGREDIENTES.map((ing) => (
            <TouchableOpacity
              key={ing.label}
              style={styles.ingRow}
              onPress={() => buscar(ing.label)}
            >
              <View style={styles.ingIcon}>
                <Feather name={ing.icon as any} size={18} color={ACCENT} />
              </View>
              <Text style={styles.ingLabel}>{ing.label}</Text>
              <Feather name="chevron-right" size={16} color={MUTED} />
            </TouchableOpacity>
          ))}

          <View style={{ height: 40 }} />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG, paddingTop: 20 },
  title: {
    fontSize: 26, fontWeight: "900", color: DARK,
    paddingHorizontal: 20, marginBottom: 20, letterSpacing: -0.5,
  },

  // Búsqueda neumórfica
  searchOuter: {
    marginHorizontal: 20, marginBottom: 28,
    shadowColor: "#FFFFFF", shadowOffset: { width: -5, height: -5 },
    shadowOpacity: 1, shadowRadius: 8, borderRadius: 15, backgroundColor: BG,
  },
  searchInner: {
    shadowColor: "#C4D0E0", shadowOffset: { width: 5, height: 5 },
    shadowOpacity: 0.8, shadowRadius: 8, borderRadius: 15, backgroundColor: BG,
    flexDirection: "row", alignItems: "center", paddingHorizontal: 18, paddingVertical: 14,
  },
  searchInput: { flex: 1, fontSize: 15, color: DARK },

  sectionTitle: {
    fontSize: 17, fontWeight: "800", color: DARK,
    paddingHorizontal: 20, marginBottom: 14,
  },

  // Grid de populares
  popularesGrid: {
    flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 14,
  },
  popularCard: {
    width: "28%", margin: "2.33%", borderRadius: 14, overflow: "hidden", backgroundColor: "#FFF",
    shadowColor: "#C4D0E0", shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.5, shadowRadius: 6, elevation: 3,
  },
  popularImg: { width: "100%", height: 65 },
  popularLabel: {
    backgroundColor: BG, textAlign: "center", fontSize: 12,
    fontWeight: "700", color: DARK, paddingVertical: 6,
  },

  // Ingredientes
  ingRow: {
    flexDirection: "row", alignItems: "center", marginHorizontal: 20,
    marginBottom: 12, backgroundColor: BG, borderRadius: 14, padding: 14,
    shadowColor: "#C4D0E0", shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.55, shadowRadius: 7, elevation: 3,
  },
  ingIcon: {
    width: 38, height: 38, borderRadius: 10, backgroundColor: "#FFE8E8",
    justifyContent: "center", alignItems: "center", marginRight: 14,
  },
  ingLabel: { flex: 1, fontSize: 15, fontWeight: "600", color: DARK },

  // Resultados
  emptyText: { textAlign: "center", color: MUTED, marginTop: 40, fontSize: 16 },
  resultRow: {
    flexDirection: "row", alignItems: "center", marginHorizontal: 20,
    marginBottom: 12, backgroundColor: BG, borderRadius: 14, padding: 12,
    shadowColor: "#C4D0E0", shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.55, shadowRadius: 7, elevation: 3,
  },
  resultImg: { width: 56, height: 56, borderRadius: 12, marginRight: 14 },
  resultNombre: { fontSize: 15, fontWeight: "700", color: DARK, marginBottom: 3 },
  resultMeta: { fontSize: 12, color: MUTED },
});
