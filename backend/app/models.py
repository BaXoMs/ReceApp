from sqlalchemy import Column, Integer, String, Float, ForeignKey, Text
from sqlalchemy.orm import relationship

from .database import Base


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

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(150), nullable=False)
    categoria_id = Column(Integer, ForeignKey("categorias.id"), nullable=False)
    porciones_base = Column(Integer, nullable=False, default=4)
    descripcion = Column(Text, nullable=True)
    foto_url = Column(String(500), nullable=True)
    tiempo_preparacion = Column(Integer, nullable=True)  # minutos
    tiempo_coccion = Column(Integer, nullable=True)      # minutos
    dificultad = Column(String(50), nullable=True)       # fácil, media, difícil

    categoria = relationship("Categoria", back_populates="recetas")
    ingredientes = relationship(
        "Ingrediente", back_populates="receta", cascade="all, delete-orphan"
    )
    pasos = relationship(
        "Paso", back_populates="receta", cascade="all, delete-orphan",
        order_by="Paso.orden",
    )


class Ingrediente(Base):
    __tablename__ = "ingredientes"

    id = Column(Integer, primary_key=True, index=True)
    receta_id = Column(Integer, ForeignKey("recetas.id"), nullable=False)
    nombre = Column(String(150), nullable=False)
    cantidad_base = Column(Float, nullable=False)
    unidad = Column(String(30), nullable=True)  # g, kg, ml, l, pieza, taza, etc.

    receta = relationship("Receta", back_populates="ingredientes")


class Paso(Base):
    __tablename__ = "pasos"

    id = Column(Integer, primary_key=True, index=True)
    receta_id = Column(Integer, ForeignKey("recetas.id"), nullable=False)
    orden = Column(Integer, nullable=False)
    texto = Column(Text, nullable=False)
    tiempo_estimado = Column(Integer, nullable=True)  # minutos

    receta = relationship("Receta", back_populates="pasos")


class Molde(Base):
    __tablename__ = "moldes"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), nullable=False)
    tipo = Column(String(50), nullable=False)  # redondo, rectangular, bundt, etc.
    medidas = Column(String(100), nullable=True)  # ej. "25x11 cm" o "diametro 20cm"
    capacidad_litros = Column(Float, nullable=True)
