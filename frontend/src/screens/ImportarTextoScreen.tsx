import React, { useState } from "react";
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, Alert, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons";
import NeumorphicInput from "../components/NeumorphicInput";
import NeumorphicButton from "../components/NeumorphicButton";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { authFetch } from "../context/AuthContext";

type RootParamList = {
  CrearReceta: { recetaImportada?: any };
  [key: string]: any;
};

const BG = "#F0F3F8";

const ACCENT = "#FF6B6B";
const DARK = "#2D3748";
const MUTED = "#A0AABF";

export default function ImportarTextoScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootParamList>>();
  const [texto, setTexto] = useState("");
  const [procesando, setProcesando] = useState(false);

  const handleProcesar = async () => {
    if (!texto.trim()) {
      Alert.alert("Atención", "Por favor pegá el texto de la receta.");
      return;
    }

    setProcesando(true);
    try {
      const res = await authFetch("/recetas/parse-text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texto }),
      });

      if (!res.ok) throw new Error("Error del servidor al procesar el texto");
      
      const recetaExtraida = await res.json();
      
      // Navegamos a CrearReceta pasandole los datos precargados
      navigation.replace("CrearReceta", { recetaImportada: recetaExtraida });

    } catch (error: any) {
      Alert.alert("Error", "No se pudo procesar el texto: " + error.message);
    } finally {
      setProcesando(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Feather name="chevron-left" size={28} color={ACCENT} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Importar Texto</Text>
        <View style={{ width: 48 }} />
      </View>

      <View style={styles.content}>
        <Text style={styles.subtitle}>
          Pegá abajo la receta completa. Nuestro motor heurístico intentará separar los ingredientes y los pasos automáticamente.
        </Text>

        <NeumorphicInput
          placeholder="Ej: Torta de chocolate\nIngredientes:\n2 tazas de harina..."
          value={texto}
          onChangeText={setTexto}
          multiline
          style={{ flex: 1, minHeight: 200, textAlignVertical: "top", paddingTop: 15 }}
        />

        <View style={{ marginTop: 20 }}>
          <NeumorphicButton 
            title={procesando ? "Procesando..." : "Mágicamente Estructurar"} 
            primary 
            onPress={handleProcesar} 
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  header: { 
    flexDirection: "row", alignItems: "center", justifyContent: "space-between", 
    paddingTop: Platform.OS === "ios" ? 50 : 30, paddingHorizontal: 20, paddingBottom: 15 
  },
  backBtn: { 
    width: 48, height: 48, borderRadius: 24, backgroundColor: BG, 
    justifyContent: "center", alignItems: "center", 
    shadowColor: "#C4D0E0", shadowOffset: { width: 4, height: 4 }, shadowOpacity: 0.8, shadowRadius: 5, elevation: 4 
  },
  headerTitle: { fontSize: 20, fontWeight: "bold", color: DARK },
  content: { flex: 1, padding: 20 },
  subtitle: { fontSize: 15, color: MUTED, lineHeight: 22, marginBottom: 20 },
});
