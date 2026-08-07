from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/recetas", tags=["recetas"])


@router.get("/", response_model=list[schemas.RecetaResumen])
def listar_recetas(
    categoria_id: int | None = Query(default=None),
    db: Session = Depends(get_db),
):
    q = db.query(models.Receta)
    if categoria_id is not None:
        q = q.filter(models.Receta.categoria_id == categoria_id)
    return q.all()


@router.post("/", response_model=schemas.Receta, status_code=201)
def crear_receta(receta: schemas.RecetaCreate, db: Session = Depends(get_db)):
    categoria = db.get(models.Categoria, receta.categoria_id)
    if not categoria:
        raise HTTPException(404, "categoria_id no existe")

    data = receta.model_dump(exclude={"ingredientes", "pasos"})
    nueva = models.Receta(**data)

    for ing in receta.ingredientes:
        nueva.ingredientes.append(models.Ingrediente(**ing.model_dump()))
    for paso in receta.pasos:
        nueva.pasos.append(models.Paso(**paso.model_dump()))

    db.add(nueva)
    db.commit()
    db.refresh(nueva)
    return nueva


@router.get("/{receta_id}", response_model=schemas.Receta)
def obtener_receta(receta_id: int, db: Session = Depends(get_db)):
    receta = db.get(models.Receta, receta_id)
    if not receta:
        raise HTTPException(404, "Receta no encontrada")
    return receta


@router.delete("/{receta_id}", status_code=204)
def eliminar_receta(receta_id: int, db: Session = Depends(get_db)):
    receta = db.get(models.Receta, receta_id)
    if not receta:
        raise HTTPException(404, "Receta no encontrada")
    db.delete(receta)
    db.commit()


@router.post("/{receta_id}/escalar", response_model=schemas.EscaladoResponse)
def escalar_receta(
    receta_id: int,
    body: schemas.EscaladoRequest,
    db: Session = Depends(get_db),
):
    """
    Endpoint determinístico de escalado (Fase 2 del plan).

    Este es el único lugar donde se calculan cantidades: el agente
    conversacional (Fase 3) SIEMPRE debe llamar a este endpoint en
    lugar de calcular por su cuenta.
    """
    receta = db.get(models.Receta, receta_id)
    if not receta:
        raise HTTPException(404, "Receta no encontrada")
    if body.porciones_deseadas <= 0:
        raise HTTPException(400, "porciones_deseadas debe ser mayor a 0")

    factor = body.porciones_deseadas / receta.porciones_base

    ingredientes_escalados = [
        schemas.IngredienteEscalado(
            nombre=ing.nombre,
            cantidad=round(ing.cantidad_base * factor, 2),
            unidad=ing.unidad,
        )
        for ing in receta.ingredientes
    ]

    return schemas.EscaladoResponse(
        receta_id=receta.id,
        receta_nombre=receta.nombre,
        porciones_base=receta.porciones_base,
        porciones_deseadas=body.porciones_deseadas,
        factor_escalado=round(factor, 4),
        ingredientes=ingredientes_escalados,
    )
