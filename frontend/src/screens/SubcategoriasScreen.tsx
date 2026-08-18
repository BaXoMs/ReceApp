import React from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Dimensions, ImageBackground } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Categoria } from "../api/client";
import { getSourceParaCategoria } from "../api/foodImages";

const BG = "#F0F3F8";
const DARK = "#2D3748";
const { width } = Dimensions.get("window");
const cardW = (width - 56) / 2;

export default function SubcategoriasScreen({ route, navigation }: any) {
  const { categoria, subcategorias }: { categoria: Categoria; subcategorias: Categoria[] } = route.params;

  return (
    <View style={styles.contenedor}>
      <Text style={styles.title}>{categoria.nombre}</Text>
      <FlatList
        data={subcategorias}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.card, { width: cardW }]}
            onPress={() => navigation.navigate("RecetasList", { categoria: item })}
          >
            <ImageBackground
              source={getSourceParaCategoria(item.nombre)}
              style={styles.cardImgBg}
              imageStyle={styles.cardImg}
            >
              <LinearGradient
                colors={["transparent", "rgba(0,0,0,0.75)"]}
                style={styles.cardGradient}
              >
                <Text style={styles.cardNombre} numberOfLines={2}>{item.nombre}</Text>
              </LinearGradient>
            </ImageBackground>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: BG, paddingTop: 20 },
  title: {
    fontSize: 26, fontWeight: "900", color: DARK,
    paddingHorizontal: 20, marginBottom: 20, letterSpacing: -0.5,
  },
  grid: { paddingHorizontal: 16, paddingBottom: 30 },
  row: { justifyContent: "space-between", marginBottom: 14 },
  card: {
    borderRadius: 20, overflow: "hidden", height: cardW * 1.15, backgroundColor: "#FFF",
    shadowColor: "#C4D0E0", shadowOffset: { width: 6, height: 8 },
    shadowOpacity: 0.5, shadowRadius: 12, elevation: 6,
  },
  cardImgBg: { flex: 1 },
  cardImg: { borderRadius: 20 },
  cardGradient: { flex: 1, padding: 14, justifyContent: "flex-end" },
  cardNombre: { color: "#FFF", fontSize: 15, fontWeight: "800", letterSpacing: -0.2 },
});
