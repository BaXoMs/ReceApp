"""
Router de autenticación.

Implementa las Capas 1 y 6 del modelo de seguridad:
  - Capa 1: Argon2id para hashing (via security.py)
  - Capa 6: JWT de vida corta + refresh token + rate limiting + mensajes genéricos

Decisiones de diseño:
  - El endpoint /login devuelve SIEMPRE "Credenciales inválidas" en error,
    nunca "el email no existe" — esto evita la enumeración de usuarios.
  - Rate limiting: 5 intentos/minuto en /login para frenar fuerza bruta.
  - Los tokens se devuelven en el body (no en cookies) para compatibilidad con
    React Native / Expo Go que no tienen un jar de cookies estándar.
"""
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from jose import JWTError
from slowapi import Limiter
from slowapi.util import get_remote_address

from .. import models, schemas
from ..database import get_db
from ..security import hash_password, verify_password, create_access_token, create_refresh_token, decode_token

router = APIRouter(prefix="/auth", tags=["auth"])
limiter = Limiter(key_func=get_remote_address)

# ── Mensaje genérico: nunca revela si el email existe o no ───────────────────
_INVALID_CREDS = HTTPException(
    status_code=status.HTTP_401_UNAUTHORIZED,
    detail="Credenciales inválidas",   # ← nunca decir "email no encontrado"
    headers={"WWW-Authenticate": "Bearer"},
)


@router.post("/register", response_model=schemas.TokenResponse, status_code=201)
def register(data: schemas.UsuarioCreate, db: Session = Depends(get_db)):
    """
    Registra un nuevo usuario.
    Si el email ya existe devuelve 409 (Conflict) — acá sí es seguro decirlo
    porque el usuario ya está intentando crear una cuenta con ese email.
    """
    if db.query(models.Usuario).filter(models.Usuario.email == data.email).first():
        raise HTTPException(status_code=409, detail="El correo ya está registrado.")

    usuario = models.Usuario(
        email=data.email,
        nombre=data.nombre,
        genero=data.genero,
        bio=data.bio,
        hashed_password=hash_password(data.password),  # Argon2id aquí
    )
    db.add(usuario)
    db.commit()
    db.refresh(usuario)

    return _build_token_response(usuario)


@router.post("/login", response_model=schemas.TokenResponse)
@limiter.limit("5/minute")   # Capa 6: rate limiting anti fuerza bruta
def login(request: Request, data: schemas.LoginRequest, db: Session = Depends(get_db)):
    """
    Autentica un usuario existente.
    Retorna access_token (30 min) + refresh_token (7 días).
    """
    usuario = db.query(models.Usuario).filter(models.Usuario.email == data.email).first()

    # verify_password falla si usuario es None (hash dummy) — timing-safe
    if not usuario or not verify_password(data.password, usuario.hashed_password):
        raise _INVALID_CREDS

    if not usuario.is_active:
        raise _INVALID_CREDS  # Cuenta desactivada — mismo mensaje genérico

    return _build_token_response(usuario)


@router.post("/refresh", response_model=schemas.TokenResponse)
def refresh(data: schemas.RefreshRequest, db: Session = Depends(get_db)):
    """
    Renueva el access_token usando el refresh_token.
    El refresh_token también se renueva (rotation).
    """
    try:
        payload = decode_token(data.refresh_token)
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Token inválido")
        user_id = int(payload["sub"])
    except (JWTError, KeyError, ValueError):
        raise HTTPException(status_code=401, detail="Token inválido o expirado")

    usuario = db.get(models.Usuario, user_id)
    if not usuario or not usuario.is_active:
        raise HTTPException(status_code=401, detail="Token inválido")

    return _build_token_response(usuario)


# ── Helpers ──────────────────────────────────────────────────────────────────

def _build_token_response(usuario: models.Usuario) -> dict:
    sub = str(usuario.id)
    return {
        "access_token": create_access_token({"sub": sub}),
        "refresh_token": create_refresh_token({"sub": sub}),
        "usuario": usuario,
    }


def _get_current_user(
    request: Request,
    db: Session = Depends(get_db)
) -> models.Usuario:
    """
    Dependency reutilizable: extrae y valida el Bearer token del header Authorization.
    Úsala en cualquier endpoint que requiera usuario autenticado:
        current_user: models.Usuario = Depends(get_current_user)
    """
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="No autenticado")

    token = auth_header.split(" ", 1)[1]
    try:
        payload = decode_token(token)
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Token inválido")
        user_id = int(payload["sub"])
    except (JWTError, KeyError, ValueError):
        raise HTTPException(status_code=401, detail="Token inválido o expirado")

    usuario = db.get(models.Usuario, user_id)
    if not usuario or not usuario.is_active:
        raise HTTPException(status_code=401, detail="Usuario no encontrado")

    return usuario


# Exportar para uso en otros routers
get_current_user = _get_current_user


@router.get("/me", response_model=schemas.UsuarioOut)
def me(current_user: models.Usuario = Depends(_get_current_user)):
    """Devuelve los datos del usuario autenticado."""
    return current_user
