import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  LedgerData,
  ProductItem,
  Purchase,
  PurchaseCategory,
  Sale,
  ProductCosting,
  ConversionResult,
} from '../types/ledger';

const STORAGE_KEY = '@panaderia-ledger';

// Ingredientes comunes para los chips de precarga rápida
export const COMMON_INGREDIENTS_CHIPS = [
  'Harina de trigo',
  'Azúcar estándar',
  'Mantequilla',
  'Manteca vegetal',
  'Huevos',
  'Levadura fresca',
  'Levadura seca',
  'Leche entera',
  'Sal fina',
  'Esencia de vainilla',
  'Bolsas para pan',
  'Gas LP',
];

// Datos semilla iniciales si el ledger está vacío
const INITIAL_PRODUCTS: ProductItem[] = [
  {
    id: 'prod-concha',
    name: 'Concha',
    yieldPieces: 24, // Una tanda rinde 24 piezas
    targetMargin: 0.45, // 45% de margen
    ingredients: [
      { id: 'i1', name: 'Harina de trigo', amount: 1000, unit: 'g' },
      { id: 'i2', name: 'Azúcar estándar', amount: 250, unit: 'g' },
      { id: 'i3', name: 'Mantequilla', amount: 200, unit: 'g' },
      { id: 'i4', name: 'Huevos', amount: 4, unit: 'pza' },
      { id: 'i5', name: 'Levadura fresca', amount: 40, unit: 'g' },
      { id: 'i6', name: 'Leche tibia', amount: 350, unit: 'ml' },
      { id: 'i7', name: 'Sal fina', amount: 10, unit: 'g' },
    ],
  },
  {
    id: 'prod-cuernito',
    name: 'Cuernito',
    yieldPieces: 20,
    targetMargin: 0.50,
    ingredients: [
      { id: 'i1', name: 'Harina de trigo', amount: 800, unit: 'g' },
      { id: 'i2', name: 'Mantequilla para empaste', amount: 350, unit: 'g' },
      { id: 'i3', name: 'Azúcar', amount: 120, unit: 'g' },
      { id: 'i4', name: 'Levadura seca', amount: 15, unit: 'g' },
      { id: 'i5', name: 'Leche fría', amount: 400, unit: 'ml' },
      { id: 'i6', name: 'Sal fina', amount: 12, unit: 'g' },
    ],
  },
  {
    id: 'prod-bolillo',
    name: 'Bolillo',
    yieldPieces: 30,
    targetMargin: 0.40,
    ingredients: [
      { id: 'i1', name: 'Harina de trigo', amount: 1000, unit: 'g' },
      { id: 'i2', name: 'Agua', amount: 600, unit: 'ml' },
      { id: 'i3', name: 'Levadura seca', amount: 15, unit: 'g' },
      { id: 'i4', name: 'Sal fina', amount: 18, unit: 'g' },
      { id: 'i5', name: 'Azúcar', amount: 10, unit: 'g' },
      { id: 'i6', name: 'Manteca vegetal', amount: 30, unit: 'g' },
    ],
  },
];

const INITIAL_DATA: LedgerData = {
  products: INITIAL_PRODUCTS,
  purchases: [
    {
      id: 'pur-1',
      name: 'Bulto de harina 25kg',
      category: 'Insumos',
      amount: 450,
      assignedTo: 'General',
      date: new Date().toISOString(),
    },
    {
      id: 'pur-2',
      name: 'Recarga tanque de Gas',
      category: 'Servicios',
      amount: 320,
      assignedTo: 'General',
      date: new Date().toISOString(),
    },
    {
      id: 'pur-3',
      name: 'Caja de mantequilla 5kg',
      category: 'Insumos',
      amount: 380,
      assignedTo: 'Concha',
      date: new Date().toISOString(),
    },
  ],
  sales: [
    {
      id: 'sal-1',
      product: 'Concha',
      qty: 18,
      price: 16.0,
      date: new Date().toISOString(),
    },
    {
      id: 'sal-2',
      product: 'Bolillo',
      qty: 25,
      price: 8.0,
      date: new Date().toISOString(),
    },
  ],
};

