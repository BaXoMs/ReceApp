"""
Configuración de la base de datos.

Desarrollo local → SQLite (sin variables de entorno).
Producción       → Postgres via DATABASE_URL inyectada por Coolify.

Para Postgres con TLS:
  DATABASE_URL=postgresql://user:pass@host:5432/db?sslmode=require
"""
import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./recetapp.db")

# SQLite necesita check_same_thread=False (no aplica a Postgres)
connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

# Para Postgres en producción agrega: connect_args={"sslmode": "require"}
engine = create_engine(DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    """Dependency de FastAPI: entrega sesión de DB y la cierra al final."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
