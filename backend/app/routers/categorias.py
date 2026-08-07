from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/categorias", tags=["categorias"])


@router.get("/", response_model=list[schemas.Categoria])
def listar_categorias(db: Session = Depends(get_db)):
    return db.query(models.Categoria).all()


@router.post("/", response_model=schemas.Categoria, status_code=201)
def crear_categoria(categoria: schemas.CategoriaCreate, db: Session = Depends(get_db)):
    if categoria.categoria_padre_id is not None:
        padre = db.get(models.Categoria, categoria.categoria_padre_id)
        if not padre:
            raise HTTPException(404, "categoria_padre_id no existe")

    nueva = models.Categoria(**categoria.model_dump())
    db.add(nueva)
    db.commit()
    db.refresh(nueva)
    return nueva


@router.get("/{categoria_id}", response_model=schemas.Categoria)
def obtener_categoria(categoria_id: int, db: Session = Depends(get_db)):
    categoria = db.get(models.Categoria, categoria_id)
    if not categoria:
        raise HTTPException(404, "Categoría no encontrada")
    return categoria


@router.delete("/{categoria_id}", status_code=204)
def eliminar_categoria(categoria_id: int, db: Session = Depends(get_db)):
    categoria = db.get(models.Categoria, categoria_id)
    if not categoria:
        raise HTTPException(404, "Categoría no encontrada")
    db.delete(categoria)
    db.commit()
