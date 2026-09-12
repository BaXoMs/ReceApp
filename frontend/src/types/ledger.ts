export type PurchaseCategory = 'Insumos' | 'Empaque' | 'Servicios' | 'Otros';

export interface RecipeIngredient {
  id: string;
  name: string;
  amount: number;
  unit: string;
}

export interface ProductItem {
  id: string;
  name: string;
  yieldPieces: number; // Piezas que rinde una receta base
  targetMargin: number; // Margen de ganancia deseado (ej: 0.40 para 40%)
  ingredients: RecipeIngredient[];
}

export interface Purchase {
  id: string;
  name: string;
  category: PurchaseCategory;
  amount: number;
  assignedTo: string; // "General" o el nombre de un producto específico
  date: string;
}

export interface Sale {
  id: string;
  product: string;
  qty: number;
  price: number;
  date: string;
}

export interface LedgerData {
  products: ProductItem[];
  purchases: Purchase[];
  sales: Sale[];
}

export interface ProductCosting {
  productId: string;
  productName: string;
  yieldPieces: number;
  targetMargin: number;
  ownPurchases: number;
  allocatedGeneral: number;
  totalCost: number;
  costPerPiece: number;
  suggestedPrice: number;
  profitPerPiece: number;
  unitsSold: number;
  revenue: number;
  estimatedProfit: number;
}

export interface ConversionResult {
  product: ProductItem;
  requestedQty: number;
  factor: number;
  scaledIngredients: {
    name: string;
    amount: number;
    unit: string;
  }[];
  totalCostEstimate: number;
  suggestedSaleTotal: number;
  estimatedProfitTotal: number;
}
