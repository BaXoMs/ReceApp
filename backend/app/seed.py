"""
Script de seed. Corre con:

    python -m app.seed

Borra la base de datos de desarrollo y crea las categorías base:
- Panadería (dulce, salada)
- Pizzas
- Bebidas (frías, calientes)
- Recetas de comida
Y puebla la base con 10 recetas.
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

    # ==========================
    # 🥐 PANADERÍA DULCE
    # ==========================

    # 1. Panqué Marmoleado
    r1 = models.Receta(
        nombre="Panqué Marmoleado",
        categoria_id=pan_dulce.id,
        porciones_base=8,
        descripcion="Un clásico bizcocho suave que combina vainilla y chocolate.\nPorción nutricional (aprox. 1 rebanada): 320 kcal | Proteínas: 5g | Grasas: 16g | Carbohidratos: 40g",
        tiempo_preparacion=15,
        tiempo_coccion=45,
        dificultad="Fácil"
    )
    r1.ingredientes = [
        models.Ingrediente(nombre="Harina de trigo", cantidad_base=250, unidad="g"),
        models.Ingrediente(nombre="Azúcar", cantidad_base=150, unidad="g"),
        models.Ingrediente(nombre="Mantequilla (temperatura ambiente)", cantidad_base=150, unidad="g"),
        models.Ingrediente(nombre="Huevos", cantidad_base=3, unidad="pzas"),
        models.Ingrediente(nombre="Leche", cantidad_base=120, unidad="ml"),
        models.Ingrediente(nombre="Polvo para hornear", cantidad_base=2, unidad="cdtas"),
        models.Ingrediente(nombre="Extracto de vainilla", cantidad_base=1, unidad="cdta"),
        models.Ingrediente(nombre="Cacao en polvo", cantidad_base=3, unidad="cdas"),
    ]
    r1.pasos = [
        models.Paso(orden=1, texto="Precalienta el horno a 180°C. Engrasa y enharina un molde para panqué."),
        models.Paso(orden=2, texto="En un tazón, bate la mantequilla con el azúcar hasta que quede cremosa y pálida."),
        models.Paso(orden=3, texto="Agrega los huevos uno a uno, batiendo bien, y luego la vainilla."),
        models.Paso(orden=4, texto="Mezcla la harina con el polvo para hornear. Incorpórala a la mezcla de mantequilla alternando con la leche."),
        models.Paso(orden=5, texto="Divide la masa a la mitad. A una mitad, agrégale el cacao y mezcla bien."),
        models.Paso(orden=6, texto="Vierte cucharadas alternas de ambas masas en el molde. Pasa un palillo en forma de 'ocho' para marmolear."),
        models.Paso(orden=7, texto="Hornea por 40-45 minutos. Deja enfriar 10 minutos antes de desmoldar.", tiempo_estimado=45),
    ]

    # 2. Pan Caracol Bicolor
    r2 = models.Receta(
        nombre="Pan Caracol Bicolor",
        categoria_id=pan_dulce.id,
        porciones_base=10,
        descripcion="Pan dulce esponjoso enrollado formando una espiral de dos colores.\nPorción nutricional (aprox. 1 pieza): 290 kcal | Proteínas: 7g | Grasas: 12g | Carbohidratos: 42g",
        tiempo_preparacion=120,
        tiempo_coccion=35,
        dificultad="Media"
    )
    r2.ingredientes = [
        models.Ingrediente(nombre="Harina de fuerza", cantidad_base=500, unidad="g"),
        models.Ingrediente(nombre="Levadura seca", cantidad_base=10, unidad="g"),
        models.Ingrediente(nombre="Leche tibia", cantidad_base=200, unidad="ml"),
        models.Ingrediente(nombre="Azúcar", cantidad_base=80, unidad="g"),
        models.Ingrediente(nombre="Huevo", cantidad_base=1, unidad="pza"),
        models.Ingrediente(nombre="Mantequilla derretida", cantidad_base=60, unidad="g"),
        models.Ingrediente(nombre="Sal", cantidad_base=1, unidad="pizca"),
        models.Ingrediente(nombre="Cacao en polvo (mezclado con 2 cdas de agua)", cantidad_base=30, unidad="g"),
    ]
    r2.pasos = [
        models.Paso(orden=1, texto="Mezcla la harina, levadura, azúcar y sal. Añade la leche, el huevo y la mantequilla. Amasa hasta tener una masa lisa (unos 10 mins).", tiempo_estimado=10),
        models.Paso(orden=2, texto="Divide la masa a la mitad. A una mitad, incorpórale la pasta de cacao y amasa hasta que quede de un color chocolate uniforme."),
        models.Paso(orden=3, texto="Deja reposar ambas masas en tazones separados y cubiertos por 1 hora (hasta que dupliquen su tamaño).", tiempo_estimado=60),
        models.Paso(orden=4, texto="Estira ambas masas con un rodillo formando dos rectángulos del mismo tamaño (aprox. 5 mm de grosor)."),
        models.Paso(orden=5, texto="Coloca el rectángulo de chocolate sobre el de vainilla. Enrolla ambos juntos por el lado más largo, formando un cilindro apretado."),
        models.Paso(orden=6, texto="Coloca el rollo en un molde engrasado. Deja reposar 45 minutos.", tiempo_estimado=45),
        models.Paso(orden=7, texto="Hornea a 180°C por 30-35 minutos.", tiempo_estimado=35),
    ]

    # 3. Pastel de Manzana y Avena
    r3 = models.Receta(
        nombre="Pastel de Manzana y Avena",
        categoria_id=pan_dulce.id,
        porciones_base=8,
        descripcion="Bizcocho húmedo, ideal para desayunos.\nPorción nutricional (aprox. 1 rebanada): 250 kcal | Proteínas: 6g | Grasas: 10g | Carbohidratos: 35g",
        tiempo_preparacion=15,
        tiempo_coccion=40,
        dificultad="Fácil"
    )
    r3.ingredientes = [
        models.Ingrediente(nombre="Avena molida", cantidad_base=200, unidad="g"),
        models.Ingrediente(nombre="Manzanas rojas (peladas y ralladas)", cantidad_base=2, unidad="pzas"),
        models.Ingrediente(nombre="Huevos", cantidad_base=3, unidad="pzas"),
        models.Ingrediente(nombre="Aceite", cantidad_base=100, unidad="ml"),
        models.Ingrediente(nombre="Azúcar mascabado", cantidad_base=100, unidad="g"),
        models.Ingrediente(nombre="Canela", cantidad_base=1, unidad="cdta"),
        models.Ingrediente(nombre="Polvo para hornear", cantidad_base=1, unidad="cdta"),
    ]
    r3.pasos = [
        models.Paso(orden=1, texto="Precalienta el horno a 180°C y engrasa un molde."),
        models.Paso(orden=2, texto="Bate los huevos con el aceite y el azúcar mascabado."),
        models.Paso(orden=3, texto="Agrega la avena molida, la canela y el polvo para hornear."),
        models.Paso(orden=4, texto="Incorpora la manzana rallada con movimientos envolventes."),
        models.Paso(orden=5, texto="Vierte en el molde y hornea por 35-40 minutos.", tiempo_estimado=40),
    ]

    # 4. Pastel de Zanahoria y Avena
    r4 = models.Receta(
        nombre="Pastel de Zanahoria y Avena",
        categoria_id=pan_dulce.id,
        porciones_base=8,
        descripcion="Variante del clásico carrot cake, pero con base de avena.\nPorción nutricional (aprox. 1 rebanada): 265 kcal | Proteínas: 6g | Grasas: 11g | Carbohidratos: 36g",
        tiempo_preparacion=15,
        tiempo_coccion=40,
        dificultad="Fácil"
    )
    r4.ingredientes = [
        models.Ingrediente(nombre="Avena molida", cantidad_base=200, unidad="g"),
        models.Ingrediente(nombre="Zanahorias grandes (ralladas finas)", cantidad_base=2, unidad="pzas"),
        models.Ingrediente(nombre="Huevos", cantidad_base=3, unidad="pzas"),
        models.Ingrediente(nombre="Aceite", cantidad_base=100, unidad="ml"),
        models.Ingrediente(nombre="Azúcar", cantidad_base=100, unidad="g"),
        models.Ingrediente(nombre="Polvo para hornear", cantidad_base=1, unidad="cdta"),
        models.Ingrediente(nombre="Nuez moscada y jengibre", cantidad_base=1, unidad="pizca"),
    ]
    r4.pasos = [
        models.Paso(orden=1, texto="Precalienta a 180°C y prepara tu molde."),
        models.Paso(orden=2, texto="Bate los ingredientes líquidos (huevos, aceite) junto con el azúcar."),
        models.Paso(orden=3, texto="Integra los secos: avena, polvo para hornear y especias."),
        models.Paso(orden=4, texto="Añade la zanahoria rallada, asegurando que se distribuya bien."),
        models.Paso(orden=5, texto="Hornea de 35 a 40 minutos. Deja enfriar.", tiempo_estimado=40),
    ]

    # ==========================
    # 🥖 PANADERÍA SALADA
    # ==========================

    # 5. Pan Blanco
    r5 = models.Receta(
        nombre="Pan Blanco",
        categoria_id=pan_salado.id,
        porciones_base=12,
        descripcion="Pan de molde suave y tradicional.\nPorción nutricional (aprox. 1 rebanada): 110 kcal | Proteínas: 3g | Grasas: 1.5g | Carbohidratos: 21g",
        tiempo_preparacion=120,
        tiempo_coccion=35,
        dificultad="Media"
    )
    r5.ingredientes = [
        models.Ingrediente(nombre="Harina de fuerza blanca", cantidad_base=500, unidad="g"),
        models.Ingrediente(nombre="Agua tibia", cantidad_base=300, unidad="ml"),
        models.Ingrediente(nombre="Levadura seca", cantidad_base=7, unidad="g"),
        models.Ingrediente(nombre="Sal", cantidad_base=10, unidad="g"),
        models.Ingrediente(nombre="Aceite de oliva", cantidad_base=20, unidad="ml"),
    ]
    r5.pasos = [
        models.Paso(orden=1, texto="Disuelve la levadura en el agua tibia con una pizca de la harina."),
        models.Paso(orden=2, texto="Mezcla la harina restante con la sal en un tazón grande. Añade el agua con levadura y el aceite."),
        models.Paso(orden=3, texto="Amasa por 10-15 minutos hasta tener una masa elástica y lisa.", tiempo_estimado=15),
        models.Paso(orden=4, texto="Primer reposo: 1 hora, cubierto, hasta que duplique volumen.", tiempo_estimado=60),
        models.Paso(orden=5, texto="Desgasifica, dale forma de cilindro y colócalo en un molde rectangular (ideal de 25 cm)."),
        models.Paso(orden=6, texto="Segundo reposo: 45 minutos.", tiempo_estimado=45),
        models.Paso(orden=7, texto="Hornea a 200°C por 30-35 minutos.", tiempo_estimado=35),
    ]

    # 6. Pan de Ajo
    r6 = models.Receta(
        nombre="Pan de Ajo",
        categoria_id=pan_salado.id,
        porciones_base=10,
        descripcion="Masa blanca aromatizada y enriquecida con ajo.\nPorción nutricional (aprox. 1 rebanada): 130 kcal | Proteínas: 3g | Grasas: 3g | Carbohidratos: 22g",
        tiempo_preparacion=120,
        tiempo_coccion=35,
        dificultad="Media"
    )
    r6.ingredientes = [
        models.Ingrediente(nombre="Harina de fuerza", cantidad_base=500, unidad="g"),
        models.Ingrediente(nombre="Agua tibia", cantidad_base=300, unidad="ml"),
        models.Ingrediente(nombre="Levadura", cantidad_base=7, unidad="g"),
        models.Ingrediente(nombre="Sal", cantidad_base=10, unidad="g"),
        models.Ingrediente(nombre="Aceite de oliva", cantidad_base=30, unidad="ml"),
        models.Ingrediente(nombre="Dientes de ajo (asados y hechos puré)", cantidad_base=4, unidad="pzas"),
        models.Ingrediente(nombre="Perejil seco", cantidad_base=1, unidad="cda"),
    ]
    r6.pasos = [
        models.Paso(orden=1, texto="Prepara la masa base, pero al añadir los líquidos, incorpora el puré de ajos y el perejil."),
        models.Paso(orden=2, texto="Amasa intensamente hasta integrar todo.", tiempo_estimado=15),
        models.Paso(orden=3, texto="Deja fermentar 1 hora.", tiempo_estimado=60),
        models.Paso(orden=4, texto="Forma la hogaza o colócalo en molde, y deja fermentar otros 45 minutos.", tiempo_estimado=45),
        models.Paso(orden=5, texto="Hornea a 200°C por 35 minutos.", tiempo_estimado=35),
    ]

    # 7. Pan Integral
    r7 = models.Receta(
        nombre="Pan Integral",
        categoria_id=pan_salado.id,
        porciones_base=12,
        descripcion="Pan nutritivo y con fibra.\nPorción nutricional (aprox. 1 rebanada): 100 kcal | Proteínas: 4.5g | Grasas: 1.5g | Carbohidratos: 18g",
        tiempo_preparacion=120,
        tiempo_coccion=40,
        dificultad="Media"
    )
    r7.ingredientes = [
        models.Ingrediente(nombre="Harina 100% integral", cantidad_base=500, unidad="g"),
        models.Ingrediente(nombre="Agua tibia", cantidad_base=320, unidad="ml"),
        models.Ingrediente(nombre="Levadura seca", cantidad_base=7, unidad="g"),
        models.Ingrediente(nombre="Sal", cantidad_base=10, unidad="g"),
        models.Ingrediente(nombre="Aceite de oliva", cantidad_base=2, unidad="cdas"),
    ]
    r7.pasos = [
        models.Paso(orden=1, texto="Mezcla la levadura con el agua tibia."),
        models.Paso(orden=2, texto="En un bol, integra la harina integral y la sal. Añade los líquidos."),
        models.Paso(orden=3, texto="Amasa por 12-15 minutos (la harina integral requiere más trabajo para desarrollar el gluten).", tiempo_estimado=15),
        models.Paso(orden=4, texto="Deja fermentar en bloque por 1 hora o hasta que crezca.", tiempo_estimado=60),
        models.Paso(orden=5, texto="Forma el pan, pásalo al molde o bandeja y deja reposar 45 minutos.", tiempo_estimado=45),
        models.Paso(orden=6, texto="Hornea a 200°C por 35-40 minutos.", tiempo_estimado=40),
    ]

    # ==========================
    # ☕ BEBIDAS
    # ==========================

    # 8. Leche con Chocolate
    r8 = models.Receta(
        nombre="Leche con Chocolate",
        categoria_id=bebidas_calientes.id,
        porciones_base=1,
        descripcion="Porción nutricional: 180 kcal | Proteínas: 8g | Grasas: 6g | Carbohidratos: 25g",
        tiempo_preparacion=5,
        tiempo_coccion=5,
        dificultad="Fácil"
    )
    r8.ingredientes = [
        models.Ingrediente(nombre="Leche (entera o de preferencia)", cantidad_base=250, unidad="ml"),
        models.Ingrediente(nombre="Cacao puro en polvo", cantidad_base=1.5, unidad="cdas"),
        models.Ingrediente(nombre="Azúcar", cantidad_base=1, unidad="cda"),
    ]
    r8.pasos = [
        models.Paso(orden=1, texto="Calienta la mitad de la leche en una olla pequeña.", tiempo_estimado=2),
        models.Paso(orden=2, texto="Agrega el cacao y el azúcar y bate vigorosamente con un batidor de globo hasta disolver todos los grumos."),
        models.Paso(orden=3, texto="Incorpora el resto de la leche, calienta un minuto más sin dejar hervir y sirve.", tiempo_estimado=3),
    ]

    # 9. Agua de Limón con Hierbabuena
    r9 = models.Receta(
        nombre="Agua de Limón con Hierbabuena",
        categoria_id=bebidas_frias.id,
        porciones_base=4,
        descripcion="Porción nutricional: 45 kcal | Proteínas: 0g | Grasas: 0g | Carbohidratos: 12g",
        tiempo_preparacion=10,
        tiempo_coccion=0,
        dificultad="Fácil"
    )
    r9.ingredientes = [
        models.Ingrediente(nombre="Agua", cantidad_base=1, unidad="L"),
        models.Ingrediente(nombre="Limones sin semilla (jugo)", cantidad_base=5, unidad="pzas"),
        models.Ingrediente(nombre="Hojas de hierbabuena fresca", cantidad_base=1, unidad="puñado"),
        models.Ingrediente(nombre="Azúcar o edulcorante", cantidad_base=4, unidad="cdas"),
        models.Ingrediente(nombre="Hielo", cantidad_base=1, unidad="taza"),
    ]
    r9.pasos = [
        models.Paso(orden=1, texto="En una licuadora, coloca un poco del agua, el jugo de limón, el azúcar y las hojas de hierbabuena lavadas."),
        models.Paso(orden=2, texto="Licúa ligeramente (solo un par de pulsos) para que la hierbabuena suelte su sabor pero no se deshaga por completo.", tiempo_estimado=2),
        models.Paso(orden=3, texto="Cuela la mezcla sobre una jarra, añade el resto del agua y bastante hielo."),
    ]

    # 10. Café solo
    r10 = models.Receta(
        nombre="Café solo (Café con café)",
        categoria_id=bebidas_calientes.id,
        porciones_base=1,
        descripcion="Porción nutricional: 2 kcal | Proteínas: 0g | Grasas: 0g | Carbohidratos: 0g",
        tiempo_preparacion=5,
        tiempo_coccion=0,
        dificultad="Fácil"
    )
    r10.ingredientes = [
        models.Ingrediente(nombre="Café en grano recién molido", cantidad_base=15, unidad="g"),
        models.Ingrediente(nombre="Agua caliente (90°C)", cantidad_base=250, unidad="ml"),
    ]
    r10.pasos = [
        models.Paso(orden=1, texto="Coloca el café molido en tu filtro o prensa francesa."),
        models.Paso(orden=2, texto="Vierte un poco de agua caliente para hacer una pre-infusión (floración) de 30 segundos.", tiempo_estimado=1),
        models.Paso(orden=3, texto="Vierte el resto del agua en movimientos circulares."),
        models.Paso(orden=4, texto="Si es prensa, deja reposar 4 minutos antes de bajar el émbolo. Sirve inmediatamente.", tiempo_estimado=4),
    ]

    db.add_all([r1, r2, r3, r4, r5, r6, r7, r8, r9, r10])
    db.commit()

    print("Seed completo: Base de datos recreada y poblada con 10 recetas.")
finally:
    db.close()
