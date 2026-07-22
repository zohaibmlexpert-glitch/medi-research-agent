"""
SQLAlchemy ORM models — stored in SQLite.
Papers, entities, and ingestion jobs are persisted here.
"""
import json
from datetime import datetime, UTC

from sqlalchemy import Column, String, Integer, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship

from app.db.sqlite import Base


class PaperORM(Base):
    __tablename__ = "papers"

    id = Column(String, primary_key=True)
    title = Column(Text, nullable=False)
    authors = Column(Text, nullable=False)
    organization = Column(String, nullable=False)
    year = Column(Integer, nullable=False)
    journal = Column(String, nullable=False)
    abstract = Column(Text, nullable=False)
    confidence = Column(Integer, default=75)
    source = Column(String, default="pubmed")
    created_at = Column(DateTime, default=lambda: datetime.now(UTC))

    entities = relationship("EntityORM", back_populates="paper", cascade="all, delete")

    def authors_list(self) -> list[str]:
        return json.loads(self.authors)


class EntityORM(Base):
    __tablename__ = "entities"

    id = Column(Integer, primary_key=True, autoincrement=True)
    paper_id = Column(String, ForeignKey("papers.id"), nullable=False)
    label = Column(String, nullable=False)
    kind = Column(String, nullable=False)

    paper = relationship("PaperORM", back_populates="entities")


class IngestJobORM(Base):
    __tablename__ = "ingest_jobs"

    job_id = Column(String, primary_key=True)
    filename = Column(String, nullable=False)
    status = Column(String, default="queued")
    created_at = Column(DateTime, default=lambda: datetime.now(UTC))
