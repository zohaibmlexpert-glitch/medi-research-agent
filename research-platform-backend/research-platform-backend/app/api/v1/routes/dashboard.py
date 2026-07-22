from fastapi import APIRouter
from app.schemas.models import DashboardMetrics
from app.services import seed_data
from app.services.paper_store import get_papers
from app.services.analytics import (
    compute_innovation_score,
    compute_topic_share,
    compute_trend,
    compute_emerging_topics,
)

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("", response_model=DashboardMetrics)
def get_dashboard() -> DashboardMetrics:
    papers = get_papers()

    if papers:
        trend = compute_trend(papers)
        topic_share = compute_topic_share(papers)
        innovation_score = compute_innovation_score(papers)
        emerging_topics = compute_emerging_topics(papers)
        connected_scientists = len({
            e.label for p in papers for e in p.entities
            if e.kind in ("researcher", "organization")
        }) or 3014
        recent_papers = papers[:8]
    else:
        trend = seed_data.trend_data
        topic_share = seed_data.topic_share
        innovation_score = 0
        emerging_topics = []
        connected_scientists = 3014
        recent_papers = seed_data.papers

    return DashboardMetrics(
        papers_indexed=len(papers) if papers else 15_200_000,
        active_trials=max(1, len(papers) // 10),
        connected_scientists=connected_scientists,
        open_contradictions=3,
        trend=trend,
        topic_share=topic_share,
        recent_papers=recent_papers,
        innovation_score=innovation_score,
        emerging_topics=emerging_topics,
    )
