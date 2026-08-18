import os
import glob
import re

directory = "/home/baxoms/Documentos/BaXoMs-Workflow/ReceApp/frontend/src/screens/"
files = glob.glob(directory + "*.tsx")

for filepath in files:
    with open(filepath, 'r') as f:
        content = f.read()
    
    original = content
    
    # Imports
    content = content.replace(
        'import { imagenParaCategoria, imagenParaReceta } from "../api/foodImages";',
        'import { getSourceParaCategoria, getSourceParaReceta } from "../api/foodImages";'
    )
    content = content.replace(
        'import { imagenParaCategoria } from "../api/foodImages";',
        'import { getSourceParaCategoria } from "../api/foodImages";'
    )
    content = content.replace(
        'import { imagenParaReceta } from "../api/foodImages";',
        'import { getSourceParaReceta } from "../api/foodImages";'
    )
    
    # Usages Categoria
    content = re.sub(
        r'source=\{\{\s*uri:\s*imagenParaCategoria\((.*?)\)\s*\}\}',
        r'source={getSourceParaCategoria(\1)}',
        content
    )
    
    # Usages Receta with foto_url fallback
    # source={{ uri: item.foto_url || imagenParaReceta(item.nombre) }} -> source={getSourceParaReceta(item)}
    content = re.sub(
        r'source=\{\{\s*uri:\s*([a-zA-Z0-9_]+)\.foto_url\s*\|\|\s*imagenParaReceta\(\1\.nombre\)\s*\}\}',
        r'source={getSourceParaReceta(\1)}',
        content
    )
    
    # Usages Receta simple
    # source={{ uri: imagenParaReceta(item.nombre) }} -> source={getSourceParaReceta(item)}
    content = re.sub(
        r'source=\{\{\s*uri:\s*imagenParaReceta\(([a-zA-Z0-9_]+)\.nombre\)\s*\}\}',
        r'source={getSourceParaReceta(\1)}',
        content
    )

    if content != original:
        with open(filepath, 'w') as f:
            f.write(content)
        print(f"Updated {os.path.basename(filepath)}")
