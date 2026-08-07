"""
Script de seed. Corre con:

    python -m app.seed

Borra la base de datos de desarrollo y crea las categorías base:
- Panadería (dulce, salada)
- Pizzas
- Bebidas (frías, calientes)
- Recetas de comida
Y algunas recetas de ejemplo.
"""
import os
from . import models
from .database import Base, engine, SessionLocal

# Eliminar DB SQLite anterior si existe para recrear con los nuevos campos
if os.path.exists("recetapp.db"):
    os.remove("recetapp.db")

Base.metadata.create_all(bind=engine)
db = SessionLocal()

try:
    # --- CATEGORÍAS RAÍZ ---
    panaderia = models.Categoria(nombre="Panadería")
    pizzas = models.Categoria(nombre="Pizzas")
    bebidas = models.Categoria(nombre="Bebidas")
    recetas_comida = models.Categoria(nombre="Recetas de comida")
    
    db.add_all([panaderia, pizzas, bebidas, recetas_comida])
    db.commit()
    
    # --- SUBCATEGORÍAS ---
    pan_salado = models.Categoria(nombre="Pan salado", categoria_padre_id=panaderia.id)
    pan_dulce = models.Categoria(nombre="Pan dulce", categoria_padre_id=panaderia.id)
    bebidas_frias = models.Categoria(nombre="Bebidas frías", categoria_padre_id=bebidas.id)
    bebidas_calientes = models.Categoria(nombre="Bebidas calientes", categoria_padre_id=bebidas.id)
    
    db.add_all([pan_salado, pan_dulce, bebidas_frias, bebidas_calientes])
    db.commit()

    # --- RECETA DE EJEMPLO: PAN DULCE ---
    panque = models.Receta(
        nombre="Panqué de plátano",
        categoria_id=pan_dulce.id,
        porciones_base=8,
        descripcion="Panqué húmedo de plátano maduro, ideal para acompañar el café.",
        tiempo_preparacion=15,
        tiempo_coccion=50,
        dificultad="Fácil"
    )
    panque.ingredientes = [
        models.Ingrediente(nombre="Plátano maduro", cantidad_base=3, unidad="pieza"),
        models.Ingrediente(nombre="Huevo grande", cantidad_base=2, unidad="pieza"),
        models.Ingrediente(nombre="Harina de trigo", cantidad_base=250, unidad="g"),
        models.Ingrediente(nombre="Azúcar", cantidad_base=150, unidad="g"),
        models.Ingrediente(nombre="Mantequilla", cantidad_base=100, unidad="g"),
    ]
    panque.pasos = [
        models.Paso(orden=1, texto="Machacar los plátanos hasta hacer puré.", tiempo_estimado=5),
        models.Paso(orden=2, texto="Batir mantequilla con azúcar hasta acremar.", tiempo_estimado=5),
        models.Paso(orden=3, texto="Agregar huevos uno a uno, luego el puré de plátano.", tiempo_estimado=5),
        models.Paso(orden=4, texto="Incorporar la harina con movimientos envolventes.", tiempo_estimado=5),
        models.Paso(orden=5, texto="Hornear a 180°C por 45-50 minutos.", tiempo_estimado=50),
    ]
    db.add(panque)

    # --- RECETA DE EJEMPLO: PIZZA ---
    pizza = models.Receta(
        nombre="Masa de Pizza Napolitana",
        categoria_id=pizzas.id,
        porciones_base=4,
        descripcion="Masa base de pizza de larga fermentación.",
        tiempo_preparacion=30,
        tiempo_coccion=5,
        dificultad="Media"
    )
    pizza.ingredientes = [
        models.Ingrediente(nombre="Harina 00", cantidad_base=600, unidad="g"),
        models.Ingrediente(nombre="Agua tibia", cantidad_base=390, unidad="ml"),
        models.Ingrediente(nombre="Sal fina", cantidad_base=15, unidad="g"),
        models.Ingrediente(nombre="Levadura fresca", cantidad_base=2, unidad="g"),
    ]
    db.add(pizza)

    db.commit()

    print("Seed completo: Base de datos recreada con nuevas categorías y campos.")
finally:
    db.close()
