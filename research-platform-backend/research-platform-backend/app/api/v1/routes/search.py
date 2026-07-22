from fastapi import APIRouter
from app.schemas.models import SearchRequest, SearchResult
from app.services.rag.retriever import retrieve

router = APIRouter(prefix="/search", tags=["search"])


@router.post("", response_model=list[SearchResult])
def semantic_search(payload: SearchRequest) -> list[SearchResult]:
    return retrieve(payload.query, limit=payload.limit)


@router.get("", response_model=list[SearchResult])
def semantic_search_get(q: str, limit: int = 10) -> list[SearchResult]:
    """GET variant for quick browser/frontend querystring use."""
    return retrieve(q, limit=limit)
