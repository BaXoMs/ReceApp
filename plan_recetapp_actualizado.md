# RecetApp - Plan de Proyecto (Actualizado)

App personal de recetas con agente de porciones. Este documento refleja la arquitectura final ajustada para utilizar modelos de lenguaje (LLMs) 100% locales en lugar de APIs externas.

## Estructura
```
ReceApp/
├── backend/          # FastAPI + SQLAlchemy + Ollama
│   └── app/
│       ├── main.py       
│       ├── models.py     
│       ├── schemas.py    
│       ├── database.py   
│       ├── seed.py       
│       └── routers/
│           ├── categorias.py
│           ├── recetas.py   # Endpoint determinístico de escalado
│           └── agente.py    # Integración con Ollama (Tool-Use)
└── frontend/         # App Expo (React Native - SDK 54)
    └── src/
        ├── api/client.ts
        ├── screens/
        └── navigation/
```

## Fases del Proyecto

**Fase 0 – Definición y diseño (COMPLETADO)**
- Modelo de datos final y arquitectura definida.
- Creación de repositorios y stack.

**Fase 1 – MVP de almacenamiento (COMPLETADO)**
- Backend FastAPI con CRUD de recetas.
- Frontend en React Native / Expo (SDK 54).

**Fase 2 – Escalado determinístico (COMPLETADO)**
- Endpoint `/recetas/{id}/escalar` que calcula cantidades matemáticamente (regla de tres).
- Esto es crucial: el cálculo jamás lo hace la IA.

**Fase 3 – Agente conversacional (EN CURSO)**
- **Cambio de Arquitectura:** En lugar de pagar APIs externas (Claude), se utiliza **Ollama** localmente con un modelo liviano (`llama3:latest`).
- **Tool-Use:** El LLM interpreta el mensaje del usuario (ej: "Quiero el panqué para 12 personas"), extrae los parámetros (receta_id, porciones_deseadas) y usa la "Herramienta" para llamar al endpoint determinístico de la Fase 2.
- Resultado: Cero alucinaciones matemáticas, cero costo de API, 100% offline.

**Fase 4 – Fotos de molde y catálogo (PENDIENTE)**
- Carga de foto como referencia visual.
- Catálogo de moldes comunes (redondo, rectangular) para cálculo de volumen en el backend.

**Fase 5 – Pulido y uso diario (PENDIENTE)**
- Búsqueda y filtros.
- Modo "lista de compras".

**Fase 6 – Build e instalación real (PENDIENTE)**
- Generar build con EAS para instalar directamente en dispositivos físicos y dejar de depender de Expo Go.

## Arquitectura del Sistema

- **Frontend:** Expo (React Native) versión SDK 54.
- **Backend:** Python 3.12 + FastAPI.
- **Base de Datos:** SQLite (desarrollo) / PostgreSQL (producción).
- **Agente / IA:** Ollama local (`llama3:latest`) usando Tool-Use (Function Calling) nativo de la librería de Python.
- **Despliegue:** Docker / EasyPanel.

## Diseño del Agente: Flujo de Datos
1. **Usuario** envía mensaje en lenguaje natural.
2. **Backend (FastAPI)** recibe el mensaje y arma el contexto con las recetas disponibles de la BD.
3. **Backend** llama a **Ollama (Llama 3)** dándole el prompt y la herramienta (Tool).
4. **Ollama** interpreta la intención y devuelve un JSON indicando que quiere ejecutar la Tool `escalar_receta`.
5. **Backend** ejecuta el endpoint matemático interno con los parámetros que extrajo Ollama.
6. **Backend** le devuelve el resultado exacto matemático a Ollama.
7. **Ollama** redacta la respuesta amigable final.
8. **Usuario** recibe los ingredientes precisos sin errores de alucinación.

*Punto Arquitectónico Crítico:* Las IA no saben hacer matemática. El LLM solo se usa para procesamiento de lenguaje natural (NLP). La aritmética pura vive en las funciones de Python.
