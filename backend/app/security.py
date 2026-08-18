"""
Módulo de seguridad centralizado.

Responsabilidades:
  - Hashing de contraseñas con Argon2id (Capa 1)
  - Creación y verificación de JWT de vida corta (Capa 6)

¿Por qué Argon2id?
  - Diseñado para ser lento y resistente a GPUs (bcrypt también sirve pero Argon2id es el estándar moderno).
  - El salt se genera automáticamente — nunca lo manejamos a mano.
  - Ganador de la Password Hashing Competition (2015).
"""
import os
from datetime import datetime, timedelta, timezone

from jose import JWTError, jwt
from passlib.context import CryptContext

# ── Argon2id context ──────────────────────────────────────────────────────────
# schemes=["argon2"] usa argon2id por defecto (el más seguro de la familia).
# deprecated="auto" permite migrar hashes viejos automáticamente si algún día
# cambiaras el scheme.
pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")


def hash_password(password: str) -> str:
    """Devuelve un hash Argon2id listo para guardar en DB."""
    return pwd_context.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    """Verifica contraseña contra su hash. Timing-safe por diseño de passlib."""
    return pwd_context.verify(plain, hashed)


# ── JWT ───────────────────────────────────────────────────────────────────────
# La clave DEBE venir de variable de entorno en producción.
# En dev usamos un fallback inseguro para no bloquear el arranque.
JWT_SECRET = os.getenv("JWT_SECRET", "dev-only-insecure-secret-change-in-prod")
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30"))
REFRESH_TOKEN_EXPIRE_DAYS = int(os.getenv("REFRESH_TOKEN_EXPIRE_DAYS", "7"))


def create_access_token(data: dict) -> str:
    """
    JWT de vida corta (30 min por defecto).
    'sub' debe ser el user_id como string.
    """
    payload = data.copy()
    payload["exp"] = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    payload["type"] = "access"
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def create_refresh_token(data: dict) -> str:
    """JWT de vida larga (7 días) para renovar el access token."""
    payload = data.copy()
    payload["exp"] = datetime.now(timezone.utc) + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    payload["type"] = "refresh"
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def decode_token(token: str) -> dict:
    """
    Decodifica y valida un JWT.
    Lanza JWTError si el token es inválido o expiró.
    """
    return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
