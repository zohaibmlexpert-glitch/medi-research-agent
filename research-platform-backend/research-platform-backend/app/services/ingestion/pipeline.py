"""
Document ingestion pipeline — real PDF/text extraction + entity detection.
Uploads are processed synchronously (small files) and stored in SQLite.
"""
import io
import json
import logging
import re
import uuid
from pathlib import Path

from sqlalchemy import update

from app.db.sqlite import SessionLocal
from app.db.models import IngestJobORM, PaperORM, EntityORM
from app.schemas.models import IngestJob, IngestJobStatus, Entity, EntityKind
from app.services.paper_store import save_papers, load_papers
from app.services.knowledge_graph.graph_service import rebuild_from_papers

logger = logging.getLogger(__name__)

# Simple keyword-based entity recognizer (no spaCy required)
_ENTITY_PATTERNS: dict[str, str] = {
    # Diseases
    r"\b(cancer|tumor|carcinoma|leukemia|lymphoma|CLL|ALL|AML|melanoma|glioma|sarcoma)\b": "disease",
    r"\b(diabetes|hypertension|alzheimer|parkinson|asthma|COPD|COVID|HIV|AIDS)\b": "disease",
    # Drugs
    r"\b(ibrutinib|zanubrutinib|acalabrutinib|venetoclax|rituximab|pembrolizumab)\b": "drug",
    r"\b(chemotherapy|immunotherapy|radiotherapy|bevacizumab|nivolumab|atezolizumab)\b": "drug",
    # Genes/Proteins
    r"\b(BTK|PI3K|KRAS|BRCA1|BRCA2|TP53|EGFR|HER2|PD-L1|PD-1|CD19|BCL2)\b": "gene",
    r"\b(mTOR|AKT|ERK|MEK|VEGF|TNF|IL-6|IL-2|JAK|STAT)\b": "gene",
}


def _extract_entities(text: str) -> list[dict]:
    entities: list[dict] = []
    seen: set[str] = set()
    for pattern, kind in _ENTITY_PATTERNS.items():
        for match in re.finditer(pattern, text, re.IGNORECASE):
            label = match.group().strip()
            if label.lower() not in seen:
                seen.add(label.lower())
                entities.append({"label": label, "kind": kind})
    return entities[:10]


def _extract_text_from_pdf(file_bytes: bytes) -> str:
    try:
        from pypdf import PdfReader
        reader = PdfReader(io.BytesIO(file_bytes))
        pages = [page.extract_text() or "" for page in reader.pages[:10]]
        return " ".join(pages)
    except Exception as exc:
        logger.warning("PDF extraction failed: %s", exc)
        return ""


def process_upload(filename: str, file_bytes: bytes = b"") -> IngestJob:
    job_id = f"job-{uuid.uuid4().hex[:10]}"

    # 1. Create job record
    with SessionLocal() as db:
        job_orm = IngestJobORM(job_id=job_id, filename=filename, status="processing")
        db.add(job_orm)
        db.commit()

    try:
        # 2. Extract text
        if filename.lower().endswith(".pdf"):
            text = _extract_text_from_pdf(file_bytes)
        else:
            text = file_bytes.decode("utf-8", errors="ignore")

        # 3. Extract entities
        entities = _extract_entities(text) if text else []

        # 4. Store as a paper in SQLite
        paper_id = f"up-{job_id}"
        title = Path(filename).stem.replace("_", " ").replace("-", " ").title()
        abstract = text[:800] if text else "No text could be extracted from this document."

        paper_dict = {
            "id": paper_id,
            "title": title,
            "authors": ["Uploaded Document"],
            "organization": "User Upload",
            "year": 2024,
            "journal": "Uploaded",
            "abstract": abstract,
            "entities": entities,
            "confidence": 70,
            "source": "upload",
        }
        save_papers([paper_dict])

        # 5. Rebuild graph to include new entities
        from app.services.paper_store import get_papers
        rebuild_from_papers(get_papers())

        # 6. Mark job done
        with SessionLocal() as db:
            db.execute(update(IngestJobORM).where(IngestJobORM.job_id == job_id).values(status="done"))
            db.commit()

        return IngestJob(
            job_id=job_id,
            filename=filename,
            status=IngestJobStatus.done,
            extracted_entities=[
                Entity(label=e["label"], kind=EntityKind(e["kind"]))
                for e in entities
            ],
        )

    except Exception as exc:
        logger.error("Ingestion failed for %s: %s", filename, exc)
        with SessionLocal() as db:
            db.execute(update(IngestJobORM).where(IngestJobORM.job_id == job_id).values(status="failed"))
            db.commit()
        return IngestJob(
            job_id=job_id,
            filename=filename,
            status=IngestJobStatus.failed,
            extracted_entities=[],
        )


def get_job(job_id: str) -> IngestJob | None:
    with SessionLocal() as db:
        row = db.get(IngestJobORM, job_id)
        if not row:
            return None
        return IngestJob(
            job_id=row.job_id,
            filename=row.filename,
            status=IngestJobStatus(row.status),
            extracted_entities=[],
        )
