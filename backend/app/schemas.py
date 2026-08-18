from typing import Optional
from pydantic import BaseModel, ConfigDict, EmailStr, field_validator
import re


# ---------- Usuarios ----------
class UsuarioBase(BaseModel):
    email: EmailStr
    nombre: str
    genero: Optional[str] = None
    bio: Optional[str] = None


class UsuarioCreate(UsuarioBase):
    password: str

    @field_validator("password")
    @classmethod
    def password_strength(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("La contraseña debe tener al menos 8 caracteres.")
        return v


class UsuarioOut(UsuarioBase):
    """Datos del usuario que SÍ se exponen en la API. Nunca el hash."""
    model_config = ConfigDict(from_attributes=True)
    id: int
    is_active: bool
    avatar_url: Optional[str] = None


# ---------- Auth ----------
class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    """Respuesta del endpoint de login/refresh."""
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    usuario: UsuarioOut


class RefreshRequest(BaseModel):
    refresh_token: str


# ---------- Categorías ----------
class CategoriaBase(BaseModel):
    nombre: str
    categoria_padre_id: Optional[int] = None


class CategoriaCreate(CategoriaBase):
    pass


class Categoria(CategoriaBase):
    model_config = ConfigDict(from_attributes=True)
    id: int


# ---------- Ingredientes ----------
class IngredienteBase(BaseModel):
    nombre: str
    cantidad_base: float
    unidad: Optional[str] = None


class IngredienteCreate(IngredienteBase):
    pass


class Ingrediente(IngredienteBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    receta_id: int


# ---------- Pasos ----------
class PasoBase(BaseModel):
    orden: int
    texto: str
    tiempo_estimado: Optional[int] = None


class PasoCreate(PasoBase):
    pass


class Paso(PasoBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    receta_id: int


# ---------- Recetas ----------
class RecetaBase(BaseModel):
    nombre: str
    categoria_id: int
    porciones_base: int = 4
    descripcion: Optional[str] = None
    foto_url: Optional[str] = None
    tiempo_preparacion: Optional[int] = None
    tiempo_coccion: Optional[int] = None
    dificultad: Optional[str] = None


class RecetaCreate(RecetaBase):
    ingredientes: list[IngredienteCreate] = []
    pasos: list[PasoCreate] = []


class Receta(RecetaBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    autor_id: Optional[int] = None
    ingredientes: list[Ingrediente] = []
    pasos: list[Paso] = []


class RecetaResumen(BaseModel):
    """Versión ligera para listados (sin ingredientes/pasos completos)."""
    model_config = ConfigDict(from_attributes=True)
    id: int
    nombre: str
    categoria_id: int
    porciones_base: int
    foto_url: Optional[str] = None
    tiempo_preparacion: Optional[int] = None
    tiempo_coccion: Optional[int] = None
    dificultad: Optional[str] = None


# ---------- Escalado ----------
class EscaladoRequest(BaseModel):
    porciones_deseadas: int


class IngredienteEscalado(BaseModel):
    nombre: str
    cantidad: float
    unidad: Optional[str] = None


class EscaladoResponse(BaseModel):
    receta_id: int
    receta_nombre: str
    porciones_base: int
    porciones_deseadas: int
    factor_escalado: float
    ingredientes: list[IngredienteEscalado]
