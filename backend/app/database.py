"""
Configuración de la base de datos.

Por default usa SQLite (recetapp.db) para poder correr el backend
sin depender de Docker mientras se desarrolla localmente.

Para usar Postgres (recomendado para docker-compose / EasyPanel),
seteá la variable de entorno DATABASE_URL, por ejemplo:

    DATABASE_URL=postgresql://recetapp:recetapp@localhost:5432/recetapp
"""
import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./recetapp.db")

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    """Dependency de FastAPI: entrega una sesión de DB y la cierra al final."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
