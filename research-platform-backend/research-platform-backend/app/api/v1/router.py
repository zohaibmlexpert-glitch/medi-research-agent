from fastapi import APIRouter
from app.api.v1.routes import (
    dashboard, search, copilot, knowledge_graph,
    literature_review, contradictions, hypotheses,
    documents, analytics, agents, citations, timeline,
)

api_router = APIRouter()
api_router.include_router(dashboard.router)
api_router.include_router(search.router)
api_router.include_router(copilot.router)
api_router.include_router(knowledge_graph.router)
api_router.include_router(literature_review.router)
api_router.include_router(contradictions.router)
api_router.include_router(hypotheses.router)
api_router.include_router(documents.router)
api_router.include_router(analytics.router)
api_router.include_router(agents.router)
api_router.include_router(citations.router)
api_router.include_router(timeline.router)
