import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Dimensions, FlatList } from "react-native";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "../context/AuthContext";

const BG = "#F0F3F8";
const ACCENT = "#FF6B6B";
const DARK = "#2D3748";
const MUTED = "#A0AABF";
const { width } = Dimensions.get("window");
const cardW = (width - 50) / 2;

// Mock data (ahora vacío porque empezamos a poblar de cero)
const misRecetas: any[] = [];

export default function ProfileScreen() {
  const [activeTab, setActiveTab] = useState<"mis" | "guardadas">("mis");
  const navigation = useNavigation<any>();
  const { logout } = useAuth();

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        
        {/* CABECERA PERSONALIZADA */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.settingsBtn} onPress={logout}>
            <Feather name="log-out" size={22} color={MUTED} />
          </TouchableOpacity>
          
          <View style={styles.avatarContainer}>
            <Image 
              source={{ uri: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=200&q=80" }} 
              style={styles.avatar} 
            />
          </View>
          
          <Text style={styles.name}>Juan Pérez</Text>
          <Text style={styles.bio}>
            👨‍💻 Ingeniero en ciencias de la computación.{"\n"}
            🍰 Apasionado por el código y hornear los fines de semana.
          </Text>
          
          {/* Estadísticas */}
          <View style={styles.statsRow}>
            <View style={styles.statCol}>
              <Text style={styles.statNum}>0</Text>
              <Text style={styles.statLabel}>Recetas</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCol}>
              <Text style={styles.statNum}>0</Text>
              <Text style={styles.statLabel}>Guardadas</Text>
            </View>
          </View>
        </View>

        {/* PESTAÑAS (INSET NEUMORPHIC) */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity 
            style={[styles.tab, activeTab === "mis" && styles.tabActive]}
            onPress={() => setActiveTab("mis")}
          >
            <Text style={[styles.tabText, activeTab === "mis" && styles.tabTextActive]}>Mis Recetas</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tab, activeTab === "guardadas" && styles.tabActive]}
            onPress={() => setActiveTab("guardadas")}
          >
            <Text style={[styles.tabText, activeTab === "guardadas" && styles.tabTextActive]}>Guardadas</Text>
          </TouchableOpacity>
        </View>

        {/* CUADRÍCULA DE RECETAS */}
        <View style={styles.grid}>
          {activeTab === "mis" ? (
            misRecetas.map((item) => (
              <TouchableOpacity key={item.id} style={styles.recipeCard} activeOpacity={0.8}>
                <Image source={{ uri: item.foto }} style={styles.recipeImg} />
                <View style={styles.recipeInfo}>
                  <Text style={styles.recipeName} numberOfLines={2}>{item.nombre}</Text>
                  <View style={styles.recipeMetaRow}>
                    <Feather name="clock" size={12} color={MUTED} />
                    <Text style={styles.recipeMeta}>{item.tiempo}m</Text>
                    <View style={styles.metaDot} />
                    <Feather name="bar-chart-2" size={12} color={MUTED} />
                    <Text style={styles.recipeMeta}>{item.dif}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <Text style={styles.emptyText}>No tienes recetas guardadas aún.</Text>
          )}
        </View>
      </ScrollView>

      {/* FAB - Botón Flotante */}
      <TouchableOpacity style={styles.fab} activeOpacity={0.8} onPress={() => navigation.navigate("CrearReceta")}>
        <Feather name="plus" size={32} color="#FFF" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  scroll: { paddingBottom: 100 },
  
  // Header Profile
  header: { alignItems: "center", paddingHorizontal: 20, paddingTop: 60, paddingBottom: 25 },
  settingsBtn: { position: "absolute", top: 50, right: 20, padding: 10 },
  avatarContainer: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: BG, justifyContent: "center", alignItems: "center",
    shadowColor: "#C4D0E0", shadowOffset: { width: 5, height: 5 },
    shadowOpacity: 0.8, shadowRadius: 10, elevation: 6, marginBottom: 16
  },
  avatar: { width: 92, height: 92, borderRadius: 46 },
  name: { fontSize: 24, fontWeight: "900", color: DARK, marginBottom: 8, letterSpacing: -0.5 },
  bio: { fontSize: 14, color: MUTED, textAlign: "center", lineHeight: 22, paddingHorizontal: 15, marginBottom: 25 },
  
  // Stats
  statsRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", width: "100%", paddingHorizontal: 20 },
  statCol: { alignItems: "center", flex: 1 },
  statNum: { fontSize: 20, fontWeight: "800", color: DARK },
  statLabel: { fontSize: 12, color: MUTED, fontWeight: "600", marginTop: 4 },
  statDivider: { width: 1, height: 30, backgroundColor: "#D1D9E6" },

  // Tabs
  tabsContainer: {
    flexDirection: "row", backgroundColor: "rgba(209, 217, 230, 0.4)",
    marginHorizontal: 20, borderRadius: 15, padding: 5, marginBottom: 25
  },
  tab: { flex: 1, paddingVertical: 12, alignItems: "center", borderRadius: 12 },
  tabActive: { backgroundColor: "#FFF", shadowColor: "#C4D0E0", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4, elevation: 2 },
  tabText: { fontSize: 14, fontWeight: "700", color: MUTED },
  tabTextActive: { color: ACCENT },

  // Grid
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", paddingHorizontal: 20 },
  recipeCard: {
    width: cardW, backgroundColor: BG, borderRadius: 18, marginBottom: 20,
    shadowColor: "#C4D0E0", shadowOffset: { width: 4, height: 6 },
    shadowOpacity: 0.5, shadowRadius: 8, elevation: 4, overflow: "hidden"
  },
  recipeImg: { width: "100%", height: cardW * 0.9 },
  recipeInfo: { padding: 12 },
  recipeName: { fontSize: 14, fontWeight: "800", color: DARK, marginBottom: 8, letterSpacing: -0.2 },
  recipeMetaRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  recipeMeta: { fontSize: 12, color: MUTED, fontWeight: "600" },
  metaDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: "#D1D9E6", marginHorizontal: 2 },
  emptyText: { textAlign: "center", color: MUTED, fontStyle: "italic", width: "100%", marginTop: 20 },

  // FAB
  fab: {
    position: "absolute", bottom: 20, right: 20,
    width: 60, height: 60, borderRadius: 30, backgroundColor: ACCENT,
    justifyContent: "center", alignItems: "center",
    shadowColor: ACCENT, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4, shadowRadius: 8, elevation: 6,
  }
});
