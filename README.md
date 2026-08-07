# RecetApp

App personal de recetas con agente de porciones. Ver `plan_recetapp.pdf` para el plan completo (fases, arquitectura, modelo de datos).

## Estructura

```
recetapp/
├── backend/          # FastAPI + SQLAlchemy
│   └── app/
│       ├── main.py       # punto de entrada
│       ├── models.py     # modelos SQLAlchemy
│       ├── schemas.py    # schemas Pydantic
│       ├── database.py   # config de conexión
│       ├── seed.py       # datos iniciales (categorías + receta de ejemplo)
│       └── routers/
│           ├── categorias.py
│           └── recetas.py   # incluye el endpoint de escalado
└── frontend/         # App Expo (React Native)
    └── src/
        ├── api/client.ts
        ├── screens/
        └── navigation/
```

## Backend

### Opción A: local, sin Docker (rápido para desarrollar)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

python -m app.seed          # crea las categorías y una receta de ejemplo
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Esto usa SQLite (`recetapp.db`) automáticamente, no necesita nada más instalado.

Probalo en el navegador: `http://localhost:8000/docs` (Swagger UI autogenerado por FastAPI).

### Opción B: con Docker (Postgres, más parecido a producción)

```bash
cd backend
docker compose up --build
# en otra terminal, corrí el seed contra el contenedor:
docker compose exec backend python -m app.seed
```

## Frontend (Expo)

```bash
cd frontend
npm install
```

**Antes de correrlo:** editá `src/api/client.ts` y poné la IP local de tu ThinkPad
(la que te da `hostname -I`) en `BASE_URL`, ej. `http://192.168.1.50:8000`.
Esto es porque el celular con Expo Go no puede usar `localhost` (eso apuntaría al
celular mismo, no a tu compu).

```bash
npm start
```

Se abre el QR de Expo; lo escaneás con la app Expo Go en tu celular (tu Galaxy Tab S9 FE
o tu teléfono), y debería conectar directo contra tu backend local.

## Qué probar primero

1. Levantar el backend (Opción A) y correr el seed.
2. Abrir `http://localhost:8000/docs` y probar `POST /recetas/1/escalar` con
   `{"porciones_deseadas": 12}` — deberías ver los ingredientes del Panqué de
   Plátano escalados con factor 1.5.
3. Levantar el frontend, entrar a Panadería → Panadería dulce → Panqué de plátano,
   y mover el selector de porciones: los ingredientes se recalculan en vivo
   contra el backend real.

## Siguiente paso (Fase 3 del plan)

El agente conversacional todavía no está conectado. La idea es que reciba el
mensaje en lenguaje natural del usuario, identifique la receta y las porciones
deseadas, y llame a `POST /recetas/{id}/escalar` (ya construido y probado) en
vez de calcular por su cuenta.
