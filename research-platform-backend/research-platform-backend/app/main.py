import logging
import threading
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.logging import configure_logging
from app.api.v1.router import api_router

configure_logging()
logger = logging.getLogger(__name__)


def _background_init() -> None:
    """
    Runs once at startup in a background thread so the server responds
    immediately while the DB / PubMed fetch / graph build happen in the background.
    """
    try:
        from app.db.sqlite import init_db
        init_db()
        logger.info("SQLite initialised at %s", settings.sqlite_dsn)

        from app.services.paper_store import load_papers
        papers = load_papers()
        logger.info("Loaded %d papers from SQLite", len(papers))

        if not papers:
            logger.info("DB empty — fetching papers from PubMed...")
            from app.services.pubmed import fetch_papers
            from app.services.paper_store import save_papers

            topics = [
                "BTK inhibitor CLL leukemia",
                "cancer immunotherapy checkpoint inhibitor",
                "CRISPR gene therapy clinical trial",
            ]
            all_fetched: list[dict] = []
            for topic in topics:
                fetched = fetch_papers(topic, max_results=8)
                all_fetched.extend(fetched)
                logger.info("Fetched %d papers for '%s'", len(fetched), topic)

            if all_fetched:
                added = save_papers(all_fetched)
                logger.info("Saved %d new papers from PubMed", added)
                papers = load_papers()

        from app.services.knowledge_graph.graph_service import rebuild_from_papers
        if papers:
            rebuild_from_papers(papers)

        logger.info("Startup complete — %d papers indexed, graph built", len(papers))

    except Exception as exc:
        logger.error("Background init error (non-fatal): %s", exc, exc_info=True)


@asynccontextmanager
async def lifespan(application: FastAPI):  # noqa: ARG001
    thread = threading.Thread(target=_background_init, daemon=True)
    thread.start()
    yield
    # Shutdown: nothing to clean up (SQLite auto-closes, NetworkX in-memory)


app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
    lifespan=lifespan,
    description=(
        "Enterprise AI Research & Knowledge Discovery Platform — EEF AI-003. "
        "Powered by Groq LLaMA-3.3-70b · SQLite · NetworkX · TF-IDF · PubMed"
    ),
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.api_v1_prefix)


@app.get("/health", tags=["health"])
def health_check():
    from app.services.paper_store import get_papers
    papers = get_papers()
    return {
        "status": "ok",
        "demo_mode": settings.demo_mode,
        "papers_indexed": len(papers),
        "llm_provider": settings.llm_provider,
        "llm_model": settings.groq_model,
        "version": "1.0.0",
    }


@app.get("/", tags=["health"])
def root():
    return {
        "service": settings.app_name,
        "docs": "/docs",
        "health": "/health",
        "api": settings.api_v1_prefix,
    }
