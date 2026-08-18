from sqlalchemy import Column, Integer, String, Float, ForeignKey, Text, Boolean, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime, timezone

from .database import Base


class Usuario(Base):
    """
    Modelo de usuario.

    La contraseña NUNCA se guarda en texto plano — solo el hash Argon2id.
    El email se indexa para acelerar el lookup en login, pero no se cifra
    a nivel de columna (overkill para un proyecto personal — el hash+TLS es suficiente).
    Si en el futuro guardás tokens OAuth de terceros, esos SÍ merecen cifrado de columna.
    """
    __tablename__ = "usuarios"

    id               = Column(Integer, primary_key=True, index=True)
    email            = Column(String(255), unique=True, index=True, nullable=False)
    nombre           = Column(String(150), nullable=False)
    hashed_password  = Column(String(255), nullable=False)   # Argon2id hash
    genero           = Column(String(20), nullable=True)      # "hombre" | "mujer"
    bio              = Column(Text, nullable=True)
    avatar_url       = Column(String(500), nullable=True)
    is_active        = Column(Boolean, default=True, nullable=False)
    created_at       = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    recetas = relationship("Receta", back_populates="autor", cascade="all, delete-orphan")


class Categoria(Base):
    __tablename__ = "categorias"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), nullable=False)
    categoria_padre_id = Column(Integer, ForeignKey("categorias.id"), nullable=True)

    subcategorias = relationship(
        "Categoria",
        backref="categoria_padre",
        remote_side=[id],
    )
    recetas = relationship("Receta", back_populates="categoria")


class Receta(Base):
    __tablename__ = "recetas"

    id                 = Column(Integer, primary_key=True, index=True)
    nombre             = Column(String(150), nullable=False)
    categoria_id       = Column(Integer, ForeignKey("categorias.id"), nullable=False)
    autor_id           = Column(Integer, ForeignKey("usuarios.id"), nullable=True)  # nullable para recetas del sistema
    porciones_base     = Column(Integer, nullable=False, default=4)
    descripcion        = Column(Text, nullable=True)
    foto_url           = Column(String(500), nullable=True)
    tiempo_preparacion = Column(Integer, nullable=True)  # minutos
    tiempo_coccion     = Column(Integer, nullable=True)  # minutos
    dificultad         = Column(String(50), nullable=True)
    created_at         = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    categoria   = relationship("Categoria", back_populates="recetas")
    autor       = relationship("Usuario", back_populates="recetas")
    ingredientes = relationship(
        "Ingrediente", back_populates="receta", cascade="all, delete-orphan"
    )
    pasos = relationship(
        "Paso", back_populates="receta", cascade="all, delete-orphan",
        order_by="Paso.orden",
    )


class Ingrediente(Base):
    __tablename__ = "ingredientes"

    id           = Column(Integer, primary_key=True, index=True)
    receta_id    = Column(Integer, ForeignKey("recetas.id"), nullable=False)
    nombre       = Column(String(150), nullable=False)
    cantidad_base = Column(Float, nullable=False)
    unidad       = Column(String(30), nullable=True)

    receta = relationship("Receta", back_populates="ingredientes")


class Paso(Base):
    __tablename__ = "pasos"

    id              = Column(Integer, primary_key=True, index=True)
    receta_id       = Column(Integer, ForeignKey("recetas.id"), nullable=False)
    orden           = Column(Integer, nullable=False)
    texto           = Column(Text, nullable=False)
    tiempo_estimado = Column(Integer, nullable=True)

    receta = relationship("Receta", back_populates="pasos")


class Molde(Base):
    __tablename__ = "moldes"

    id               = Column(Integer, primary_key=True, index=True)
    nombre           = Column(String(100), nullable=False)
    tipo             = Column(String(50), nullable=False)
    medidas          = Column(String(100), nullable=True)
    capacidad_litros = Column(Float, nullable=True)
