FROM python:3.13-slim

WORKDIR /app

# Install only the lightweight dev/demo requirements (no Postgres/Neo4j/Redis)
COPY requirements-dev.txt .
RUN pip install --no-cache-dir -r requirements-dev.txt

# Copy application code
COPY app ./app
COPY .env.example .env.example

# Create data directory for SQLite + graph persistence
RUN mkdir -p data

EXPOSE 8000

CMD uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}
