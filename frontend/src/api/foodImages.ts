/**
 * Mapa centralizado de fotografía gastronómica.
 * Usamos Unsplash con IDs fijos para garantizar disponibilidad offline-friendly.
 */

const BASE = "https://images.unsplash.com/photo-";
const PARAMS = "?w=600&q=80&fit=crop&auto=format";

export const FOOD_IMAGES = {
  // Categorías principales
  panaderia:       `${BASE}1509440159596-0249088772ff${PARAMS}`,
  pizzas:          `${BASE}1565299624946-b28f40a0ae38${PARAMS}`,
  bebidas:         `${BASE}1544145945-f90425340c7e${PARAMS}`,
  comidas:         `${BASE}1504674900247-0877df9cc836${PARAMS}`,
  // Subcategorías
  pan_dulce:       `${BASE}1555507015-d65f56fa6a2e${PARAMS}`, // Surtido de pastelería real y apetecible
  pan_salado:      `${BASE}1589367920969-ab8e050bbb04${PARAMS}`,
  bebidas_frias:   `${BASE}1513558161293-cdaf765ed2fd${PARAMS}`, // Bebida refrescante
  bebidas_calientes: `${BASE}1495474472287-4d71bcdd2085${PARAMS}`, // Taza de café caliente
  // Recetas
  panque_marmoleado: `${BASE}1606890737304-57a1ca8a5b62${PARAMS}`, // Bizcocho marmoleado
  pan_caracol:       `${BASE}1588195538326-c5b1e9f80a1b${PARAMS}`, // Rollo de pan
  pastel_manzana:    `${BASE}1563729784474-d77dbb933a9e${PARAMS}`, // Torta de manzana
  pastel_zanahoria:  `${BASE}1585027581179-8809a4ebc7da${PARAMS}`, // Carrot cake
  pan_blanco:        `${BASE}1509440159596-0249088772ff${PARAMS}`, // Pan de molde blanco
  pan_ajo:           `${BASE}1573140247632-f8fd74997d5c${PARAMS}`, // Pan rústico con hierbas
  pan_integral:      `${BASE}1589367920969-ab8e050bbb04${PARAMS}`, // Pan oscuro
  leche_chocolate:   `${BASE}1542990253-a781e04c0082${PARAMS}`, // Taza de chocolate
  agua_limon:        `${BASE}1513558161293-cdaf765ed2fd${PARAMS}`, // Limonada con menta
  cafe_solo:         `${BASE}1511920170024-7b61882bd796${PARAMS}`, // Café negro
  // Fallback genérico
  default:         `${BASE}1495521821757-a1efae4f4f17${PARAMS}`,
};

export function imagenParaCategoria(nombre: string): string {
  const n = nombre.toLowerCase();
  
  // 1. Validar primero las subcategorías (más específicas)
  if (n.includes("dulce"))    return FOOD_IMAGES.pan_dulce;
  if (n.includes("salado"))   return FOOD_IMAGES.pan_salado;
  if (n.includes("frí") || n.includes("fria")) return FOOD_IMAGES.bebidas_frias;
  if (n.includes("caliente")) return FOOD_IMAGES.bebidas_calientes;

  // 2. Validar luego las categorías padre (más genéricas)
  if (n.includes("panadería") || n.includes("panaderia")) return FOOD_IMAGES.panaderia;
  if (n.includes("pizza"))    return FOOD_IMAGES.pizzas;
  if (n.includes("bebida"))   return FOOD_IMAGES.bebidas;
  if (n.includes("comida"))   return FOOD_IMAGES.comidas;
  
  return FOOD_IMAGES.default;
}

/** Devuelve imagen por nombre de receta */
export function imagenParaReceta(nombre: string): string {
  const n = nombre.toLowerCase();
  if (n.includes("marmoleado")) return FOOD_IMAGES.panque_marmoleado;
  if (n.includes("caracol")) return FOOD_IMAGES.pan_caracol;
  if (n.includes("manzana")) return FOOD_IMAGES.pastel_manzana;
  if (n.includes("zanahoria")) return FOOD_IMAGES.pastel_zanahoria;
  if (n.includes("blanco")) return FOOD_IMAGES.pan_blanco;
  if (n.includes("ajo")) return FOOD_IMAGES.pan_ajo;
  if (n.includes("integral")) return FOOD_IMAGES.pan_integral;
  if (n.includes("chocolate")) return FOOD_IMAGES.leche_chocolate;
  if (n.includes("limón") || n.includes("limon")) return FOOD_IMAGES.agua_limon;
  if (n.includes("café solo") || n.includes("cafe solo")) return FOOD_IMAGES.cafe_solo;
  
  if (n.includes("pan") || n.includes("pastel")) return FOOD_IMAGES.pan_blanco;
  if (n.includes("café")) return FOOD_IMAGES.cafe_solo;
  return FOOD_IMAGES.default;
}
