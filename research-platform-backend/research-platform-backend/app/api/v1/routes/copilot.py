from fastapi import APIRouter
from app.schemas.models import ChatRequest, ChatMessage
from app.services.rag.rag_chain import answer

router = APIRouter(prefix="/copilot", tags=["copilot"])


@router.post("/chat", response_model=ChatMessage)
def chat(payload: ChatRequest) -> ChatMessage:
    return answer(payload.message)