// 1. Categorización automática por palabras clave
export function categorize(name: string): PurchaseCategory {
  const n = name.toLowerCase().trim();

  const INSUMOS_KEYWORDS = [
    'harina', 'azucar', 'azúcar', 'huevo', 'huevos', 'manteca', 'mantequilla',
    'levadura', 'sal', 'leche', 'chocolate', 'canela', 'vainilla', 'royal',
    'polvo de hornear', 'cocoa', 'queso', 'crema', 'nuez', 'pasas', 'mermelada',
    'ajonjoli', 'ajonjolí', 'fruta', 'grasa', 'cobertura', 'almendra',
  ];

  const EMPAQUE_KEYWORDS = [
    'bolsa', 'bolsas', 'caja', 'cajas', 'etiqueta', 'etiquetas', 'papel',
    'charola', 'charolas', 'domo', 'domos', 'celofan', 'celofán', 'hilo', 'cinta',
  ];

  const SERVICIOS_KEYWORDS = [
    'gas', 'luz', 'agua', 'electricidad', 'recarga', 'internet', 'renta',
    'telefono', 'teléfono', 'flete', 'combustible', 'gasolina',
  ];

  if (INSUMOS_KEYWORDS.some((kw) => n.includes(kw))) return 'Insumos';
  if (EMPAQUE_KEYWORDS.some((kw) => n.includes(kw))) return 'Empaque';
  if (SERVICIOS_KEYWORDS.some((kw) => n.includes(kw))) return 'Servicios';

  return 'Otros';
}

// 2. Parseo de compras en texto corrido libre
// Ej: "harina 200, azúcar 80" -> 2 compras con montos 200 y 80 categorizadas automáticamente
export function parseFreeform(text: string, defaultAssignedTo: string = 'General'): Purchase[] {
  if (!text || !text.trim()) return [];

  const chunks = text.split(/[,\n]+/).map((c) => c.trim()).filter(Boolean);
  const purchases: Purchase[] = [];

  for (const chunk of chunks) {
    // Busca el último número del fragmento (ej: "harina selecta 250" -> "harina selecta", "250")
    const match = chunk.match(/^(.*?)(?:[\s$:]+)(\d+(?:\.\d+)?)$/);
    if (match) {
      const rawName = match[1].trim() || 'Insumo sin nombre';
      const amount = parseFloat(match[2]) || 0;
      if (amount > 0) {
        purchases.push({
          id: `pur-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
          name: rawName,
          category: categorize(rawName),
          amount,
          assignedTo: defaultAssignedTo,
          date: new Date().toISOString(),
        });
      }
    } else {
      // Si no tiene número al final, busca cualquier número suelto en el texto
      const altMatch = chunk.match(/\b(\d+(?:\.\d+)?)\b/);
      if (altMatch) {
        const amount = parseFloat(altMatch[1]);
        const rawName = chunk.replace(altMatch[1], '').replace(/[$:]/g, '').trim() || 'Gasto';
        purchases.push({
          id: `pur-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
          name: rawName,
          category: categorize(rawName),
          amount,
          assignedTo: defaultAssignedTo,
          date: new Date().toISOString(),
        });
      }
    }
  }

  return purchases;
}

// 3. Fórmulas de Costeo
// costOf(producto) = compras propias del pan + (compras Generales / cantidad de panes)
export function costOf(productName: string, data: LedgerData): number {
  const ownPurchases = data.purchases
    .filter((p) => p.assignedTo.toLowerCase() === productName.toLowerCase())
    .reduce((sum, p) => sum + p.amount, 0);

  const generalPurchases = data.purchases
    .filter((p) => p.assignedTo.toLowerCase() === 'general')
    .reduce((sum, p) => sum + p.amount, 0);

  const numProducts = Math.max(1, data.products.length);
  const allocatedGeneral = generalPurchases / numProducts;

  return ownPurchases + allocatedGeneral;
}

