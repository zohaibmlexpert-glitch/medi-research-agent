"""
Celery worker for async document ingestion (production use, demo_mode=False).
Run with: celery -A app.workers.celery_app worker --loglevel=info
"""
from celery import Celery
from app.core.config import settings

celery_app = Celery("meridian", broker=settings.redis_url, backend=settings.redis_url)


@celery_app.task(name="ingest_document")
def ingest_document_task(job_id: str, file_path: str) -> dict:
    """
    Full production pipeline for one uploaded document:
      1. Load & parse (pdf_loader / docx_loader)
      2. Extract entities (spaCy/SciSpaCy NER)
      3. Generate embeddings, upsert into vector store
      4. Upsert nodes/edges into Neo4j knowledge graph
      5. Update job status in Postgres
    """
    # Placeholder body — wire in app.services.ingestion.pipeline internals here.
    return {"job_id": job_id, "status": "done"}
