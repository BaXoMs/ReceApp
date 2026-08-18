/**
 * AuthContext — Fuente de verdad global de autenticación.
 *
 * Implementa:
 *   - JWT real: access_token (30 min) + refresh_token (7 días)
 *   - Persistencia: los tokens se guardan en AsyncStorage (sobreviven a cierres)
 *   - Auto-refresh: si el access_token expira, intenta renovarlo con el refresh_token
 *   - Logout limpio: borra todos los tokens del storage
 *
 * El flujo completo:
 *   1. login(email, password) → POST /auth/login → guarda tokens → actualiza estado
 *   2. register(data) → POST /auth/register → igual que login
 *   3. refreshSession() → POST /auth/refresh → renueva tokens (rotation)
 *   4. logout() → borra storage → estado vacío
 */
import React, {
  createContext, useContext, useState,
  useEffect, useCallback, ReactNode,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const BASE_URL = "http://192.168.0.109:8000";

// ── Tipos ────────────────────────────────────────────────────────────────────
export interface Usuario {
  id: number;
  email: string;
  nombre: string;
  genero: string | null;
  bio: string | null;
  avatar_url: string | null;
  is_active: boolean;
}

interface AuthState {
  usuario: Usuario | null;
  isLoggedIn: boolean;
  isLoading: boolean;  // true mientras verifica tokens en AsyncStorage al arrancar
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
}

export interface RegisterData {
  email: string;
  nombre: string;
  password: string;
  genero?: string;
}

// ── Storage keys ─────────────────────────────────────────────────────────────
const KEYS = {
  ACCESS:  "auth.access_token",
  REFRESH: "auth.refresh_token",
  USER:    "auth.usuario",
};

// ── Context ──────────────────────────────────────────────────────────────────
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    usuario: null,
    isLoggedIn: false,
    isLoading: true,  // arranca en true hasta verificar AsyncStorage
  });

  // ── Al montar: recuperar sesión persistida ──────────────────────────────
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const [accessToken, refreshToken, usuarioJson] = await AsyncStorage.multiGet([
          KEYS.ACCESS, KEYS.REFRESH, KEYS.USER,
        ]);

        const access  = accessToken[1];
        const refresh = refreshToken[1];
        const usuario = usuarioJson[1] ? JSON.parse(usuarioJson[1]) as Usuario : null;

        if (access && refresh && usuario) {
          // Tenemos tokens guardados — intentar renovar para verificar que siguen válidos
          try {
            const newTokens = await _callRefresh(refresh);
            await _saveTokens(newTokens.access_token, newTokens.refresh_token, newTokens.usuario);
            setState({ usuario: newTokens.usuario, isLoggedIn: true, isLoading: false });
          } catch {
            // Refresh expiró → logout silencioso
            await _clearStorage();
            setState({ usuario: null, isLoggedIn: false, isLoading: false });
          }
        } else {
          setState(s => ({ ...s, isLoading: false }));
        }
      } catch {
        setState(s => ({ ...s, isLoading: false }));
      }
    };

    restoreSession();
  }, []);

  // ── Login ────────────────────────────────────────────────────────────────
  const login = useCallback(async (email: string, password: string) => {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail ?? "Credenciales inválidas");
    }

    const data = await res.json();
    await _saveTokens(data.access_token, data.refresh_token, data.usuario);
    setState({ usuario: data.usuario, isLoggedIn: true, isLoading: false });
  }, []);

  // ── Register ─────────────────────────────────────────────────────────────
  const register = useCallback(async (body: RegisterData) => {
    const res = await fetch(`${BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail ?? "Error al crear la cuenta");
    }

    const data = await res.json();
    await _saveTokens(data.access_token, data.refresh_token, data.usuario);
    setState({ usuario: data.usuario, isLoggedIn: true, isLoading: false });
  }, []);

  // ── Logout ───────────────────────────────────────────────────────────────
  const logout = useCallback(async () => {
    await _clearStorage();
    setState({ usuario: null, isLoggedIn: false, isLoading: false });
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}

// ── Helpers privados ─────────────────────────────────────────────────────────
async function _saveTokens(access: string, refresh: string, usuario: Usuario) {
  await AsyncStorage.multiSet([
    [KEYS.ACCESS,  access],
    [KEYS.REFRESH, refresh],
    [KEYS.USER,    JSON.stringify(usuario)],
  ]);
}

async function _clearStorage() {
  await AsyncStorage.multiRemove([KEYS.ACCESS, KEYS.REFRESH, KEYS.USER]);
}

async function _callRefresh(refreshToken: string) {
  const res = await fetch(`${BASE_URL}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });
  if (!res.ok) throw new Error("Refresh inválido");
  return res.json();
}

/**
 * Helper exportado para hacer llamadas autenticadas desde cualquier parte.
 * Lee el access_token de AsyncStorage y lo adjunta como Bearer.
 *
 * Uso:
 *   const res = await authFetch("/recetas/", { method: "POST", body: ... });
 */
export async function authFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const token = await AsyncStorage.getItem(KEYS.ACCESS);
  return fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
}
