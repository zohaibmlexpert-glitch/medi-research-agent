# Meridian — Enterprise AI Research & Knowledge Discovery Platform

**EEF AI-003 | 4-Week Internship Project**

> Powered by Groq LLaMA-3.3-70b · SQLite · NetworkX · TF-IDF Search · PubMed API

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     React + TypeScript Frontend                  │
│  Dashboard │ Search │ Copilot │ KG │ LitReview │ Contradictions  │
│  Hypotheses │ Analytics │ Timeline │ Research Agent             │
└────────────────────────┬────────────────────────────────────────┘
                         │ HTTP / REST (CORS)
┌────────────────────────▼────────────────────────────────────────┐
│                    FastAPI Backend  /api/v1                      │
│                                                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────────────┐  │
│  │ RAG Chain│  │  Agents  │  │ Analytics│  │ Citation Engine│  │
│  │ (Groq    │  │ (Groq    │  │ (Novelty │  │ (APA/MLA/      │  │
│  │  LLaMA-3)│  │  LLaMA-3)│  │  Dupes)  │  │  Vancouver/    │  │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  │  BibTeX)       │  │
│       │              │              │         └────────────────┘  │
│  ┌────▼──────────────▼──────────────▼─────────────────────────┐ │
│  │           Paper Store  (TF-IDF Index + SQLite)              │ │
│  └────────────────────────┬────────────────────────────────────┘ │
│                            │                                      │
│  ┌─────────────────────────▼──────────────┐                      │
│  │  Knowledge Graph (NetworkX → JSON)     │                      │
│  └────────────────────────────────────────┘                      │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  PubMed API  (real papers, free, no key required)        │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

---

## Quick Start (No Docker Required)

### 1. Backend

```bash
cd research-platform-backend/research-platform-backend

# Create venv with Python 3.13
"C:\Users\<you>\AppData\Local\Programs\Python\Python313\python.exe" -m venv venv

# Activate and install
venv\Scripts\activate
pip install -r requirements-dev.txt

# Run (reads .env automatically)
uvicorn app.main:app --reload --port 8000
```

On startup the server will:
1. Create `meridian.db` (SQLite) with all tables
2. Fetch 24 real papers from PubMed across 3 topic areas
3. Build a TF-IDF search index
4. Build a NetworkX knowledge graph (43+ nodes, 150+ edges)

### 2. Frontend

```bash
cd research-platform-frontend/research-platform-frontend
npm install
npm run dev
# Opens at http://localhost:5173
```

### 3. Both at once (from workspace root)

```bash
npm run dev
```

---

## Environment Variables (.env)

| Variable | Default | Description |
|---|---|---|
| `DEMO_MODE` | `false` | When `true` uses in-memory seed data |
| `SQLITE_DSN` | `sqlite:///./meridian.db` | Database path |
| `GROQ_API_KEY` | required | Get free at console.groq.com |
| `GROQ_MODEL` | `llama-3.3-70b-versatile` | LLM model |
| `PUBMED_MAX_RESULTS` | `20` | Papers to fetch per topic at startup |
| `GRAPH_STORE_PATH` | `./data/graph.json` | Knowledge graph persistence |

---

## API Reference

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Server health + stats |
| GET | `/api/v1/dashboard` | KPIs, trends, innovation score |
| GET/POST | `/api/v1/search` | TF-IDF semantic search |
| POST | `/api/v1/copilot/chat` | Groq LLaMA-3 RAG responses |
| GET | `/api/v1/knowledge-graph` | Full graph (nodes + edges) |
| GET | `/api/v1/knowledge-graph/nodes/{id}` | Single node |
| GET | `/api/v1/knowledge-graph/nodes/{id}/neighbors` | Node neighbors |
| GET | `/api/v1/literature-review` | LLM-generated review |
| GET | `/api/v1/contradictions` | LLM contradiction detection |
| GET | `/api/v1/hypotheses` | LLM hypothesis generation |
| POST | `/api/v1/documents/upload` | Upload PDF/TXT for ingestion |
| GET | `/api/v1/documents/jobs/{id}` | Ingestion job status |
| GET | `/api/v1/analytics/summary` | Full analytics (journals, entities, years) |
| GET | `/api/v1/analytics/novelty` | Research novelty scores |
| GET | `/api/v1/analytics/duplicates` | Duplicate paper detection |
| POST | `/api/v1/citations/generate` | APA/MLA/Vancouver/BibTeX citations |
| GET | `/api/v1/citations/paper/{id}` | All citation formats for a paper |
| GET | `/api/v1/timeline` | AI-generated scientific timeline |
| POST | `/api/v1/agents/research-report` | Autonomous Research Agent |
| POST | `/api/v1/agents/peer-review` | AI Multi-Agent Peer Review |

Interactive Swagger docs: **http://localhost:8000/docs**

---

## Core Modules (EEF AI-003)

| Module | Implementation |
|---|---|
| Research Data Pipeline | PubMed API + PDF upload (pypdf) |
| Document Intelligence | Regex NER (diseases, drugs, genes) |
| Knowledge Graph Builder | NetworkX, persisted to JSON |
| AI Literature Review | Groq LLaMA-3 + RAG retrieval |
| Contradiction Detection | Groq LLaMA-3 pairwise analysis |
| AI Hypothesis Generator | Groq LLaMA-3 + graph gap analysis |
| Semantic Search | TF-IDF cosine similarity |
| AI Research Copilot | Groq LLaMA-3 RAG chain |
| Explainable AI | Confidence scores + citation mapping |
| Executive Dashboard | Real metrics computed from data |
| Research Novelty Score | Entity rarity + recency algorithm |
| Duplicate Detection | SequenceMatcher title similarity |
| Citation Generator | APA, MLA, Vancouver, BibTeX |
| Scientific Timeline | LLM-generated chronological events |
| Autonomous Research Agent | Multi-step: fetch → review → hypotheses |
| AI Peer Review | LLM structured review with verdict |

---

## Running Tests

```bash
cd research-platform-backend/research-platform-backend
venv\Scripts\activate
pip install pytest httpx
pytest tests/ -v
```

---

## Project Structure

```
app/
├── main.py                    FastAPI entrypoint, startup pipeline
├── core/config.py             All settings (env-driven)
├── api/v1/routes/             One router per feature module
│   ├── dashboard.py           Real metrics + innovation score
│   ├── search.py              TF-IDF semantic search
│   ├── copilot.py             RAG + Groq chat
│   ├── knowledge_graph.py     NetworkX graph API
│   ├── literature_review.py   LLM-generated reviews
│   ├── contradictions.py      LLM contradiction detection
│   ├── hypotheses.py          LLM hypothesis generation
│   ├── documents.py           PDF/text upload + ingestion
│   ├── analytics.py           Novelty scores, duplicates, summary
│   ├── citations.py           Multi-format citation generator
│   ├── timeline.py            Scientific timeline generator
│   └── agents.py              Autonomous agent + peer review
├── schemas/models.py          Pydantic models (source of truth)
├── services/
│   ├── paper_store.py         SQLite + TF-IDF index
│   ├── pubmed.py              PubMed E-utilities client
│   ├── analytics.py           Innovation score, novelty, duplicates
│   ├── rag/                   Retriever + Groq RAG chain
│   ├── knowledge_graph/       NetworkX graph service
│   ├── agents/                Groq-powered AI agents
│   └── ingestion/             PDF parser + entity extractor
└── db/
    ├── sqlite.py              SQLAlchemy SQLite setup
    └── models.py              ORM models (Paper, Entity, IngestJob)
```
