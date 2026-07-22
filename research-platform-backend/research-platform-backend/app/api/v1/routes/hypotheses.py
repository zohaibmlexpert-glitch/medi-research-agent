from fastapi import APIRouter
from app.schemas.models import Hypothesis
from app.services.agents.orchestrator import hypothesis_agent

router = APIRouter(prefix="/hypotheses", tags=["hypotheses"])


@router.get("", response_model=list[Hypothesis])
def get_hypotheses() -> list[Hypothesis]:
    return hypothesis_agent()
