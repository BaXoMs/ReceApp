import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { api, Receta, IngredienteEscalado } from "../api/client";

export default function RecetaDetalleScreen({ route, navigation }: any) {
  const { recetaId }: { recetaId: number } = route.params;
  const [receta, setReceta] = useState<Receta | null>(null);
  const [porciones, setPorciones] = useState<number>(4);
  const [ingredientesEscalados, setIngredientesEscalados] = useState<IngredienteEscalado[] | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    api.getReceta(recetaId).then((r) => {
      setReceta(r);
      setPorciones(r.porciones_base);
      navigation.setOptions({ title: r.nombre });
      setCargando(false);
    });
  }, [recetaId]);

  // Cada vez que cambian las porciones deseadas, pedimos el escalado
  // real al backend (regla de tres determinística, Fase 2 del plan).
  useEffect(() => {
    if (!receta) return;
    api.escalarReceta(receta.id, porciones).then((res) => {
      setIngredientesEscalados(res.ingredientes);
    });
  }, [porciones, receta]);

  if (cargando || !receta) return <ActivityIndicator style={styles.centro} size="large" />;

  return (
    <ScrollView style={styles.contenedor}>
      {receta.descripcion && <Text style={styles.descripcion}>{receta.descripcion}</Text>}

      <View style={styles.selectorFila}>
        <Text style={styles.selectorLabel}>Porciones:</Text>
        <View style={styles.topShadow}>
          <View style={styles.bottomShadow}>
            <TouchableOpacity
              activeOpacity={0.7}
              style={styles.boton}
              onPress={() => setPorciones((p) => Math.max(1, p - 1))}
            >
              <Text style={styles.botonTexto}>−</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.porcionesValor}>{porciones}</Text>

        <View style={styles.topShadow}>
          <View style={styles.bottomShadow}>
            <TouchableOpacity
              activeOpacity={0.7}
              style={styles.boton}
              onPress={() => setPorciones((p) => p + 1)}
            >
              <Text style={styles.botonTexto}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
        <Text style={styles.baseTexto}>(base: {receta.porciones_base})</Text>
      </View>

      <Text style={styles.seccionTitulo}>Ingredientes</Text>
      <View style={styles.listaContainer}>
        {(ingredientesEscalados ?? receta.ingredientes).map((ing, i) => (
          <Text key={i} style={styles.ingrediente}>
            • {"cantidad" in ing ? ing.cantidad : ing.cantidad_base} {ing.unidad ?? ""} {ing.nombre}
          </Text>
        ))}
      </View>

      <Text style={styles.seccionTitulo}>Pasos</Text>
      <View style={styles.listaContainer}>
        {receta.pasos.map((paso) => (
          <Text key={paso.id} style={styles.paso}>
            <Text style={styles.pasoNumero}>{paso.orden}.</Text> {paso.texto}
            {paso.tiempo_estimado ? ` (~${paso.tiempo_estimado} min)` : ""}
          </Text>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, padding: 25, backgroundColor: "#F0F3F8" },
  centro: { flex: 1, justifyContent: "center", backgroundColor: "#F0F3F8" },
  descripcion: { fontSize: 16, color: "#718096", marginBottom: 25, fontStyle: "italic", textAlign: "center" },
  selectorFila: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 35,
    gap: 15,
  },
  selectorLabel: { fontSize: 18, fontWeight: "600", color: "#2D3748" },
  topShadow: {
    shadowColor: '#FFFFFF',
    shadowOffset: { width: -4, height: -4 },
    shadowOpacity: 1,
    shadowRadius: 5,
    borderRadius: 20,
    backgroundColor: "#F0F3F8",
    elevation: 2,
  },
  bottomShadow: {
    shadowColor: '#C4D0E0',
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.8,
    shadowRadius: 5,
    borderRadius: 20,
    backgroundColor: "#F0F3F8",
  },
  boton: {
    backgroundColor: "#F0F3F8",
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  botonTexto: { color: "#FF6B6B", fontSize: 24, fontWeight: "700" },
  porcionesValor: { fontSize: 24, fontWeight: "700", color: "#2D3748", minWidth: 30, textAlign: "center" },
  baseTexto: { fontSize: 13, color: "#A0AABF", marginLeft: 6 },
  seccionTitulo: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#2D3748",
    marginTop: 10,
    marginBottom: 15,
  },
  listaContainer: {
    backgroundColor: "#F0F3F8",
    borderRadius: 15,
    padding: 20,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: "#FFFFFF", // Faking inner shadow / bevel
    borderBottomColor: "#D1D9E6",
    borderRightColor: "#D1D9E6",
  },
  ingrediente: { fontSize: 16, marginBottom: 12, color: "#4A5568" },
  paso: { fontSize: 16, marginBottom: 16, lineHeight: 24, color: "#4A5568" },
  pasoNumero: { fontWeight: "bold", color: "#FF6B6B" },
});
