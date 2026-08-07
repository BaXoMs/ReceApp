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
  pan_dulce:       `${BASE}1464349095431-e9a21285b5f3${PARAMS}`,
  pan_salado:      `${BASE}1589367920969-ab8e050bbb04${PARAMS}`,
  bebidas_frias:   `${BASE}1553361371-9b1a8d98882c${PARAMS}`,
  bebidas_calientes: `${BASE}1495474472287-4d71bcdd2085${PARAMS}`,
  // Recetas de ejemplo
  panque_platano:  `${BASE}1586788680434-30d324b2d46f${PARAMS}`,
  pizza_napolitana:`${BASE}1574071318508-1cdbab80d002${PARAMS}`,
  salmon:          `${BASE}1519708227418-1e0f0e93ef35${PARAMS}`,
  cappuccino:      `${BASE}1461023058943-07fcbe16d735${PARAMS}`,
  matcha:          `${BASE}1617400587573-5d7eb9ee82c3${PARAMS}`,
  pan_masa_madre:  `${BASE}1549931319-a545dcf3bc73${PARAMS}`,
  // Fallback genérico
  default:         `${BASE}1495521821757-a1efae4f4f17${PARAMS}`,
};

/** Devuelve la URL de imagen más adecuada para una categoría por nombre */
export function imagenParaCategoria(nombre: string): string {
  const n = nombre.toLowerCase();
  if (n.includes("panadería") || n.includes("panaderia")) return FOOD_IMAGES.panaderia;
  if (n.includes("pizza"))    return FOOD_IMAGES.pizzas;
  if (n.includes("bebida"))   return FOOD_IMAGES.bebidas;
  if (n.includes("comida"))   return FOOD_IMAGES.comidas;
  if (n.includes("dulce"))    return FOOD_IMAGES.pan_dulce;
  if (n.includes("salado"))   return FOOD_IMAGES.pan_salado;
  if (n.includes("frí"))      return FOOD_IMAGES.bebidas_frias;
  if (n.includes("caliente")) return FOOD_IMAGES.bebidas_calientes;
  return FOOD_IMAGES.default;
}

/** Devuelve imagen por nombre de receta */
export function imagenParaReceta(nombre: string): string {
  const n = nombre.toLowerCase();
  if (n.includes("plátano") || n.includes("platano")) return FOOD_IMAGES.panque_platano;
  if (n.includes("pizza"))     return FOOD_IMAGES.pizza_napolitana;
  if (n.includes("salmón"))    return FOOD_IMAGES.salmon;
  if (n.includes("cappuccino") || n.includes("café")) return FOOD_IMAGES.cappuccino;
  if (n.includes("matcha"))    return FOOD_IMAGES.matcha;
  if (n.includes("masa madre") || n.includes("centeno")) return FOOD_IMAGES.pan_masa_madre;
  if (n.includes("pan"))       return FOOD_IMAGES.pan_salado;
  return FOOD_IMAGES.default;
}
