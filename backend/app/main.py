from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

from . import models
from .database import engine
from .routers import categorias, recetas, agente, auth as auth_router

models.Base.metadata.create_all(bind=engine)

# ── Rate limiter global (Capa 6) ─────────────────────────────────────────────
limiter = Limiter(key_func=get_remote_address)

app = FastAPI(
    title="RecetApp API",
    description="Backend de RecetApp: recetas, categorías y escalado de porciones.",
    version="0.2.0",
)

# Adjuntar el limiter al estado de la app
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# ── CORS (Capa 2 — restringir en producción) ─────────────────────────────────
# En producción cambia allow_origins a los dominios reales de tu app.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # ← ajustar en producción
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(auth_router.router)
app.include_router(categorias.router)
app.include_router(recetas.router)
app.include_router(agente.router)


@app.get("/")
def root():
    return {"status": "ok", "service": "recetapp-backend", "version": "0.2.0"}
