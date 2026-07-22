"""
Comprehensive API test suite — covers all EEF AI-003 endpoints.
Run with: pytest tests/ -v
"""
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


# ── Health ────────────────────────────────────────────────────────────────────

def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    body = r.json()
    assert body["status"] == "ok"
    assert "papers_indexed" in body
    assert "llm_provider" in body


# ── Dashboard ─────────────────────────────────────────────────────────────────

def test_dashboard():
    r = client.get("/api/v1/dashboard")
    assert r.status_code == 200
    body = r.json()
    assert body["papers_indexed"] >= 0
    assert len(body["recent_papers"]) >= 0
    assert "innovation_score" in body
    assert "emerging_topics" in body
    assert "trend" in body
    assert "topic_share" in body


# ── Search ────────────────────────────────────────────────────────────────────

def test_search_get():
    r = client.get("/api/v1/search", params={"q": "cancer research"})
    assert r.status_code == 200
    results = r.json()
    assert isinstance(results, list)


def test_search_post():
    r = client.post("/api/v1/search", json={"query": "BTK inhibitor CLL", "limit": 5})
    assert r.status_code == 200
    results = r.json()
    assert isinstance(results, list)


def test_search_sorted_by_relevance():
    r = client.get("/api/v1/search", params={"q": "cancer", "limit": 5})
    assert r.status_code == 200
    results = r.json()
    if len(results) > 1:
        assert results[0]["relevance"] >= results[-1]["relevance"]


# ── Copilot ───────────────────────────────────────────────────────────────────

def test_copilot_chat():
    r = client.post("/api/v1/copilot/chat", json={"message": "What is BTK?"})
    assert r.status_code == 200
    body = r.json()
    assert body["role"] == "assistant"
    assert len(body["content"]) > 0
    assert "confidence" in body


def test_copilot_with_history():
    r = client.post("/api/v1/copilot/chat", json={
        "message": "Tell me more",
        "history": [{"id": "m1", "role": "user", "content": "What is CLL?"}]
    })
    assert r.status_code == 200


# ── Knowledge Graph ───────────────────────────────────────────────────────────

def test_knowledge_graph():
    r = client.get("/api/v1/knowledge-graph")
    assert r.status_code == 200
    body = r.json()
    assert "nodes" in body
    assert "edges" in body
    assert len(body["nodes"]) > 0


def test_knowledge_graph_node_not_found():
    r = client.get("/api/v1/knowledge-graph/nodes/does-not-exist-xyz")
    assert r.status_code == 404


def test_knowledge_graph_neighbors():
    graph_r = client.get("/api/v1/knowledge-graph")
    nodes = graph_r.json()["nodes"]
    if nodes:
        node_id = nodes[0]["id"]
        r = client.get(f"/api/v1/knowledge-graph/nodes/{node_id}/neighbors")
        assert r.status_code == 200
        assert isinstance(r.json(), list)


# ── Literature Review ─────────────────────────────────────────────────────────

def test_literature_review_default():
    r = client.get("/api/v1/literature-review")
    assert r.status_code == 200
    body = r.json()
    assert "sections" in body
    assert len(body["sections"]) == 5
    assert body["source_count"] >= 0


def test_literature_review_custom_topic():
    r = client.get("/api/v1/literature-review", params={"topic": "cancer immunotherapy"})
    assert r.status_code == 200
    assert r.json()["topic"] == "cancer immunotherapy"


# ── Contradictions ────────────────────────────────────────────────────────────

def test_contradictions():
    r = client.get("/api/v1/contradictions")
    assert r.status_code == 200
    items = r.json()
    assert len(items) > 0
    for item in items:
        assert "topic" in item
        assert "claimA" in item
        assert "claimB" in item
        assert item["severity"] in ("high", "medium", "low")


# ── Hypotheses ────────────────────────────────────────────────────────────────

def test_hypotheses():
    r = client.get("/api/v1/hypotheses")
    assert r.status_code == 200
    items = r.json()
    assert len(items) > 0
    for item in items:
        assert "question" in item
        assert "noveltyScore" in item


# ── Documents ─────────────────────────────────────────────────────────────────

def test_document_upload_text():
    r = client.post(
        "/api/v1/documents/upload",
        files={"file": ("test.txt", b"BTK inhibitor resistance in CLL patients showed mutation C481S.", "text/plain")},
    )
    assert r.status_code == 200
    body = r.json()
    assert body["status"] == "done"
    assert "job_id" in body


def test_document_upload_pdf():
    r = client.post(
        "/api/v1/documents/upload",
        files={"file": ("test.pdf", b"dummy pdf content", "application/pdf")},
    )
    assert r.status_code == 200
    assert r.json()["filename"] == "test.pdf"


def test_document_job_not_found():
    r = client.get("/api/v1/documents/jobs/nonexistent-job")
    assert r.status_code == 404


# ── Analytics ─────────────────────────────────────────────────────────────────

def test_analytics_summary():
    r = client.get("/api/v1/analytics/summary")
    assert r.status_code == 200
    body = r.json()
    assert "total_papers" in body
    assert "innovation_score" in body
    assert "top_journals" in body


def test_novelty_scores():
    r = client.get("/api/v1/analytics/novelty")
    assert r.status_code == 200
    items = r.json()
    assert isinstance(items, list)
    for item in items:
        assert "score" in item
        assert 0 <= item["score"] <= 100


def test_duplicate_detection():
    r = client.get("/api/v1/analytics/duplicates")
    assert r.status_code == 200
    assert isinstance(r.json(), list)


# ── Citations ─────────────────────────────────────────────────────────────────

def test_citation_generation():
    # Get a real paper ID first
    papers_r = client.get("/api/v1/search", params={"q": "cancer", "limit": 1})
    results = papers_r.json()
    if results:
        pid = results[0]["paper"]["id"]
        r = client.post("/api/v1/citations/generate", json={
            "paper_ids": [pid],
            "format": "apa"
        })
        assert r.status_code == 200
        citations = r.json()
        assert len(citations) == 1
        assert citations[0]["format"] == "apa"


def test_citation_invalid_format():
    r = client.post("/api/v1/citations/generate", json={
        "paper_ids": ["p-1"],
        "format": "harvard"
    })
    assert r.status_code == 400


def test_all_citation_formats():
    papers_r = client.get("/api/v1/search", params={"q": "cancer", "limit": 1})
    results = papers_r.json()
    if results:
        pid = results[0]["paper"]["id"]
        r = client.get(f"/api/v1/citations/paper/{pid}")
        assert r.status_code == 200
        citations = r.json()
        formats = {c["format"] for c in citations}
        assert formats == {"apa", "mla", "vancouver", "bibtex"}


# ── Agents ────────────────────────────────────────────────────────────────────

def test_peer_review():
    r = client.post("/api/v1/agents/peer-review", json={
        "paper_title": "BTK Inhibitor Resistance in CLL",
        "abstract": "A study of 100 patients showed resistance to BTK inhibitors in 30% of cases after 24 months."
    })
    assert r.status_code == 200
    body = r.json()
    assert body["verdict"] in ("accept", "major_revision", "reject")
    assert len(body["strengths"]) > 0
    assert len(body["weaknesses"]) > 0


# ── Timeline ─────────────────────────────────────────────────────────────────

def test_timeline():
    r = client.get("/api/v1/timeline", params={"topic": "cancer immunotherapy"})
    assert r.status_code == 200
    body = r.json()
    assert "events" in body
    assert len(body["events"]) > 0
    for event in body["events"]:
        assert "year" in event
        assert "title" in event
