import React, { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { api, Categoria } from "../api/client";

export default function CategoriasScreen({ navigation }: any) {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getCategorias()
      .then(setCategorias)
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));
  }, []);

  // Solo mostramos categorías raíz (sin padre); las subcategorías
  // se muestran al entrar a la categoría padre.
  const raiz = categorias.filter((c) => c.categoria_padre_id === null);

  if (cargando) return <ActivityIndicator style={styles.centro} size="large" />;
  if (error) return <Text style={styles.error}>Error: {error}</Text>;

  return (
    <View style={styles.contenedor}>
      <FlatList
        data={raiz}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => {
          const subcategorias = categorias.filter(
            (c) => c.categoria_padre_id === item.id
          );
          return (
              <View style={styles.topShadow}>
                <View style={styles.bottomShadow}>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    style={styles.tarjeta}
                    onPress={() =>
                      subcategorias.length > 0
                        ? navigation.navigate("Subcategorias", { categoria: item, subcategorias })
                        : navigation.navigate("Recetas", { categoria: item })
                    }
                  >
                    <Text style={styles.tarjetaTexto}>{item.nombre}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
        />
      </View>
    );
  }
  
  const styles = StyleSheet.create({
    contenedor: { flex: 1, padding: 25, backgroundColor: "#F0F3F8" },
    centro: { flex: 1, justifyContent: "center", backgroundColor: "#F0F3F8" },
    error: { color: "#FF6B6B", padding: 16, textAlign: "center", fontWeight: "bold" },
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
    tarjetaTexto: { fontSize: 20, fontWeight: "bold", color: "#2D3748" },
  });
