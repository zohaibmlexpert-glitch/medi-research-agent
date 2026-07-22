from fastapi import APIRouter
from app.schemas.models import ContradictionPair
from app.services.agents.orchestrator import contradiction_agent

router = APIRouter(prefix="/contradictions", tags=["contradictions"])


@router.get("", response_model=list[ContradictionPair])
def get_contradictions() -> list[ContradictionPair]:
    return contradiction_agent()
