import re

UNIDADES_CONOCIDAS = {
    "taza", "tazas", "tz", "tzs",
    "cucharada", "cucharadas", "cda", "cdas",
    "cucharadita", "cucharaditas", "cdta", "cdtas",
    "gramo", "gramos", "g", "gr", "grs",
    "kilogramo", "kilogramos", "kg", "kgs",
    "litro", "litros", "l", "lt", "lts",
    "mililitro", "mililitros", "ml", "mls",
    "onza", "onzas", "oz",
    "pizca", "pizcas", "punhado",
    "diente", "dientes",
    "tallo", "tallos",
    "hoja", "hojas",
    "pieza", "piezas", "pz", "pzs",
    "rebanada", "rebanadas", "rodaja", "rodajas"
}

def parsear_texto_receta(texto_bruto: str) -> dict:
    lineas = [linea.strip() for linea in texto_bruto.split('\n') if linea.strip()]
    
    if not lineas:
        return {}

    # Si es un solo párrafo gigante (texto en prosa), separar por puntos.
    is_prose = False
    if len(lineas) == 1 and '.' in lineas[0]:
        oraciones = [o.strip() for o in lineas[0].split('.') if o.strip()]
        if len(oraciones) > 1:
            lineas = oraciones
            is_prose = True

    resultado = {
        "nombre": "",
        "descripcion": "",
        "porciones_base": 4,
        "tiempo_preparacion": None,
        "tiempo_coccion": None,
        "dificultad": "Fácil",
        "categoria_id": 1,  # Por defecto
        "ingredientes": [],
        "pasos": []
    # Intentar buscar título
    idx_ingredientes = -1
    idx_pasos = -1

    for i, linea in enumerate(lineas):
        l_lower = linea.lower()
        if "ingrediente" in l_lower and idx_ingredientes == -1:
            idx_ingredientes = i
        elif ("paso" in l_lower or "preparaci" in l_lower or "instruccion" in l_lower or "elaboraci" in l_lower) and idx_pasos == -1:
            idx_pasos = i

    # MODO PROSA: Si no hay marcadores y el texto era un solo párrafo originalmente (aunque lo hayamos partido por puntos)
    if idx_ingredientes == -1 and idx_pasos == -1 and is_prose:
        resultado["nombre"] = "Receta Extraída"
        resultado["descripcion"] = lineas[0] if len(lineas) > 0 else ""
        
        # Buscar ingredientes con Regex en TODO el texto bruto
        # Busca: numero (opcional decimal/fracción) + espacio + unidad + "de" (opcional) + palabra
        patron = r'(\d+(?:[\.,]\d+)?(?:/\d+)?)\s*([a-zA-ZáéíóúÁÉÍÓÚ]+)\s*(?:de\s+)?([a-zA-ZáéíóúÁÉÍÓÚ\s]+?)(?=[,\.y]|$)'
        encontrados = re.findall(patron, texto_bruto)
        
        for cant_str, unidad_str, nombre_ing in encontrados:
            unidad_str_lower = unidad_str.lower()
            
            # Solo si la unidad parece una unidad o "plátanos", "huevos", etc.
            # En prosa es común que la unidad sea el nombre mismo (ej. "3 plátanos")
            unidad_final = ""
            nombre_final = nombre_ing.strip()
            
            if unidad_str_lower in UNIDADES_CONOCIDAS:
                unidad_final = unidad_str_lower
            else:
                # Si no es unidad conocida, entonces es parte del nombre
                nombre_final = f"{unidad_str} {nombre_ing}".strip()
                
            try:
                if "/" in cant_str:
                    num, den = cant_str.split("/")
                    cantidad = float(num) / float(den)
                else:
                    cantidad = float(cant_str.replace(",", "."))
            except:
                cantidad = 1.0
                
            resultado["ingredientes"].append({
                "nombre": nombre_final.capitalize(),
                "cantidad_base": round(cantidad, 2),
                "unidad": unidad_final
            })
            
        # Para pasos, tomar todas las oraciones
        for lin in lineas:
            lin_limpia = re.sub(r"^[-*•\d]+\.?\s*", "", lin)
            if lin_limpia and len(lin_limpia) > 10: # omitir oraciones muy cortas
                resultado["pasos"].append({
                    "texto": lin_limpia.capitalize(),
                    "tiempo_estimado": None
                })
        
        return resultado

    # MODO LÍNEAS NORMAL:
    if idx_ingredientes == -1 and idx_pasos == -1:
        resultado["nombre"] = lineas[0]
        mitad = len(lineas) // 2
        lineas_ingredientes = lineas[1:mitad]
        lineas_pasos = lineas[mitad:]
    else:
        # Título es lo que esté antes de ingredientes
        if idx_ingredientes > 0:
            resultado["nombre"] = lineas[0]
            if idx_ingredientes > 1:
                resultado["descripcion"] = " ".join(lineas[1:idx_ingredientes])
        else:
            resultado["nombre"] = "Receta Importada"

        # Calcular rangos
        start_ing = idx_ingredientes + 1 if idx_ingredientes != -1 else 1
        end_ing = idx_pasos if idx_pasos != -1 else len(lineas)
        start_pasos = idx_pasos + 1 if idx_pasos != -1 else len(lineas)

        lineas_ingredientes = lineas[start_ing:end_ing]
        lineas_pasos = lineas[start_pasos:]

    # Parsear ingredientes
    # Regex para extraer: (numero/fraccion opcional) (palabra opcional) (resto)
    # Ej: "1/2 taza de leche" -> (1/2) (taza) (de leche)
    regex_ingrediente = re.compile(r"^([\d\.,/]+)?\s*([a-zA-ZáéíóúÁÉÍÓÚ]+)?\s*(.*)$")

    for lin in lineas_ingredientes:
        # Limpiar bullets
        lin_limpia = re.sub(r"^[-*•]\s*", "", lin)
        match = regex_ingrediente.match(lin_limpia)
        if match:
            cant_str, palabra1, resto = match.groups()
            
            cantidad = 0.0
            if cant_str:
                # Convertir fracciones o comas
                try:
                    if "/" in cant_str:
                        num, den = cant_str.split("/")
                        cantidad = float(num) / float(den)
                    else:
                        cantidad = float(cant_str.replace(",", "."))
                except:
                    cantidad = 1.0
            else:
                cantidad = 1.0

            unidad = ""
            nombre_ing = ""

            # Verificar si la palabra1 es una unidad conocida
            if palabra1 and palabra1.lower() in UNIDADES_CONOCIDAS:
                unidad = palabra1.lower()
                nombre_ing = resto
            else:
                # Si no es unidad, la palabra1 forma parte del nombre
                nombre_ing = f"{palabra1 or ''} {resto}".strip()

            # Limpiar cosas extra para textos en prosa
            if nombre_ing:
                nombre_ing = re.sub(r'^(de\s+)', '', nombre_ing, flags=re.IGNORECASE)
                nombre_ing = nombre_ing.split(',')[0].split(' y ')[0].strip()

            if nombre_ing:
                resultado["ingredientes"].append({
                    "nombre": nombre_ing.capitalize(),
                    "cantidad_base": round(cantidad, 2),
                    "unidad": unidad
                })

    # Parsear pasos
    for lin in lineas_pasos:
        lin_limpia = re.sub(r"^[-*•\d]+\.?\s*", "", lin) # Limpia bullets o numeros "1. "
        if lin_limpia:
            resultado["pasos"].append({
                "texto": lin_limpia,
                "tiempo_estimado": None
            })

    return resultado