// Cálculo detallado de costo, precio sugerido y ganancia por pieza
export function costeo(product: ProductItem, data: LedgerData): ProductCosting {
  const ownPurchases = data.purchases
    .filter((p) => p.assignedTo.toLowerCase() === product.name.toLowerCase())
    .reduce((sum, p) => sum + p.amount, 0);

  const generalPurchases = data.purchases
    .filter((p) => p.assignedTo.toLowerCase() === 'general')
    .reduce((sum, p) => sum + p.amount, 0);

  const numProducts = Math.max(1, data.products.length);
  const allocatedGeneral = generalPurchases / numProducts;
  const totalCost = ownPurchases + allocatedGeneral;

  const yieldPieces = Math.max(1, product.yieldPieces || 1);
  const costPerPiece = totalCost / yieldPieces;

  // margen entre 5% y 95%
  const margin = Math.min(0.95, Math.max(0.05, product.targetMargin || 0.40));
  const suggestedPrice = costPerPiece / (1 - margin);
  const profitPerPiece = suggestedPrice - costPerPiece;

  // Cruce con ventas registradas
  const productSales = data.sales.filter(
    (s) => s.product.toLowerCase() === product.name.toLowerCase()
  );
  const unitsSold = productSales.reduce((sum, s) => sum + s.qty, 0);
  const revenue = productSales.reduce((sum, s) => sum + s.qty * s.price, 0);
  const estimatedProfit = revenue - costPerPiece * unitsSold;

  return {
    productId: product.id,
    productName: product.name,
    yieldPieces,
    targetMargin: margin,
    ownPurchases,
    allocatedGeneral,
    totalCost,
    costPerPiece,
    suggestedPrice,
    profitPerPiece,
    unitsSold,
    revenue,
    estimatedProfit,
  };
}

// 4. Conversión rápida de tandas ("voy a hacer 30 conchas")
export function handleConvert(
  text: string,
  products: ProductItem[],
  data: LedgerData
): ConversionResult | null {
  if (!text || !text.trim()) return null;
  const lower = text.toLowerCase().trim();

  // 1. Extraer primer número con regex
  const numMatch = lower.match(/\b(\d+)\b/);
  if (!numMatch) return null;
  const requestedQty = parseInt(numMatch[1], 10);
  if (requestedQty <= 0) return null;

  // 2. Buscar cuál de tus panes aparece mencionado (singular o plural)
  const matchedProduct = products.find((p) => {
    const pName = p.name.toLowerCase();
    // Singular básico removiendo 's' o 'es' final para matching robusto
    const stem = pName.replace(/es$/, '').replace(/s$/, '');
    return lower.includes(pName) || (stem.length >= 3 && lower.includes(stem));
  });

  if (!matchedProduct) return null;

  // 3. factor = cantidad pedida / piezas que rinde la receta base
  const baseYield = Math.max(1, matchedProduct.yieldPieces);
  const factor = requestedQty / baseYield;

  // 4. Escala ingredientes multiplicando por factor
  const scaledIngredients = (matchedProduct.ingredients || []).map((ing) => ({
    name: ing.name,
    amount: Math.round(ing.amount * factor * 100) / 100,
    unit: ing.unit,
  }));

  // 5. Cálculos económicos para la tanda
  const costReport = costeo(matchedProduct, data);
  const totalCostEstimate = costReport.costPerPiece * requestedQty;
  const suggestedSaleTotal = costReport.suggestedPrice * requestedQty;
  const estimatedProfitTotal = suggestedSaleTotal - totalCostEstimate;

  return {
    product: matchedProduct,
    requestedQty,
    factor,
    scaledIngredients,
    totalCostEstimate,
    suggestedSaleTotal,
    estimatedProfitTotal,
  };
}

// 5. Persistencia con AsyncStorage
export async function loadLedger(): Promise<LedgerData> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      await saveLedger(INITIAL_DATA);
      return INITIAL_DATA;
    }
    const parsed = JSON.parse(raw) as LedgerData;
    return {
      products: parsed.products && parsed.products.length ? parsed.products : INITIAL_PRODUCTS,
      purchases: parsed.purchases || [],
      sales: parsed.sales || [],
    };
  } catch (error) {
    console.error('Error al cargar ledger de AsyncStorage:', error);
    return INITIAL_DATA;
  }
}

export async function saveLedger(data: LedgerData): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Error al guardar ledger en AsyncStorage:', error);
    throw error;
  }
}
