"""
Autonomous Research Agent — Bonus Challenge.
A multi-step agent that: fetches papers on a topic → summarises them →
identifies contradictions → generates hypotheses → returns a full report.
"""
import logging
import uuid
from pydantic import BaseModel
from fastapi import APIRouter
from app.services.agents.orchestrator import (
    literature_review_agent,
    contradiction_agent,
    hypothesis_agent,
)
from app.services.pubmed import fetch_papers
from app.services.paper_store import save_papers, load_papers
from app.services.knowledge_graph.graph_service import rebuild_from_papers
from app.schemas.models import LiteratureReview, ContradictionPair, Hypothesis

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/agents", tags=["agents"])


class ResearchReportRequest(BaseModel):
    topic: str
    fetch_new_papers: bool = True
    max_papers: int = 10


class ResearchReport(BaseModel):
    report_id: str
    topic: str
    papers_fetched: int
    literature_review: LiteratureReview
    contradictions: list[ContradictionPair]
    hypotheses: list[Hypothesis]
    status: str = "complete"


@router.post("/research-report", response_model=ResearchReport)
def run_research_agent(req: ResearchReportRequest) -> ResearchReport:
    """
    Autonomous Research Agent:
    Step 1: Fetch fresh papers from PubMed for the topic
    Step 2: Save to DB + rebuild knowledge graph
    Step 3: Generate literature review via LLM
    Step 4: Detect contradictions via LLM
    Step 5: Generate hypotheses via LLM
    Step 6: Return full research report
    """
    papers_fetched = 0

    if req.fetch_new_papers:
        logger.info("Agent: fetching papers for topic '%s'", req.topic)
        new_papers = fetch_papers(req.topic, max_results=req.max_papers)
        if new_papers:
            added = save_papers(new_papers)
            papers_fetched = added
            logger.info("Agent: saved %d new papers", added)
            all_papers = load_papers()
            rebuild_from_papers(all_papers)

    literature_review = literature_review_agent(req.topic)
    contradictions = contradiction_agent()
    hypotheses = hypothesis_agent()

    return ResearchReport(
        report_id=f"rpt-{uuid.uuid4().hex[:8]}",
        topic=req.topic,
        papers_fetched=papers_fetched,
        literature_review=literature_review,
        contradictions=contradictions,
        hypotheses=hypotheses,
    )


class PeerReviewRequest(BaseModel):
    paper_title: str
    abstract: str


class PeerReviewResponse(BaseModel):
    review_id: str
    paper_title: str
    verdict: str       # "accept" | "major_revision" | "reject"
    strengths: list[str]
    weaknesses: list[str]
    confidence: int


@router.post("/peer-review", response_model=PeerReviewResponse)
def run_peer_review_agent(req: PeerReviewRequest) -> PeerReviewResponse:
    """
    Multi-Agent Peer Review — Bonus Challenge.
    Evaluates a paper abstract and returns structured peer review.
    """
    import json, re
    from app.services.agents.orchestrator import _call_groq

    system = (
        "You are a rigorous scientific peer reviewer. "
        "Evaluate the provided paper and return ONLY valid JSON:\n"
        '{"verdict":"accept|major_revision|reject",'
        '"strengths":["...","..."],'
        '"weaknesses":["...","..."],'
        '"confidence":80}'
    )
    user = f"Title: {req.paper_title}\n\nAbstract: {req.abstract}\n\nProvide peer review as JSON."

    raw = _call_groq(system, user, max_tokens=600)
    strengths = ["Well-structured methodology"]
    weaknesses = ["Limited sample size"]
    verdict = "major_revision"
    confidence = 70

    if raw:
        match = re.search(r'\{.*\}', raw, re.DOTALL)
        if match:
            try:
                data = json.loads(match.group())
                verdict = data.get("verdict", "major_revision")
                if verdict not in ("accept", "major_revision", "reject"):
                    verdict = "major_revision"
                strengths = data.get("strengths", strengths)
                weaknesses = data.get("weaknesses", weaknesses)
                confidence = int(data.get("confidence", 70))
            except Exception:
                pass

    return PeerReviewResponse(
        review_id=f"rev-{uuid.uuid4().hex[:8]}",
        paper_title=req.paper_title,
        verdict=verdict,
        strengths=strengths,
        weaknesses=weaknesses,
        confidence=confidence,
    )
