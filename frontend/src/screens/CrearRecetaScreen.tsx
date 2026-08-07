import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, Alert } from "react-native";
import { Feather } from "@expo/vector-icons";
import NeumorphicInput from "../components/NeumorphicInput";
import NeumorphicButton from "../components/NeumorphicButton";
import { api, Categoria } from "../api/client";
import { useNavigation } from "@react-navigation/native";

const BG = "#F0F3F8";
const ACCENT = "#FF6B6B";
const DARK = "#2D3748";
const MUTED = "#A0AABF";

export default function CrearRecetaScreen() {
  const navigation = useNavigation();
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  
  // Receta Base
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [porciones, setPorciones] = useState("4");
  const [tiempoPrep, setTiempoPrep] = useState("");
  const [tiempoCoccion, setTiempoCoccion] = useState("");
  const [dificultad, setDificultad] = useState<"Fácil" | "Media" | "Difícil">("Fácil");
  const [categoriaId, setCategoriaId] = useState<number | null>(null);

  // Ingredientes
  const [ingredientes, setIngredientes] = useState([{ nombre: "", cantidad: "", unidad: "" }]);

  // Pasos
  const [pasos, setPasos] = useState([{ texto: "", tiempo: "" }]);

  useEffect(() => {
    api.getCategorias().then(cats => {
      // Filtrar para mostrar solo subcategorías si las hay
      const hojas = cats.filter(c => c.categoria_padre_id !== null || !cats.some(o => o.categoria_padre_id === c.id));
      setCategorias(hojas.length ? hojas : cats);
    });
  }, []);

  const addIngrediente = () => setIngredientes([...ingredientes, { nombre: "", cantidad: "", unidad: "" }]);
  const updateIngrediente = (index: number, field: string, value: string) => {
    const newIng = [...ingredientes];
    newIng[index] = { ...newIng[index], [field]: value };
    setIngredientes(newIng);
  };
  const removeIngrediente = (index: number) => {
    if (ingredientes.length > 1) {
      setIngredientes(ingredientes.filter((_, i) => i !== index));
    }
  };

  const addPaso = () => setPasos([...pasos, { texto: "", tiempo: "" }]);
  const updatePaso = (index: number, field: string, value: string) => {
    const newPasos = [...pasos];
    newPasos[index] = { ...newPasos[index], [field]: value };
    setPasos(newPasos);
  };
  const removePaso = (index: number) => {
    if (pasos.length > 1) {
      setPasos(pasos.filter((_, i) => i !== index));
    }
  };

  const handleGuardar = () => {
    if (!nombre || !categoriaId || !descripcion) {
      Alert.alert("Campos requeridos", "Por favor completa el nombre, la categoría y la descripción.");
      return;
    }
    
    // Aquí iría el POST a la API (api.crearReceta)
    // api.crearReceta({...})
    
    Alert.alert("¡Éxito!", "Tu receta ha sido creada exitosamente.", [
      { text: "Ok", onPress: () => navigation.goBack() }
    ]);
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Feather name="chevron-left" size={28} color={ACCENT} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nueva Receta</Text>
        <View style={{ width: 48 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Detalles Básicos</Text>
          <NeumorphicInput placeholder="Nombre de la receta" value={nombre} onChangeText={setNombre} />
          <NeumorphicInput placeholder="Descripción breve" value={descripcion} onChangeText={setDescripcion} multiline style={{ height: 80 }} />
          
          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 10 }}>
              <NeumorphicInput placeholder="Porciones (ej. 4)" value={porciones} onChangeText={setPorciones} keyboardType="numeric" />
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <NeumorphicInput placeholder="Prep. (min)" value={tiempoPrep} onChangeText={setTiempoPrep} keyboardType="numeric" />
            </View>
          </View>
          <View style={{ flex: 1 }}>
            <NeumorphicInput placeholder="Cocción (min)" value={tiempoCoccion} onChangeText={setTiempoCoccion} keyboardType="numeric" />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Categoría</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pillsScroll}>
            {categorias.map(cat => (
              <TouchableOpacity
                key={cat.id}
                style={[styles.pill, categoriaId === cat.id && styles.pillActive]}
                onPress={() => setCategoriaId(cat.id)}
              >
                <Text style={[styles.pillText, categoriaId === cat.id && styles.pillTextActive]}>{cat.nombre}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Dificultad</Text>
          <View style={styles.pillsScroll}>
            {["Fácil", "Media", "Difícil"].map(dif => (
              <TouchableOpacity
                key={dif}
                style={[styles.pill, dificultad === dif && styles.pillActive, { marginRight: 15 }]}
                onPress={() => setDificultad(dif as any)}
              >
                <Text style={[styles.pillText, dificultad === dif && styles.pillTextActive]}>{dif}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Ingredientes</Text>
            <TouchableOpacity onPress={addIngrediente}><Feather name="plus-circle" size={24} color={ACCENT} /></TouchableOpacity>
          </View>
          {ingredientes.map((ing, i) => (
            <View key={i} style={styles.dynamicRowContainer}>
              <View style={styles.dynamicRow}>
                <View style={{ flex: 2 }}><NeumorphicInput placeholder="Nombre" value={ing.nombre} onChangeText={v => updateIngrediente(i, "nombre", v)} /></View>
                <View style={{ flex: 1, marginHorizontal: 8 }}><NeumorphicInput placeholder="Cant." value={ing.cantidad} onChangeText={v => updateIngrediente(i, "cantidad", v)} keyboardType="numeric" /></View>
                <View style={{ flex: 1 }}><NeumorphicInput placeholder="Unidad" value={ing.unidad} onChangeText={v => updateIngrediente(i, "unidad", v)} /></View>
              </View>
              {ingredientes.length > 1 && (
                <TouchableOpacity onPress={() => removeIngrediente(i)} style={styles.deleteBtn}><Feather name="trash-2" size={20} color="#FF6B6B" /></TouchableOpacity>
              )}
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Pasos</Text>
            <TouchableOpacity onPress={addPaso}><Feather name="plus-circle" size={24} color={ACCENT} /></TouchableOpacity>
          </View>
          {pasos.map((paso, i) => (
            <View key={i} style={styles.dynamicRowContainerVertical}>
              <Text style={styles.pasoLabel}>Paso {i + 1}</Text>
              <NeumorphicInput placeholder="Instrucciones del paso..." value={paso.texto} onChangeText={v => updatePaso(i, "texto", v)} multiline style={{ height: 60 }} />
              <NeumorphicInput placeholder="Tiempo estimado (min, opcional)" value={paso.tiempo} onChangeText={v => updatePaso(i, "tiempo", v)} keyboardType="numeric" />
              {pasos.length > 1 && (
                <TouchableOpacity onPress={() => removePaso(i)} style={styles.deleteBtnRight}><Text style={{ color: "#FF6B6B", fontWeight: "bold" }}>Eliminar Paso</Text></TouchableOpacity>
              )}
            </View>
          ))}
        </View>

        <View style={{ paddingBottom: 40, marginTop: 10 }}>
          <NeumorphicButton title="Publicar Receta" primary onPress={handleGuardar} />
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingTop: Platform.OS === "ios" ? 50 : 30, paddingHorizontal: 20, paddingBottom: 15 },
  backBtn: { width: 48, height: 48, borderRadius: 24, backgroundColor: BG, justifyContent: "center", alignItems: "center", shadowColor: "#C4D0E0", shadowOffset: { width: 4, height: 4 }, shadowOpacity: 0.8, shadowRadius: 5, elevation: 4 },
  headerTitle: { fontSize: 20, fontWeight: "bold", color: DARK },
  scroll: { paddingHorizontal: 20, paddingTop: 10 },
  section: { marginBottom: 30 },
  sectionTitle: { fontSize: 18, fontWeight: "bold", color: DARK, marginBottom: 15 },
  sectionHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 15 },
  row: { flexDirection: "row", justifyContent: "space-between" },
  pillsScroll: { flexDirection: "row" },
  pill: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, backgroundColor: BG, borderWidth: 1, borderColor: "#D1D9E6", marginRight: 10 },
  pillActive: { backgroundColor: ACCENT, borderColor: ACCENT },
  pillText: { color: MUTED, fontWeight: "600" },
  pillTextActive: { color: "#FFF" },
  dynamicRowContainer: { marginBottom: 10 },
  dynamicRow: { flexDirection: "row", alignItems: "flex-start" },
  deleteBtn: { position: "absolute", right: -5, top: 15, padding: 5 },
  dynamicRowContainerVertical: { marginBottom: 20, paddingBottom: 15, borderBottomWidth: 1, borderBottomColor: "#D1D9E6" },
  pasoLabel: { fontWeight: "bold", color: ACCENT, marginBottom: 10 },
  deleteBtnRight: { alignSelf: "flex-end", marginTop: -5 },
});
