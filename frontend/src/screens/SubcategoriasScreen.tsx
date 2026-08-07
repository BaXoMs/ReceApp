import React from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from "react-native";
import { Categoria } from "../api/client";

export default function SubcategoriasScreen({ route, navigation }: any) {
  const { categoria, subcategorias }: { categoria: Categoria; subcategorias: Categoria[] } =
    route.params;

  return (
    <View style={styles.contenedor}>
      <FlatList
        data={subcategorias}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={styles.topShadow}>
            <View style={styles.bottomShadow}>
              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.tarjeta}
                onPress={() => navigation.navigate("Recetas", { categoria: item })}
              >
                <Text style={styles.tarjetaTexto}>{item.nombre}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, padding: 25, backgroundColor: "#F0F3F8" },
  topShadow: {
    shadowColor: '#FFFFFF',
    shadowOffset: { width: -6, height: -6 },
    shadowOpacity: 1,
    shadowRadius: 8,
    borderRadius: 15,
    backgroundColor: "#F0F3F8",
    elevation: 2,
    marginBottom: 20,
  },
  bottomShadow: {
    shadowColor: '#C4D0E0',
    shadowOffset: { width: 6, height: 6 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    borderRadius: 15,
    backgroundColor: "#F0F3F8",
  },
  tarjeta: {
    backgroundColor: "#F0F3F8",
    padding: 25,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
  },
  tarjetaTexto: { fontSize: 20, fontWeight: "bold", color: "#FF6B6B" },
});
