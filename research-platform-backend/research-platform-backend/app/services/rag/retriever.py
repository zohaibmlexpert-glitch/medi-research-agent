"""
Retrieval service — uses TF-IDF search over SQLite-backed paper store.
Falls back to seed data only if the DB is empty on first run.
"""
from app.schemas.models import Paper, SearchResult
from app.services.paper_store import search_papers, get_papers
from app.services import seed_data


def retrieve(query: str, limit: int = 10) -> list[SearchResult]:
    """Search indexed papers. Falls back to seed data if DB empty."""
    papers = get_papers()
    if papers:
        return search_papers(query, limit=limit)
    # Fallback to seed data (first launch before PubMed fetch completes)
    import re
    def _tok(t: str) -> set[str]:
        return set(re.findall(r"[a-z0-9]+", t.lower()))
    qtok = _tok(query)
    results = []
    for p in seed_data.papers:
        hay = f"{p.title} {p.abstract} {' '.join(e.label for e in p.entities)}"
        ptok = _tok(hay)
        overlap = len(qtok & ptok)
        ratio = overlap / max(len(qtok), 1) if qtok else 0.5
        relevance = min(99, int(ratio * 70) + int(p.confidence * 0.3))
        results.append(SearchResult(paper=p, relevance=relevance))
    results.sort(key=lambda r: r.relevance, reverse=True)
    return results[:limit]


def retrieve_papers(query: str, limit: int = 5) -> list[Paper]:
    return [r.paper for r in retrieve(query, limit)]
