from fastapi import APIRouter, UploadFile, File, HTTPException
from app.schemas.models import IngestJob
from app.services.ingestion.pipeline import process_upload, get_job

router = APIRouter(prefix="/documents", tags=["documents"])


@router.post("/upload", response_model=IngestJob)
async def upload_document(file: UploadFile = File(...)) -> IngestJob:
    file_bytes = await file.read()
    return process_upload(file.filename or "unnamed", file_bytes)


@router.get("/jobs/{job_id}", response_model=IngestJob)
def get_ingest_job(job_id: str) -> IngestJob:
    job = get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job
