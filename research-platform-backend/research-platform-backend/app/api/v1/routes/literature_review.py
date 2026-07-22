from fastapi import APIRouter, Query
from app.schemas.models import LiteratureReview
from app.services.agents.orchestrator import literature_review_agent

router = APIRouter(prefix="/literature-review", tags=["literature-review"])


@router.get("", response_model=LiteratureReview)
def get_literature_review(topic: str = Query(default="CLL / BTK inhibitors")) -> LiteratureReview:
    return literature_review_agent(topic)
