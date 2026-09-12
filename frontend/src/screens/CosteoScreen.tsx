import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Modal,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import {
  LedgerData,
  ProductItem,
  PurchaseCategory,
  ConversionResult,
} from "../types/ledger";
import {
  loadLedger,
  saveLedger,
  costOf,
  costeo,
  categorize,
  parseFreeform,
  handleConvert,
  COMMON_INGREDIENTS_CHIPS,
} from "../services/ledgerService";

const BG = "#F0F3F8";
const CARD_BG = "#FFFFFF";
const ACCENT = "#FF6B6B";
const SUCCESS = "#2ECC71";
const DARK = "#2D3748";
const MUTED = "#A0AABF";
const BORDER = "#E2E8F0";

type TabOption = "resumen" | "compras" | "ventas" | "productos" | "conversor";

export default function CosteoScreen() {
  const [activeTab, setActiveTab] = useState<TabOption>("resumen");
  const [loading, setLoading] = useState(true);
  const [ledger, setLedger] = useState<LedgerData>({
    products: [],
    purchases: [],
    sales: [],
  });

  // ---- Formulario de Compras ----
  const [purchaseName, setPurchaseName] = useState("");
  const [purchaseAmount, setPurchaseAmount] = useState("");
  const [purchaseCategory, setPurchaseCategory] = useState<PurchaseCategory>("Insumos");
  const [purchaseAssignedTo, setPurchaseAssignedTo] = useState("General");
  const [freeformText, setFreeformText] = useState("");
  const [isFreeformMode, setIsFreeformMode] = useState(false);

  // ---- Formulario de Ventas ----
  const [saleProduct, setSaleProduct] = useState("");
  const [saleQty, setSaleQty] = useState("");
  const [salePrice, setSalePrice] = useState("");

  // ---- Conversor rápido de tandas ----
  const [convertQuery, setConvertQuery] = useState("Voy a hacer 30 conchas");
  const [conversionResult, setConversionResult] = useState<ConversionResult | null>(null);

  // ---- Modal Agregar/Editar Pan & Ingredientes ----
  const [modalPanVisible, setModalPanVisible] = useState(false);
  const [newPanName, setNewPanName] = useState("");
  const [newPanYield, setNewPanYield] = useState("20");
  const [newPanMargin, setNewPanMargin] = useState("45");
  const [selectedPanIdForRecipe, setSelectedPanIdForRecipe] = useState<string | null>(null);
  const [newIngName, setNewIngName] = useState("");
  const [newIngAmount, setNewIngAmount] = useState("");
  const [newIngUnit, setNewIngUnit] = useState("g");

  // Carga reactiva de datos
  const reloadData = useCallback(async () => {
    try {
      const data = await loadLedger();
      setLedger(data);
      if (data.products.length > 0 && !saleProduct) {
        setSaleProduct(data.products[0].name);
        const costReport = costeo(data.products[0], data);
        setSalePrice(costReport.suggestedPrice.toFixed(1));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [saleProduct]);

  useFocusEffect(
    useCallback(() => {
      reloadData();
    }, [reloadData])
  );

  // Helper para persistir cambios y refrescar estado
  const persistAndRefresh = async (updated: LedgerData) => {
    setLedger(updated);
    await saveLedger(updated);
  };

  // 1. Manejo de Compras Manuales
  const handleAddPurchaseManual = async () => {
    const amount = parseFloat(purchaseAmount);
    if (!purchaseName.trim() || isNaN(amount) || amount <= 0) {
      Alert.alert("Dato inválido", "Por favor ingresá un nombre y un monto válido.");
      return;
    }

    const newPurchase = {
      id: `pur-${Date.now()}`,
      name: purchaseName.trim(),
      category: purchaseCategory,
      amount,
      assignedTo: purchaseAssignedTo,
      date: new Date().toISOString(),
    };

    const updated = {
      ...ledger,
      purchases: [newPurchase, ...ledger.purchases],
    };

    await persistAndRefresh(updated);
    setPurchaseName("");
    setPurchaseAmount("");
    Alert.alert("¡Guardado!", `Compra de $${amount} registrada.`);
  };

  // 2. Manejo de Compras Batch / Texto Libre
  const handleAddPurchaseFreeform = async () => {
    if (!freeformText.trim()) return;
    const parsed = parseFreeform(freeformText, purchaseAssignedTo);
    if (parsed.length === 0) {
      Alert.alert(
        "Sin datos detectados",
        "Formato sugerido: 'harina 200, azúcar 80, gas 350'"
      );
      return;
    }

    const updated = {
      ...ledger,
      purchases: [...parsed, ...ledger.purchases],
    };

    await persistAndRefresh(updated);
    setFreeformText("");
    setIsFreeformMode(false);
    Alert.alert("¡Compras cargadas!", `Se agregaron ${parsed.length} compras automáticamente.`);
  };

  const handleDeletePurchase = (id: string) => {
    Alert.alert("Eliminar gasto", "¿Querés borrar esta compra?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Borrar",
        style: "destructive",
        onPress: async () => {
          const updated = {
            ...ledger,
            purchases: ledger.purchases.filter((p) => p.id !== id),
          };
          await persistAndRefresh(updated);
        },
      },
    ]);
  };

  // 3. Manejo de Ventas
  const handleSelectSaleProduct = (prodName: string) => {
    setSaleProduct(prodName);
    const prod = ledger.products.find((p) => p.name.toLowerCase() === prodName.toLowerCase());
    if (prod) {
      const c = costeo(prod, ledger);
      setSalePrice(c.suggestedPrice.toFixed(1));
    }
  };

  const handleAddSale = async () => {
    const qty = parseInt(saleQty, 10);
    const price = parseFloat(salePrice);
    if (!saleProduct || isNaN(qty) || qty <= 0 || isNaN(price) || price <= 0) {
      Alert.alert("Dato inválido", "Ingresá un pan, una cantidad y un precio válido.");
      return;
    }

    const newSale = {
      id: `sal-${Date.now()}`,
      product: saleProduct,
      qty,
      price,
      date: new Date().toISOString(),
    };

    const updated = {
      ...ledger,
      sales: [newSale, ...ledger.sales],
    };

    await persistAndRefresh(updated);
    setSaleQty("");
    Alert.alert("¡Venta Registrada!", `${qty}x ${saleProduct} por $${(qty * price).toFixed(1)}`);
  };

  const handleDeleteSale = (id: string) => {
    Alert.alert("Eliminar venta", "¿Querés borrar este registro?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Borrar",
        style: "destructive",
        onPress: async () => {
          const updated = {
            ...ledger,
            sales: ledger.sales.filter((s) => s.id !== id),
          };
          await persistAndRefresh(updated);
        },
      },
    ]);
  };

  // 4. Conversor rápido
  const handleRunConversion = () => {
    const res = handleConvert(convertQuery, ledger.products, ledger);
    if (!res) {
      Alert.alert(
        "No se pudo interpretar",
        "Probá escribiendo una cantidad y el nombre de un pan (ej: 'Voy a hacer 40 conchas' o '50 bolillos')."
      );
      return;
    }
    setConversionResult(res);
  };

  // 5. Gestión de Productos y Recetas
  const handleSaveNewProduct = async () => {
    if (!newPanName.trim()) {
      Alert.alert("Error", "Ingresá el nombre del pan.");
      return;
    }
    const yieldPieces = parseInt(newPanYield, 10) || 20;
    const targetMargin = (parseFloat(newPanMargin) || 45) / 100;

    const newProd: ProductItem = {
      id: `prod-${Date.now()}`,
      name: newPanName.trim(),
      yieldPieces,
      targetMargin,
      ingredients: [],
    };

    const updated = {
      ...ledger,
      products: [...ledger.products, newProd],
    };

    await persistAndRefresh(updated);
    setNewPanName("");
    setModalPanVisible(false);
  };

  const handleAddIngredientToProduct = async () => {
    if (!selectedPanIdForRecipe || !newIngName.trim() || !newIngAmount) return;
    const amount = parseFloat(newIngAmount);
    if (isNaN(amount) || amount <= 0) return;

    const updatedProducts = ledger.products.map((p) => {
      if (p.id === selectedPanIdForRecipe) {
        return {
          ...p,
          ingredients: [
            ...(p.ingredients || []),
            {
              id: `ing-${Date.now()}`,
              name: newIngName.trim(),
              amount,
              unit: newIngUnit.trim() || "g",
            },
          ],
        };
      }
      return p;
    });

    await persistAndRefresh({ ...ledger, products: updatedProducts });
    setNewIngName("");
    setNewIngAmount("");
  };

  const handleDeleteIngredient = async (productId: string, ingredientId: string) => {
    const updatedProducts = ledger.products.map((p) => {
      if (p.id === productId) {
        return {
          ...p,
          ingredients: p.ingredients.filter((i) => i.id !== ingredientId),
        };
      }
      return p;
    });
    await persistAndRefresh({ ...ledger, products: updatedProducts });
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={ACCENT} />
      </View>
    );
  }

  // Cálculos globales de resumen
  const totalCompras = ledger.purchases.reduce((sum, p) => sum + p.amount, 0);
  const totalVentas = ledger.sales.reduce((sum, s) => sum + s.qty * s.price, 0);
  const balanceNeto = totalVentas - totalCompras;
  const costings = ledger.products.map((p) => costeo(p, ledger));

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Panadería & Costeo</Text>
          <Text style={styles.headerSubtitle}>
            Control de insumos, ventas y rendimiento por pieza
          </Text>
        </View>
      </View>

      {/* Segmented Control Bar */}
      <View style={styles.tabBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabScroll}>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === "resumen" && styles.tabButtonActive]}
            onPress={() => setActiveTab("resumen")}
          >
            <Feather name="pie-chart" size={15} color={activeTab === "resumen" ? "#fff" : DARK} />
            <Text style={[styles.tabText, activeTab === "resumen" && styles.tabTextActive]}>Resumen</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabButton, activeTab === "compras" && styles.tabButtonActive]}
            onPress={() => setActiveTab("compras")}
          >
            <Feather name="shopping-cart" size={15} color={activeTab === "compras" ? "#fff" : DARK} />
            <Text style={[styles.tabText, activeTab === "compras" && styles.tabTextActive]}>Compras</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabButton, activeTab === "ventas" && styles.tabButtonActive]}
            onPress={() => setActiveTab("ventas")}
          >
            <Feather name="dollar-sign" size={15} color={activeTab === "ventas" ? "#fff" : DARK} />
            <Text style={[styles.tabText, activeTab === "ventas" && styles.tabTextActive]}>Ventas</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabButton, activeTab === "productos" && styles.tabButtonActive]}
            onPress={() => setActiveTab("productos")}
          >
            <Feather name="box" size={15} color={activeTab === "productos" ? "#fff" : DARK} />
            <Text style={[styles.tabText, activeTab === "productos" && styles.tabTextActive]}>Panes & Recetas</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabButton, activeTab === "conversor" && styles.tabButtonActive]}
            onPress={() => setActiveTab("conversor")}
          >
            <Feather name="zap" size={15} color={activeTab === "conversor" ? "#fff" : DARK} />
            <Text style={[styles.tabText, activeTab === "conversor" && styles.tabTextActive]}>Conversor</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Main Content Area */}
      <ScrollView contentContainerStyle={styles.contentContainer}>
        {/* ================= VISTA 1: RESUMEN ================= */}
        {activeTab === "resumen" && (
          <View style={styles.section}>
            {/* KPI Cards */}
            <View style={styles.kpiRow}>
              <View style={[styles.kpiCard, { borderColor: "#68D391" }]}>
                <Text style={styles.kpiLabel}>Total Ventas</Text>
                <Text style={[styles.kpiValue, { color: SUCCESS }]}>${totalVentas.toFixed(1)}</Text>
              </View>

              <View style={[styles.kpiCard, { borderColor: "#FC8181" }]}>
                <Text style={styles.kpiLabel}>Total Gastos</Text>
                <Text style={[styles.kpiValue, { color: ACCENT }]}>${totalCompras.toFixed(1)}</Text>
              </View>

              <View style={[styles.kpiCard, { borderColor: "#63B3ED" }]}>
                <Text style={styles.kpiLabel}>Ganancia Neta</Text>
                <Text style={[styles.kpiValue, { color: balanceNeto >= 0 ? DARK : "#E53E3E" }]}>
                  ${balanceNeto.toFixed(1)}
                </Text>
              </View>
            </View>

            {/* Desglose por Pan */}
            <Text style={styles.sectionTitle}>Rentabilidad por Tipo de Pan</Text>
            {costings.map((c) => (
              <View key={c.productId} style={styles.card}>
                <View style={styles.cardHeaderRow}>
                  <Text style={styles.cardTitle}>{c.productName}</Text>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>Rinde {c.yieldPieces} pzas</Text>
                  </View>
                </View>

                <View style={styles.metricsGrid}>
                  <View style={styles.metricItem}>
                    <Text style={styles.metricLabel}>Costo total lote</Text>
                    <Text style={styles.metricVal}>${c.totalCost.toFixed(1)}</Text>
                    <Text style={styles.metricSub}>
                      (${c.ownPurchases.toFixed(0)} prop. + ${c.allocatedGeneral.toFixed(0)} gen.)
                    </Text>
                  </View>

                  <View style={styles.metricItem}>
                    <Text style={styles.metricLabel}>Costo x pieza</Text>
                    <Text style={styles.metricVal}>${c.costPerPiece.toFixed(2)}</Text>
                  </View>

                  <View style={styles.metricItem}>
                    <Text style={styles.metricLabel}>Precio sugerido</Text>
                    <Text style={[styles.metricVal, { color: SUCCESS }]}>
                      ${c.suggestedPrice.toFixed(2)}
                    </Text>
                    <Text style={styles.metricSub}>{(c.targetMargin * 100).toFixed(0)}% margen</Text>
                  </View>

                  <View style={styles.metricItem}>
                    <Text style={styles.metricLabel}>Ganancia x pieza</Text>
                    <Text style={[styles.metricVal, { color: SUCCESS }]}>
                      +${c.profitPerPiece.toFixed(2)}
                    </Text>
                  </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.cardFooterRow}>
                  <Text style={styles.footerNote}>
                    Vendidas: <Text style={{ fontWeight: "700", color: DARK }}>{c.unitsSold} pzas</Text>
                  </Text>
                  <Text style={styles.footerNote}>
                    Ganancia est.:{" "}
                    <Text style={{ fontWeight: "700", color: c.estimatedProfit >= 0 ? SUCCESS : "#E53E3E" }}>
                      ${c.estimatedProfit.toFixed(1)}
                    </Text>
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* ================= VISTA 2: COMPRAS ================= */}
        {activeTab === "compras" && (
          <View style={styles.section}>
            <View style={styles.card}>
              <View style={styles.modeToggleRow}>
                <TouchableOpacity
                  style={[styles.modeToggleBtn, !isFreeformMode && styles.modeToggleActive]}
                  onPress={() => setIsFreeformMode(false)}
                >
                  <Text style={[styles.modeToggleText, !isFreeformMode && styles.modeToggleTextActive]}>
                    Alta Manual
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.modeToggleBtn, isFreeformMode && styles.modeToggleActive]}
                  onPress={() => setIsFreeformMode(true)}
                >
                  <Text style={[styles.modeToggleText, isFreeformMode && styles.modeToggleTextActive]}>
                    Texto Corrido (Batch)
                  </Text>
                </TouchableOpacity>
              </View>

              {!isFreeformMode ? (
                <View>
                  {/* Chips rápidos */}
                  <Text style={styles.fieldLabel}>Atajos de insumos rápidos:</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsRow}>
                    {COMMON_INGREDIENTS_CHIPS.map((chip) => (
                      <TouchableOpacity
                        key={chip}
                        style={styles.chip}
                        onPress={() => {
                          setPurchaseName(chip);
                          setPurchaseCategory(categorize(chip));
                        }}
                      >
                        <Text style={styles.chipText}>{chip}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>

                  <Text style={styles.fieldLabel}>Nombre del gasto / ingrediente:</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Ej. Bulto de harina 25kg"
                    value={purchaseName}
                    onChangeText={(t) => {
                      setPurchaseName(t);
                      setPurchaseCategory(categorize(t));
                    }}
                  />

                  <View style={styles.rowInputs}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>Monto ($):</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="Ej. 250"
                        keyboardType="numeric"
                        value={purchaseAmount}
                        onChangeText={setPurchaseAmount}
                      />
                    </View>

                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={styles.fieldLabel}>Categoría:</Text>
                      <View style={styles.catPicker}>
                        {(["Insumos", "Empaque", "Servicios", "Otros"] as PurchaseCategory[]).map((c) => (
                          <TouchableOpacity
                            key={c}
                            style={[styles.miniCatBtn, purchaseCategory === c && styles.miniCatActive]}
                            onPress={() => setPurchaseCategory(c)}
                          >
                            <Text
                              style={[
                                styles.miniCatText,
                                purchaseCategory === c && styles.miniCatTextActive,
                              ]}
                            >
                              {c}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                  </View>

                  <Text style={styles.fieldLabel}>Asignar costo a:</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsRow}>
                    <TouchableOpacity
                      style={[styles.chip, purchaseAssignedTo === "General" && styles.chipActive]}
                      onPress={() => setPurchaseAssignedTo("General")}
                    >
                      <Text style={[styles.chipText, purchaseAssignedTo === "General" && styles.chipTextActive]}>
                        🌐 General (Prorrateado)
                      </Text>
                    </TouchableOpacity>
                    {ledger.products.map((p) => (
                      <TouchableOpacity
                        key={p.id}
                        style={[styles.chip, purchaseAssignedTo === p.name && styles.chipActive]}
                        onPress={() => setPurchaseAssignedTo(p.name)}
                      >
                        <Text style={[styles.chipText, purchaseAssignedTo === p.name && styles.chipTextActive]}>
                          🥖 {p.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>

                  <TouchableOpacity style={styles.primaryButton} onPress={handleAddPurchaseManual}>
                    <Feather name="plus" size={18} color="#fff" />
                    <Text style={styles.primaryButtonText}>Registrar Compra</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View>
                  <Text style={styles.fieldLabel}>Escribí varios gastos separados por coma:</Text>
                  <Text style={styles.helperText}>
                    Ej: "harina 200, azúcar 80, bolsas 60, gas 400"
                  </Text>
                  <TextInput
                    style={[styles.input, { height: 90, textAlignVertical: "top" }]}
                    multiline
                    placeholder="harina 250, azúcar 90, mantequilla 120"
                    value={freeformText}
                    onChangeText={setFreeformText}
                  />

                  <TouchableOpacity style={styles.primaryButton} onPress={handleAddPurchaseFreeform}>
                    <Feather name="check-circle" size={18} color="#fff" />
                    <Text style={styles.primaryButtonText}>Procesar Compras</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Listado de Compras */}
            <Text style={styles.sectionTitle}>Historial de Gastos ({ledger.purchases.length})</Text>
            {ledger.purchases.map((p) => (
              <View key={p.id} style={styles.listItem}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle}>{p.name}</Text>
                  <View style={styles.itemMetaRow}>
                    <View style={styles.miniTag}>
                      <Text style={styles.miniTagText}>{p.category}</Text>
                    </View>
                    <Text style={styles.itemMeta}>Asignado a: {p.assignedTo}</Text>
                  </View>
                </View>

                <Text style={styles.itemAmount}>${p.amount.toFixed(1)}</Text>

                <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDeletePurchase(p.id)}>
                  <Feather name="trash-2" size={16} color="#E53E3E" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* ================= VISTA 3: VENTAS ================= */}
        {activeTab === "ventas" && (
          <View style={styles.section}>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Registrar Venta de Pan</Text>

              <Text style={styles.fieldLabel}>Seleccionar Pan:</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsRow}>
                {ledger.products.map((p) => (
                  <TouchableOpacity
                    key={p.id}
                    style={[styles.chip, saleProduct === p.name && styles.chipActive]}
                    onPress={() => handleSelectSaleProduct(p.name)}
                  >
                    <Text style={[styles.chipText, saleProduct === p.name && styles.chipTextActive]}>
                      {p.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <View style={styles.rowInputs}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>Cantidad vendida:</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Ej. 12"
                    keyboardType="numeric"
                    value={saleQty}
                    onChangeText={setSaleQty}
                  />
                </View>

                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={styles.fieldLabel}>Precio unitario ($):</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="15.0"
                    keyboardType="numeric"
                    value={salePrice}
                    onChangeText={setSalePrice}
                  />
                </View>
              </View>

              {saleQty && salePrice && (
                <View style={styles.calcPreview}>
                  <Text style={styles.calcText}>
                    Total a cobrar:{" "}
                    <Text style={{ fontWeight: "800", color: SUCCESS }}>
                      ${(parseInt(saleQty || "0", 10) * parseFloat(salePrice || "0")).toFixed(1)}
                    </Text>
                  </Text>
                </View>
              )}

              <TouchableOpacity style={styles.primaryButton} onPress={handleAddSale}>
                <Feather name="check" size={18} color="#fff" />
                <Text style={styles.primaryButtonText}>Guardar Venta</Text>
              </TouchableOpacity>
            </View>

            {/* Listado de Ventas */}
            <Text style={styles.sectionTitle}>Ventas Registradas ({ledger.sales.length})</Text>
            {ledger.sales.map((s) => (
              <View key={s.id} style={styles.listItem}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle}>{s.product}</Text>
                  <Text style={styles.itemMeta}>
                    {s.qty} pzas a ${s.price.toFixed(1)} c/u
                  </Text>
                </View>
                <Text style={[styles.itemAmount, { color: SUCCESS }]}>
                  +${(s.qty * s.price).toFixed(1)}
                </Text>
                <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDeleteSale(s.id)}>
                  <Feather name="trash-2" size={16} color="#E53E3E" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* ================= VISTA 4: PRODUCTOS & RECETAS ================= */}
        {activeTab === "productos" && (
          <View style={styles.section}>
            <View style={styles.rowBetween}>
              <Text style={styles.sectionTitle}>Tus Panes y Fórmulas</Text>
              <TouchableOpacity
                style={styles.addMiniBtn}
                onPress={() => setModalPanVisible(true)}
              >
                <Feather name="plus" size={16} color="#fff" />
                <Text style={styles.addMiniBtnText}>Nuevo Pan</Text>
              </TouchableOpacity>
            </View>

            {ledger.products.map((prod) => (
              <View key={prod.id} style={styles.card}>
                <View style={styles.cardHeaderRow}>
                  <Text style={styles.cardTitle}>{prod.name}</Text>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>
                      Rinde {prod.yieldPieces} pzas · {(prod.targetMargin * 100).toFixed(0)}% margen
                    </Text>
                  </View>
                </View>

                {/* Lista de ingredientes */}
                <Text style={[styles.fieldLabel, { marginTop: 10 }]}>Ingredientes de la receta base:</Text>
                {(!prod.ingredients || prod.ingredients.length === 0) ? (
                  <Text style={styles.emptyNote}>Sin ingredientes registrados para este pan.</Text>
                ) : (
                  prod.ingredients.map((ing) => (
                    <View key={ing.id} style={styles.ingRow}>
                      <Text style={styles.ingName}>• {ing.name}</Text>
                      <Text style={styles.ingAmount}>
                        {ing.amount} {ing.unit}
                      </Text>
                      <TouchableOpacity
                        style={styles.ingDelete}
                        onPress={() => handleDeleteIngredient(prod.id, ing.id)}
                      >
                        <Feather name="x" size={14} color="#E53E3E" />
                      </TouchableOpacity>
                    </View>
                  ))
                )}

                {/* Agregar ingrediente a este pan */}
                {selectedPanIdForRecipe === prod.id ? (
                  <View style={styles.addIngBox}>
                    <TextInput
                      style={[styles.input, { flex: 2 }]}
                      placeholder="Ingrediente (ej. Harina)"
                      value={newIngName}
                      onChangeText={setNewIngName}
                    />
                    <TextInput
                      style={[styles.input, { flex: 1, marginHorizontal: 6 }]}
                      placeholder="Cant."
                      keyboardType="numeric"
                      value={newIngAmount}
                      onChangeText={setNewIngAmount}
                    />
                    <TextInput
                      style={[styles.input, { width: 45 }]}
                      placeholder="g/ml"
                      value={newIngUnit}
                      onChangeText={setNewIngUnit}
                    />
                    <TouchableOpacity style={styles.saveIngBtn} onPress={handleAddIngredientToProduct}>
                      <Feather name="check" size={16} color="#fff" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.cancelIngBtn}
                      onPress={() => setSelectedPanIdForRecipe(null)}
                    >
                      <Feather name="x" size={16} color={DARK} />
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={styles.addIngTrigger}
                    onPress={() => {
                      setSelectedPanIdForRecipe(prod.id);
                      setNewIngName("");
                      setNewIngAmount("");
                    }}
                  >
                    <Feather name="plus-circle" size={14} color={ACCENT} />
                    <Text style={styles.addIngTriggerText}>Agregar ingrediente a {prod.name}</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </View>
        )}

        {/* ================= VISTA 5: CONVERSOR DE TANDAS ================= */}
        {activeTab === "conversor" && (
          <View style={styles.section}>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Calculadora Rápida de Tandas</Text>
              <Text style={styles.helperText}>
                Escribí la cantidad que querés hornear y el nombre del pan.
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Ej. 'Voy a hacer 40 conchas' o '60 bolillos'"
                value={convertQuery}
                onChangeText={setConvertQuery}
              />

              <TouchableOpacity style={styles.primaryButton} onPress={handleRunConversion}>
                <Feather name="zap" size={18} color="#fff" />
                <Text style={styles.primaryButtonText}>Escalar Receta y Proyectar</Text>
              </TouchableOpacity>
            </View>

            {conversionResult && (
              <View style={styles.card}>
                <View style={styles.cardHeaderRow}>
                  <Text style={styles.cardTitle}>
                    Tanda: {conversionResult.requestedQty}x {conversionResult.product.name}
                  </Text>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>Factor x{conversionResult.factor.toFixed(2)}</Text>
                  </View>
                </View>

                <Text style={[styles.fieldLabel, { marginTop: 12 }]}>Pesos e Ingredientes Requeridos:</Text>
                {conversionResult.scaledIngredients.map((ing, i) => (
                  <View key={i} style={styles.ingRow}>
                    <Text style={styles.ingName}>• {ing.name}</Text>
                    <Text style={[styles.ingAmount, { fontWeight: "700" }]}>
                      {ing.amount} {ing.unit}
                    </Text>
                  </View>
                ))}

                <View style={styles.divider} />

                <Text style={styles.fieldLabel}>Proyección Financiera de la Tanda:</Text>
                <View style={styles.metricsGrid}>
                  <View style={styles.metricItem}>
                    <Text style={styles.metricLabel}>Costo tanda</Text>
                    <Text style={[styles.metricVal, { color: ACCENT }]}>
                      ${conversionResult.totalCostEstimate.toFixed(1)}
                    </Text>
                  </View>
                  <View style={styles.metricItem}>
                    <Text style={styles.metricLabel}>Venta estimada</Text>
                    <Text style={[styles.metricVal, { color: SUCCESS }]}>
                      ${conversionResult.suggestedSaleTotal.toFixed(1)}
                    </Text>
                  </View>
                  <View style={styles.metricItem}>
                    <Text style={styles.metricLabel}>Ganancia tanda</Text>
                    <Text style={[styles.metricVal, { color: DARK }]}>
                      +${conversionResult.estimatedProfitTotal.toFixed(1)}
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Modal para Crear Nuevo Pan */}
      <Modal visible={modalPanVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Agregar Nuevo Pan</Text>

            <Text style={styles.fieldLabel}>Nombre del Pan:</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej. Dona de chocolate"
              value={newPanName}
              onChangeText={setNewPanName}
            />

            <View style={styles.rowInputs}>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>Rendimiento (piezas):</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  placeholder="24"
                  value={newPanYield}
                  onChangeText={setNewPanYield}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.fieldLabel}>Margen deseado (%):</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  placeholder="45"
                  value={newPanMargin}
                  onChangeText={setNewPanMargin}
                />
              </View>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setModalPanVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.primaryButton, { flex: 1, marginLeft: 10 }]}
                onPress={handleSaveNewProduct}
              >
                <Text style={styles.primaryButtonText}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: BG,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: BG,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 14,
    backgroundColor: CARD_BG,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: DARK,
  },
  headerSubtitle: {
    fontSize: 13,
    color: MUTED,
    marginTop: 2,
  },
  tabBar: {
    backgroundColor: CARD_BG,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
    paddingVertical: 8,
  },
  tabScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  tabButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: BG,
    gap: 6,
  },
  tabButtonActive: {
    backgroundColor: ACCENT,
  },
  tabText: {
    fontSize: 13,
    fontWeight: "600",
    color: DARK,
  },
  tabTextActive: {
    color: "#fff",
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  section: {
    gap: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: DARK,
    marginTop: 6,
  },
  card: {
    backgroundColor: CARD_BG,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: BORDER,
    shadowColor: "#C4D0E0",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: DARK,
  },
  badge: {
    backgroundColor: BG,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: DARK,
  },
  kpiRow: {
    flexDirection: "row",
    gap: 8,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: CARD_BG,
    borderRadius: 12,
    padding: 12,
    borderLeftWidth: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  kpiLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: MUTED,
  },
  kpiValue: {
    fontSize: 17,
    fontWeight: "800",
    marginTop: 4,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 12,
    gap: 8,
  },
  metricItem: {
    flex: 1,
    minWidth: 120,
    backgroundColor: BG,
    padding: 10,
    borderRadius: 10,
  },
  metricLabel: {
    fontSize: 11,
    color: MUTED,
    fontWeight: "600",
  },
  metricVal: {
    fontSize: 15,
    fontWeight: "800",
    color: DARK,
    marginTop: 2,
  },
  metricSub: {
    fontSize: 9,
    color: MUTED,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: BORDER,
    marginVertical: 12,
  },
  cardFooterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  footerNote: {
    fontSize: 12,
    color: MUTED,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: DARK,
    marginBottom: 4,
    marginTop: 10,
  },
  helperText: {
    fontSize: 12,
    color: MUTED,
    marginBottom: 8,
  },
  input: {
    backgroundColor: BG,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: DARK,
    borderWidth: 1,
    borderColor: BORDER,
  },
  rowInputs: {
    flexDirection: "row",
    marginTop: 6,
  },
  chipsRow: {
    flexDirection: "row",
    marginVertical: 6,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: BG,
    marginRight: 6,
    borderWidth: 1,
    borderColor: BORDER,
  },
  chipActive: {
    backgroundColor: ACCENT,
    borderColor: ACCENT,
  },
  chipText: {
    fontSize: 12,
    color: DARK,
    fontWeight: "600",
  },
  chipTextActive: {
    color: "#fff",
  },
  catPicker: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
  },
  miniCatBtn: {
    paddingHorizontal: 6,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: BG,
    borderWidth: 1,
    borderColor: BORDER,
  },
  miniCatActive: {
    backgroundColor: DARK,
    borderColor: DARK,
  },
  miniCatText: {
    fontSize: 10,
    color: DARK,
    fontWeight: "700",
  },
  miniCatTextActive: {
    color: "#fff",
  },
  primaryButton: {
    backgroundColor: ACCENT,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 14,
    gap: 8,
  },
  primaryButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
  modeToggleRow: {
    flexDirection: "row",
    backgroundColor: BG,
    borderRadius: 10,
    padding: 3,
    marginBottom: 10,
  },
  modeToggleBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 8,
  },
  modeToggleActive: {
    backgroundColor: CARD_BG,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  modeToggleText: {
    fontSize: 12,
    fontWeight: "600",
    color: MUTED,
  },
  modeToggleTextActive: {
    color: DARK,
    fontWeight: "700",
  },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CARD_BG,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    gap: 8,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: DARK,
  },
  itemMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 2,
  },
  miniTag: {
    backgroundColor: BG,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  miniTagText: {
    fontSize: 10,
    fontWeight: "700",
    color: MUTED,
  },
  itemMeta: {
    fontSize: 11,
    color: MUTED,
  },
  itemAmount: {
    fontSize: 15,
    fontWeight: "800",
    color: DARK,
  },
  deleteBtn: {
    padding: 6,
  },
  calcPreview: {
    backgroundColor: BG,
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
    alignItems: "center",
  },
  calcText: {
    fontSize: 14,
    fontWeight: "600",
    color: DARK,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  addMiniBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: ACCENT,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    gap: 4,
  },
  addMiniBtnText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },
  ingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  ingName: {
    fontSize: 13,
    color: DARK,
    flex: 1,
  },
  ingAmount: {
    fontSize: 13,
    color: MUTED,
  },
  ingDelete: {
    paddingLeft: 10,
  },
  emptyNote: {
    fontSize: 12,
    color: MUTED,
    fontStyle: "italic",
    marginVertical: 4,
  },
  addIngTrigger: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
    paddingVertical: 4,
  },
  addIngTriggerText: {
    fontSize: 12,
    color: ACCENT,
    fontWeight: "700",
  },
  addIngBox: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },
  saveIngBtn: {
    backgroundColor: SUCCESS,
    padding: 10,
    borderRadius: 8,
    marginLeft: 6,
  },
  cancelIngBtn: {
    padding: 10,
    marginLeft: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: CARD_BG,
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: DARK,
    marginBottom: 10,
  },
  modalActions: {
    flexDirection: "row",
    marginTop: 16,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: BG,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButtonText: {
    color: DARK,
    fontWeight: "700",
    fontSize: 14,
  },
});
