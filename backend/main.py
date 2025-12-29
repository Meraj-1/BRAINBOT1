from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from ai_model import AdvancedAI
import uvicorn

app = FastAPI(title="Smart AI API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize AI model
ai = AdvancedAI()

class ChatMessage(BaseModel):
    message: str

class ChatResponse(BaseModel):
    response: str
    emotion: str
    timestamp: str

@app.get("/")
async def root():
    return {"message": "Smart AI API is running! 🚀"}

@app.post("/chat", response_model=ChatResponse)
async def chat(chat_message: ChatMessage):
    try:
        response = ai.process_message(chat_message.message)
        emotion = ai.predict_emotion(chat_message.message)
        
        return ChatResponse(
            response=response,
            emotion=emotion,
            timestamp=str(ai.conversation_history[-1]['timestamp'])
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/history")
async def get_history():
    return {"history": ai.conversation_history[-10:]}  # Last 10 messages

@app.get("/stats")
async def get_stats():
    return {
        "total_conversations": len(ai.conversation_history),
        "learned_responses": len(ai.learned_responses),
        "memory_size": len(str(ai.learned_responses))
    }

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)