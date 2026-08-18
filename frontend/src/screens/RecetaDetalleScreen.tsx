import React, { useEffect, useState } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator, ImageBackground,
  Dimensions, Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { api, Receta, IngredienteEscalado, Paso } from "../api/client";
import { getSourceParaReceta } from "../api/foodImages";
import { useAuth } from "../context/AuthContext";

const BG = "#F0F3F8";
const ACCENT = "#FF6B6B";
const DARK = "#2D3748";
const MUTED = "#A0AABF";
const { width } = Dimensions.get("window");

export default function RecetaDetalleScreen({ route, navigation }: any) {
  const { recetaId }: { recetaId: number } = route.params;
  const [receta, setReceta] = useState<Receta | null>(null);
  const [porciones, setPorciones] = useState<number>(4);
  const [ingredientesEscalados, setIngredientesEscalados] = useState<IngredienteEscalado[] | null>(null);
  const [cargando, setCargando] = useState(true);
  const { usuario } = useAuth();

  // Estados para checklists interactivos
  const [ingChecked, setIngChecked] = useState<{ [key: number]: boolean }>({});
  const [pasosChecked, setPasosChecked] = useState<{ [key: number]: boolean }>({});

  useEffect(() => {
    api.getReceta(recetaId)
      .then((r) => {
        setReceta(r);
        setPorciones(r.porciones_base);
        navigation.setOptions({ 
          title: "", 
          headerTransparent: true, 
          headerTintColor: "#FFF",
        });
      })
      .catch((err) => console.error("Error fetching receta:", err))
      .finally(() => setCargando(false));
  }, [recetaId, usuario]);

  useEffect(() => {
    if (!receta) return;
    api.escalarReceta(receta.id, porciones)
      .then((res) => setIngredientesEscalados(res.ingredientes))
      .catch((err) => console.error("Error escalando receta:", err));
  }, [porciones, receta]);

  const toggleIngrediente = (index: number) => {
    setIngChecked(prev => ({ ...prev, [index]: !prev[index] }));
  };

  const togglePaso = (id: number) => {
    setPasosChecked(prev => ({ ...prev, [id]: !prev[id] }));
  };

  if (cargando || !receta) return <ActivityIndicator style={styles.centro} size="large" color={ACCENT} />;

  const tiempoTotal = (receta.tiempo_preparacion ?? 0) + (receta.tiempo_coccion ?? 0);
  const infoData = ingredientesEscalados ?? receta.ingredientes;

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
        {/* ── HERO IMAGE ── */}
        <ImageBackground
          source={getSourceParaReceta(receta)}
          style={styles.heroImg}
        >
          <LinearGradient
            colors={["rgba(0,0,0,0.5)", "transparent", "rgba(240,243,248,1)"]}
            style={styles.heroGradient}
          />
          
        </ImageBackground>

        <View style={styles.content}>
          {/* ── TÍTULO Y DESCRIPCIÓN ── */}
          <Text style={styles.titulo}>{receta.nombre}</Text>
          {receta.descripcion && <Text style={styles.descripcion}>{receta.descripcion}</Text>}

          {/* ── TARJETA DE INFORMACIÓN Y PORCIONES (Unificada) ── */}
          <View style={styles.infoCard}>
            <View style={styles.infoCol}>
              <Feather name="clock" size={22} color={MUTED} />
              <Text style={styles.infoVal}>{tiempoTotal > 0 ? `${tiempoTotal} min` : "--"}</Text>
              <Text style={styles.infoLabel}>Tiempo</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoCol}>
              <Feather name="bar-chart-2" size={22} color={MUTED} />
              <Text style={styles.infoVal}>{receta.dificultad || "--"}</Text>
              <Text style={styles.infoLabel}>Dificultad</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoCol}>
              <View style={styles.porcionesControl}>
                <TouchableOpacity onPress={() => setPorciones(p => Math.max(1, p - 1))} style={styles.btnPorcion}>
                  <Feather name="minus" size={16} color={ACCENT} />
                </TouchableOpacity>
                <Text style={styles.infoVal}>{porciones}</Text>
                <TouchableOpacity onPress={() => setPorciones(p => p + 1)} style={styles.btnPorcion}>
                  <Feather name="plus" size={16} color={ACCENT} />
                </TouchableOpacity>
              </View>
              <Text style={styles.infoLabel}>Porciones</Text>
            </View>
          </View>

          {/* ── CHECKLIST DE INGREDIENTES ── */}
          <Text style={styles.seccionTitulo}>Ingredientes</Text>
          <View style={styles.cardSuave}>
            {infoData.map((ing, i) => {
              const isChecked = ingChecked[i];
              const cant = "cantidad" in ing ? ing.cantidad : ing.cantidad_base;
              return (
                <TouchableOpacity
                  key={i}
                  activeOpacity={0.7}
                  style={[styles.checkRow, i < infoData.length - 1 && styles.checkBorder]}
                  onPress={() => toggleIngrediente(i)}
                >
                  <Feather
                    name={isChecked ? "check-square" : "square"}
                    size={22}
                    color={isChecked ? ACCENT : MUTED}
                  />
                  <Text style={[styles.ingredienteTexto, isChecked && styles.textoTachado]}>
                    <Text style={styles.ingredienteBold}>{cant} {ing.unidad ?? ""}</Text> {ing.nombre}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* ── CHECKLIST DE PASOS (Tarjetas individuales) ── */}
          <Text style={styles.seccionTitulo}>Preparación</Text>
          {receta.pasos && receta.pasos.length > 0 ? (
            receta.pasos.map((paso) => {
              const isChecked = pasosChecked[paso.id];
              return (
                <TouchableOpacity
                  key={paso.id}
                  activeOpacity={0.8}
                  style={[styles.pasoCard, isChecked && styles.pasoCardChecked]}
                  onPress={() => togglePaso(paso.id)}
                >
                  <View style={styles.pasoHeader}>
                    <View style={[styles.pasoCirculo, isChecked && { backgroundColor: ACCENT }]}>
                      <Text style={[styles.pasoNumero, isChecked && { color: "#FFF" }]}>{paso.orden}</Text>
                    </View>
                    <Feather
                      name={isChecked ? "check-circle" : "circle"}
                      size={24}
                      color={isChecked ? ACCENT : MUTED}
                    />
                  </View>
                  <Text style={[styles.pasoTexto, isChecked && styles.textoTachado]}>{paso.texto}</Text>
                  {paso.tiempo_estimado ? (
                    <View style={styles.pasoReloj}>
                      <Feather name="clock" size={12} color={MUTED} />
                      <Text style={styles.pasoRelojTexto}>{paso.tiempo_estimado} min</Text>
                    </View>
                  ) : null}
                </TouchableOpacity>
              );
            })
          ) : (
            <View style={styles.cardSuave}>
              <Text style={styles.placeholderText}>No hay pasos detallados para esta receta.</Text>
            </View>
          )}

          <View style={{ height: 40 }} />
        </View>
      </ScrollView>

      {/* Botón Flotante de Edición */}
      {usuario?.id === receta.autor_id && (
        <TouchableOpacity 
          style={styles.editHeroBtn}
          activeOpacity={0.8}
          onPress={() => navigation.navigate("CrearReceta", { recetaAEditar: receta })}
        >
          <Feather name="edit-2" size={22} color="#FFF" />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  centro: { flex: 1, justifyContent: "center", backgroundColor: BG },
  
  // Hero Image
  heroImg: { width: "100%", height: 320 },
  heroGradient: { flex: 1, justifyContent: "flex-end" },
  editHeroBtn: {
    position: "absolute", top: Platform.OS === "ios" ? 50 : 30, right: 20,
    backgroundColor: "rgba(0,0,0,0.5)", width: 44, height: 44, borderRadius: 22,
    justifyContent: "center", alignItems: "center", zIndex: 10,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.4, shadowRadius: 4, elevation: 5,
  },
  
  content: { paddingHorizontal: 20, marginTop: -20 },
  
  titulo: { fontSize: 28, fontWeight: "900", color: DARK, letterSpacing: -0.5, marginBottom: 8 },
  descripcion: { fontSize: 15, color: MUTED, lineHeight: 22, marginBottom: 24 },

  // Info Card (Neumorphic unificado)
  infoCard: {
    flexDirection: "row", backgroundColor: BG, borderRadius: 20,
    paddingVertical: 18, paddingHorizontal: 10, marginBottom: 30,
    shadowColor: "#C4D0E0", shadowOffset: { width: 6, height: 6 },
    shadowOpacity: 0.6, shadowRadius: 10, elevation: 4,
  },
  infoCol: { flex: 1, alignItems: "center", justifyContent: "center", gap: 6 },
  divider: { width: 1, backgroundColor: "#D1D9E6", height: "70%", alignSelf: "center" },
  infoVal: { fontSize: 16, fontWeight: "800", color: DARK },
  infoLabel: { fontSize: 12, color: MUTED, fontWeight: "600" },
  
  // Control de porciones dentro de la infoCard
  porcionesControl: { flexDirection: "row", alignItems: "center", gap: 12 },
  btnPorcion: {
    backgroundColor: "rgba(255,107,107,0.1)",
    borderRadius: 8, padding: 4,
  },

  seccionTitulo: { fontSize: 22, fontWeight: "800", color: DARK, marginBottom: 16, letterSpacing: -0.3 },
  
  // Checklist Ingredientes
  cardSuave: {
    backgroundColor: BG, borderRadius: 18, padding: 10, marginBottom: 30,
    shadowColor: "#C4D0E0", shadowOffset: { width: 4, height: 6 },
    shadowOpacity: 0.5, shadowRadius: 8, elevation: 3,
  },
  checkRow: { flexDirection: "row", alignItems: "center", paddingVertical: 14, paddingHorizontal: 10, gap: 14 },
  checkBorder: { borderBottomWidth: 1, borderBottomColor: "rgba(209, 217, 230, 0.4)" },
  ingredienteTexto: { flex: 1, fontSize: 15, color: DARK, lineHeight: 22 },
  ingredienteBold: { fontWeight: "700" },
  textoTachado: { textDecorationLine: "line-through", color: MUTED },

  // Checklist Pasos (Tarjetas separadas)
  pasoCard: {
    backgroundColor: BG, borderRadius: 18, padding: 18, marginBottom: 14,
    shadowColor: "#C4D0E0", shadowOffset: { width: 3, height: 5 },
    shadowOpacity: 0.4, shadowRadius: 6, elevation: 2,
  },
  pasoCardChecked: { opacity: 0.7, transform: [{ scale: 0.98 }] },
  pasoHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  pasoCirculo: {
    width: 28, height: 28, borderRadius: 14, backgroundColor: "rgba(255,107,107,0.15)",
    justifyContent: "center", alignItems: "center",
  },
  pasoNumero: { fontSize: 14, fontWeight: "800", color: ACCENT },
  pasoTexto: { fontSize: 15, color: DARK, lineHeight: 24 },
  pasoReloj: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 12 },
  pasoRelojTexto: { fontSize: 12, color: MUTED, fontWeight: "600" },

  placeholderText: { padding: 20, textAlign: "center", color: MUTED, fontStyle: "italic" },
});
