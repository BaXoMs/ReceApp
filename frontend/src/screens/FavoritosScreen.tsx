import React, { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Dimensions, Image,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { imagenParaReceta } from "../api/foodImages";

const BG = "#F0F3F8";
const ACCENT = "#FF6B6B";
const DARK = "#2D3748";
const MUTED = "#A0AABF";
const STAR = "#F7B731";
const { width } = Dimensions.get("window");

// Datos placeholder con fotos reales — cuando implementemos backend de favoritos, viene de API
const PLACEHOLDER_FAVORITOS = [
  { id: 1, nombre: "Panqué de Plátano", tiempo: 45, dificultad: "Fácil", rating: 4.8 },
  { id: 2, nombre: "Pizza Margherita",  tiempo: 30, dificultad: "Medio", rating: 4.6 },
  { id: 3, nombre: "Pan de Masa Madre", tiempo: 180, dificultad: "Difícil", rating: 5.0 },
  { id: 4, nombre: "Cappuccino Cremoso", tiempo: 8,  dificultad: "Fácil",  rating: 4.9 },
];

const cardW = (width - 56) / 2;

export default function FavoritosScreen({ navigation }: any) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Favoritos</Text>

      {PLACEHOLDER_FAVORITOS.length === 0 ? (
        <View style={styles.empty}>
          <Feather name="heart" size={60} color={MUTED} />
          <Text style={styles.emptyTitle}>Sin favoritos aún</Text>
          <Text style={styles.emptyText}>Tocá el corazón en cualquier receta para guardarla acá.</Text>
        </View>
      ) : (
        <FlatList
          data={PLACEHOLDER_FAVORITOS}
          keyExtractor={(item) => String(item.id)}
          numColumns={2}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
          columnWrapperStyle={styles.row}
          renderItem={({ item }) => (
            <TouchableOpacity
              activeOpacity={0.85}
              style={[styles.card, { width: cardW }]}
            >
              {/* Imagen real */}
              <Image
                source={{ uri: imagenParaReceta(item.nombre) }}
                style={styles.cardImg}
                resizeMode="cover"
              />

              {/* Botón corazón */}
              <TouchableOpacity style={styles.heartBadge}>
                <Feather name="heart" size={14} color={ACCENT} />
              </TouchableOpacity>

              {/* Info */}
              <View style={styles.cardBody}>
                <Text style={styles.cardNombre} numberOfLines={2}>{item.nombre}</Text>
                <Text style={styles.cardMeta}>⏱ {item.tiempo} min · {item.dificultad}</Text>
                <View style={styles.ratingRow}>
                  <Feather name="star" size={12} color={STAR} />
                  <Text style={styles.ratingText}>{item.rating.toFixed(1)}</Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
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
  grid: { paddingHorizontal: 16, paddingBottom: 30 },
  row: { justifyContent: "space-between", marginBottom: 14 },

  card: {
    borderRadius: 18, overflow: "hidden", backgroundColor: BG,
    shadowColor: "#C4D0E0", shadowOffset: { width: 6, height: 6 },
    shadowOpacity: 0.6, shadowRadius: 10, elevation: 4,
  },
  cardImg: { width: "100%", height: 110 },
  heartBadge: {
    position: "absolute", top: 10, right: 10,
    backgroundColor: "rgba(240,243,248,0.92)", borderRadius: 20, padding: 7,
    shadowColor: "#C4D0E0", shadowOffset: { width: 2, height: 2 }, shadowOpacity: 0.6, shadowRadius: 3,
  },
  cardBody: { padding: 12 },
  cardNombre: { fontSize: 13, fontWeight: "700", color: DARK, marginBottom: 4 },
  cardMeta: { fontSize: 11, color: MUTED, marginBottom: 6 },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  ratingText: { fontSize: 12, fontWeight: "700", color: STAR },

  // Estado vacío
  empty: { flex: 1, justifyContent: "center", alignItems: "center", padding: 40 },
  emptyTitle: { fontSize: 20, fontWeight: "800", color: DARK, marginTop: 20, marginBottom: 10 },
  emptyText: { fontSize: 15, color: MUTED, textAlign: "center", lineHeight: 22 },
});
