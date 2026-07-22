"""
SQLite database setup via SQLAlchemy.
Replaces Postgres — zero install, file-based, persists across restarts.
"""
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, DeclarativeBase

from app.core.config import settings


class Base(DeclarativeBase):
    pass


engine = create_engine(
    settings.sqlite_dsn,
    connect_args={"check_same_thread": False},  # needed for FastAPI async
    echo=False,
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db() -> None:
    """Create all tables on startup."""
    Base.metadata.create_all(bind=engine)
    # Verify connection
    with engine.connect() as conn:
        conn.execute(text("SELECT 1"))
