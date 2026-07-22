"""
Analytics routes — novelty scores, duplicate detection, full analytics summary.
These power the Bonus Challenges: Research Novelty Score + Duplicate Detection.
"""
from fastapi import APIRouter
from app.schemas.models import NoveltyScore, DuplicateGroup, AnalyticsSummary
from app.services.paper_store import get_papers
from app.services.analytics import (
    compute_novelty_scores,
    detect_duplicates,
    get_analytics_summary,
)

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/novelty", response_model=list[NoveltyScore])
def get_novelty_scores() -> list[NoveltyScore]:
    """Return novelty scores for all indexed papers."""
    return compute_novelty_scores(get_papers())


@router.get("/duplicates", response_model=list[DuplicateGroup])
def get_duplicates() -> list[DuplicateGroup]:
    """Detect near-duplicate papers in the index."""
    return detect_duplicates(get_papers())


@router.get("/summary", response_model=AnalyticsSummary)
def get_summary() -> AnalyticsSummary:
    """Full analytics summary: journals, entities, yearly distribution, innovation score."""
    return get_analytics_summary(get_papers())
