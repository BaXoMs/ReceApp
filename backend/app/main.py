from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import models
from .database import engine
from .routers import categorias, recetas, agente

models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="RecetApp API",
    description="Backend de RecetApp: recetas, categorías y escalado de porciones.",
    version="0.1.0",
)

# CORS abierto para desarrollo (la app Expo corre en otro puerto/host).
# En producción conviene restringir allow_origins a los dominios reales.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(categorias.router)
app.include_router(recetas.router)
app.include_router(agente.router)


@app.get("/")
def root():
    return {"status": "ok", "service": "recetapp-backend"}
