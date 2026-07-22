"""
Paper store — reads/writes papers to SQLite and keeps an in-memory
TF-IDF index for fast semantic search without any vector server.
"""
import json
import logging
import threading
from typing import Optional

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from app.db.sqlite import SessionLocal
from app.db.models import PaperORM, EntityORM
from app.schemas.models import Paper, Entity, EntityKind, SearchResult

logger = logging.getLogger(__name__)

_lock = threading.Lock()
_papers_cache: list[Paper] = []
_vectorizer: Optional[TfidfVectorizer] = None
_tfidf_matrix = None   # scipy sparse matrix


def _orm_to_paper(row: PaperORM) -> Paper:
    return Paper(
        id=row.id,
        title=row.title,
        authors=json.loads(row.authors),
        organization=row.organization,
        year=row.year,
        journal=row.journal,
        abstract=row.abstract,
        entities=[
            Entity(label=e.label, kind=EntityKind(e.kind) if e.kind in EntityKind.__members__ else EntityKind.disease)
            for e in row.entities
        ],
        confidence=row.confidence,
    )


def _rebuild_index(papers: list[Paper]) -> None:
    global _vectorizer, _tfidf_matrix
    if not papers:
        _vectorizer = None
        _tfidf_matrix = None
        return
    corpus = [f"{p.title} {p.abstract} {' '.join(e.label for e in p.entities)}" for p in papers]
    vec = TfidfVectorizer(stop_words="english", max_features=10000)
    mat = vec.fit_transform(corpus)
    _vectorizer = vec
    _tfidf_matrix = mat
    logger.info("TF-IDF index rebuilt with %d papers", len(papers))


def load_papers() -> list[Paper]:
    """Load all papers from SQLite into memory and rebuild search index."""
    global _papers_cache
    with _lock:
        with SessionLocal() as db:
            rows = db.query(PaperORM).all()
            papers = [_orm_to_paper(r) for r in rows]
        _papers_cache = papers
        _rebuild_index(papers)
    return papers


def get_papers() -> list[Paper]:
    """Return cached papers (fast path)."""
    if not _papers_cache:
        return load_papers()
    return _papers_cache


def save_papers(paper_dicts: list[dict]) -> int:
    """Upsert paper dicts into SQLite. Returns count of new papers added."""
    added = 0
    with _lock:
        with SessionLocal() as db:
            for pd in paper_dicts:
                existing = db.get(PaperORM, pd["id"])
                if existing:
                    continue
                row = PaperORM(
                    id=pd["id"],
                    title=pd["title"],
                    authors=json.dumps(pd["authors"]),
                    organization=pd["organization"],
                    year=pd["year"],
                    journal=pd["journal"],
                    abstract=pd["abstract"],
                    confidence=pd.get("confidence", 75),
                    source=pd.get("source", "unknown"),
                )
                for e in pd.get("entities", []):
                    kind = e.get("kind", "disease")
                    if kind not in EntityKind.__members__:
                        kind = "disease"
                    row.entities.append(EntityORM(label=e["label"], kind=kind))
                db.add(row)
                added += 1
            db.commit()

        # Reload cache after save
        with SessionLocal() as db:
            rows = db.query(PaperORM).all()
            _papers_cache.clear()
            _papers_cache.extend([_orm_to_paper(r) for r in rows])
        _rebuild_index(_papers_cache)

    logger.info("Saved %d new papers (total %d)", added, len(_papers_cache))
    return added


def search_papers(query: str, limit: int = 10) -> list[SearchResult]:
    """TF-IDF cosine similarity search."""
    papers = get_papers()
    if not papers or _vectorizer is None or _tfidf_matrix is None:
        return []

    query_vec = _vectorizer.transform([query])
    scores = cosine_similarity(query_vec, _tfidf_matrix).flatten()

    results = []
    for i, score in enumerate(scores):
        relevance = min(99, int(score * 100) + papers[i].confidence // 5)
        results.append(SearchResult(paper=papers[i], relevance=relevance))

    results.sort(key=lambda r: r.relevance, reverse=True)
    return results[:limit]
