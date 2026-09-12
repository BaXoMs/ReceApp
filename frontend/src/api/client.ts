/**
 * Cliente de la API de RecetApp.
 *
 * IMPORTANTE sobre BASE_URL: al probar en tu celular físico con Expo Go,
 * "localhost" apunta al celular, no a tu compu. Usá la IP de tu ThinkPad
 * en la red local, ej: "http://192.168.1.50:8000".
 *
 * Podés verla con: hostname -I  (en Linux Mint)
 */
const BASE_URL = "http://192.168.0.109:8000"; // <-- cambiar por tu IP local

export interface Categoria {
  id: number;
  nombre: string;
  categoria_padre_id: number | null;
}

export interface RecetaResumen {
  id: number;
  nombre: string;
  categoria_id: number;
  autor_id: number | null;
  porciones_base: number;
  foto_url: string | null;
  tiempo_preparacion: number | null;
  tiempo_coccion: number | null;
  dificultad: string | null;
}

export interface Ingrediente {
  id: number;
  nombre: string;
  cantidad_base: number;
  unidad: string | null;
}

export interface Paso {
  id: number;
  orden: number;
  texto: string;
  tiempo_estimado: number | null;
}

export interface Receta extends RecetaResumen {
  descripcion: string | null;
  ingredientes: Ingrediente[];
  pasos: Paso[];
}

export interface IngredienteEscalado {
  nombre: string;
  cantidad: number;
  unidad: string | null;
}

export interface EscaladoResponse {
  receta_id: number;
  receta_nombre: string;
  porciones_base: number;
  porciones_deseadas: number;
  factor_escalado: number;
  ingredientes: IngredienteEscalado[];
}

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const texto = await res.text();
    throw new Error(`Error ${res.status}: ${texto}`);
  }
  return res.json();
}

export const api = {
  getCategorias: (): Promise<Categoria[]> =>
    fetch(`${BASE_URL}/categorias/`).then((r) => handle(r)),

  getRecetas: (params?: { categoriaId?: number; autorId?: number }): Promise<RecetaResumen[]> => {
    const query = new URLSearchParams();
    if (params?.categoriaId) query.append("categoria_id", params.categoriaId.toString());
    if (params?.autorId) query.append("autor_id", params.autorId.toString());
    const qs = query.toString();
    const url = qs ? `${BASE_URL}/recetas/?${qs}` : `${BASE_URL}/recetas/`;
    return fetch(url).then((r) => handle(r));
  },

  getReceta: (id: number): Promise<Receta> =>
    fetch(`${BASE_URL}/recetas/${id}`).then((r) => handle(r)),

  escalarReceta: (id: number, porcionesDeseadas: number): Promise<EscaladoResponse> =>
    fetch(`${BASE_URL}/recetas/${id}/escalar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ porciones_deseadas: porcionesDeseadas }),
    }).then((r) => handle(r)),

  crearReceta: (data: any): Promise<Receta> =>
    fetch(`${BASE_URL}/recetas/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then((r) => handle(r)),
};
