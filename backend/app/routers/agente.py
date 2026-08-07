from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
import ollama

from ..database import get_db
from .. import models
from .recetas import escalar_receta
from ..schemas import EscaladoRequest

router = APIRouter(prefix="/agente", tags=["agente"])

class ChatRequest(BaseModel):
    mensaje: str

class ChatResponse(BaseModel):
    respuesta: str

# Definimos la herramienta (Tool) que Llama3 va a poder usar
ESCALAR_TOOL = {
    'type': 'function',
    'function': {
        'name': 'escalar_receta',
        'description': 'Úsalo CADA VEZ que el usuario pida calcular ingredientes o adaptar una receta para cierta cantidad de porciones o personas. NO calcules los ingredientes tú mismo.',
        'parameters': {
            'type': 'object',
            'properties': {
                'receta_id': {
                    'type': 'integer',
                    'description': 'El ID numérico de la receta en la base de datos.',
                },
                'porciones_deseadas': {
                    'type': 'integer',
                    'description': 'Para cuántas porciones o personas se quiere preparar la receta.',
                }
            },
            'required': ['receta_id', 'porciones_deseadas'],
        },
    },
}

@router.post("/chat", response_model=ChatResponse)
def chatear_con_agente(req: ChatRequest, db: Session = Depends(get_db)):
    # 1. Le pasamos al modelo el contexto de las recetas disponibles
    recetas = db.query(models.Receta).all()
    contexto_recetas = ", ".join([f"ID {r.id}: {r.nombre}" for r in recetas])
    
    system_prompt = (
        f"Eres un asistente de cocina experto. Tu trabajo es ayudar al usuario a adaptar recetas. "
        f"Recetas disponibles en la base de datos: {contexto_recetas}. "
        f"NUNCA calcules ingredientes matemáticamente por tu cuenta. "
        f"Si el usuario te pide escalar o preparar una receta, DEBES llamar a la función 'escalar_receta' "
        f"con el receta_id correcto y las porciones_deseadas."
    )

    mensajes = [
        {'role': 'system', 'content': system_prompt},
        {'role': 'user', 'content': req.mensaje}
    ]

    # 2. Llamamos a Llama3 usando Ollama
    try:
        respuesta = ollama.chat(
            model='llama3:latest',
            messages=mensajes,
            tools=[ESCALAR_TOOL]
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error conectando con Ollama: {str(e)}")

    # 3. Revisamos si Llama3 decidió usar la herramienta (Tool)
    if respuesta.get('message', {}).get('tool_calls'):
        for tool_call in respuesta['message']['tool_calls']:
            if tool_call['function']['name'] == 'escalar_receta':
                args = tool_call['function']['arguments']
                receta_id = args.get('receta_id')
                porciones = args.get('porciones_deseadas')
                
                # Ejecutamos NUESTRA matemática determinística
                escalado_request = EscaladoRequest(porciones_deseadas=porciones)
                resultado_real = escalar_receta(receta_id=receta_id, body=escalado_request, db=db)
                
                # 4. Le devolvemos el resultado matemático real a Llama3 para que arme la respuesta final
                mensajes.append(respuesta['message'])
                mensajes.append({
                    'role': 'tool',
                    'content': str(resultado_real.model_dump()),
                    'name': 'escalar_receta'
                })
                
                respuesta_final = ollama.chat(model='llama3:latest', messages=mensajes)
                return ChatResponse(respuesta=respuesta_final['message']['content'])
                
    # Si no usó herramienta, devolvemos lo que haya respondido
    return ChatResponse(respuesta=respuesta.get('message', {}).get('content', 'No entendí el mensaje.'))
