import sys
from PIL import Image
import os

def slice_avatars(filepath):
    img = Image.open(filepath)
    w, h = img.size
    # It's a woman on left, man on right
    # Split exactly in half
    left = img.crop((0, 0, w//2, h))
    right = img.crop((w//2, 0, w, h))
    
    # Save them
    left.save('avatar_mujer.png')
    right.save('avatar_hombre.png')
    print("Avatars sliced.")

def slice_food_grid(filepath):
    img = Image.open(filepath)
    w, h = img.size
    
    # It's a 3x2 grid (3 columns, 2 rows) based on typical generations
    # Let's crop them into 6 pieces
    col_w = w // 3
    row_h = h // 2
    
    # Names based on prompt: pan dulce, pizzas, pan salado, bebida fria, bebida caliente, recetas de comida
    # Assuming order:
    # row 0, col 0: Pizza
    # row 0, col 1: Comida (Paella)
    # row 0, col 2: Pan Salado (Bread)
    # row 1, col 0: Pan Dulce (Cinnamon roll)
    # row 1, col 1: Bebida Fria
    # row 1, col 2: Bebida Caliente
    
    names = [
        "pizza.png", "comida.png", "pan_salado.png",
        "pan_dulce.png", "bebida_fria.png", "bebida_caliente.png"
    ]
    
    idx = 0
    for r in range(2):
        for c in range(3):
            left = c * col_w
            upper = r * row_h
            right = (c + 1) * col_w
            lower = (r + 1) * row_h
            
            piece = img.crop((left, upper, right, lower))
            piece.save(names[idx])
            idx += 1
            
    print("Food sliced.")

if __name__ == "__main__":
    import shutil
    # Copy images here
    shutil.copy("/home/baxoms/.gemini/antigravity/brain/50795238-74fc-4f74-b20c-4bb40ef7c469/media__1786420635659.png", "raw_avatars.png")
    shutil.copy("/home/baxoms/.gemini/antigravity/brain/50795238-74fc-4f74-b20c-4bb40ef7c469/media__1786420373331.png", "raw_food.png")
    
    slice_avatars("raw_avatars.png")
    slice_food_grid("raw_food.png")
