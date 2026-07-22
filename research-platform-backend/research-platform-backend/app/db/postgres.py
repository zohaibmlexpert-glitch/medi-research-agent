"""
SQLAlchemy engine/session setup for production use (demo_mode=False).
Backs paper/researcher/trial metadata storage per the ORM models in
app/models/ (to be added once entity extraction feeds real data in).
"""
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

from app.core.config import settings

engine = create_engine(settings.postgres_dsn, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
