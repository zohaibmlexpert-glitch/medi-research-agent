"""
AI agent orchestration — uses Groq LLaMA-3 for real LLM-powered features.
All three agents (literature review, contradictions, hypotheses) now call
the real Groq API with retrieved paper context.
"""
import json
import logging
import re
import uuid

from groq import Groq

from app.core.config import settings
from app.schemas.models import (
    LiteratureReview, LiteratureReviewSection,
    ContradictionPair, ClaimSide, Severity,
    Hypothesis,
)
from app.services.rag.retriever import retrieve_papers
from app.services import seed_data

logger = logging.getLogger(__name__)

_client: Groq | None = None


def _get_client() -> Groq:
    global _client
    if _client is None:
        _client = Groq(api_key=settings.groq_api_key)
    return _client


def _call_groq(system: str, user: str, max_tokens: int = 1200) -> str:
    try:
        resp = _get_client().chat.completions.create(
            model=settings.groq_model,
            messages=[
                {"role": "system", "content": system},
                {"role": "user",   "content": user},
            ],
            temperature=0.4,
            max_tokens=max_tokens,
        )
        return resp.choices[0].message.content or ""
    except Exception as exc:
        logger.error("Groq API error: %s", exc)
        return ""


# ── Literature Review ──────────────────────────────────────────────────────────

def literature_review_agent(topic: str) -> LiteratureReview:
    papers = retrieve_papers(topic, limit=6)
    if not papers:
        papers = seed_data.papers

    paper_summaries = "\n\n".join(
        f"[{i+1}] {p.title} ({p.year}, {p.journal})\n{p.abstract[:400]}"
        for i, p in enumerate(papers)
    )

    system = (
        "You are a senior biomedical research analyst. "
        "Write a structured literature review with exactly 5 sections. "
        "Return ONLY valid JSON with this exact structure:\n"
        '{"sections": [{"title": "...", "body": "..."}, ...]}\n'
        "Section titles must be: Research Summary, Existing Findings, "
        "Research Gap Analysis, Important Discoveries, Future Research Directions."
    )
    user = (
        f"Topic: {topic}\n\nPapers:\n\n{paper_summaries}\n\n"
        "Write a comprehensive literature review in JSON format."
    )

    raw = _call_groq(system, user, max_tokens=1400)

    sections: list[LiteratureReviewSection] = []
    if raw:
        # Extract JSON from response
        match = re.search(r'\{.*\}', raw, re.DOTALL)
        if match:
            try:
                data = json.loads(match.group())
                for s in data.get("sections", []):
                    if s.get("title") and s.get("body"):
                        sections.append(LiteratureReviewSection(title=s["title"], body=s["body"]))
            except json.JSONDecodeError:
                pass

    # Fallback if LLM response parsing fails
    if not sections:
        sections = [
            LiteratureReviewSection(
                title="Research Summary",
                body=f"Analysis of {len(papers)} papers on {topic}. "
                     + "; ".join(p.title for p in papers[:3]) + ".",
            ),
            LiteratureReviewSection(
                title="Existing Findings",
                body=" ".join(p.abstract[:200] for p in papers[:2]),
            ),
            LiteratureReviewSection(title="Research Gap Analysis", body="Further studies are needed."),
            LiteratureReviewSection(title="Important Discoveries", body="See source papers for details."),
            LiteratureReviewSection(title="Future Research Directions", body="Continued investigation recommended."),
        ]

    return LiteratureReview(
        topic=topic,
        source_count=len(papers),
        sections=sections,
        sources=papers,
    )


# ── Contradictions ─────────────────────────────────────────────────────────────

def contradiction_agent() -> list[ContradictionPair]:
    papers = retrieve_papers("contradictions findings disagreement", limit=8)
    if not papers:
        return seed_data.contradictions

    paper_summaries = "\n\n".join(
        f"[{p.id}] {p.title} ({p.year}): {p.abstract[:300]}"
        for p in papers
    )

    system = (
        "You are a scientific fact-checker identifying contradictions between research papers. "
        "Return ONLY valid JSON array with this structure:\n"
        '[{"id":"c-1","topic":"...","claimA":{"text":"...","source":"...","year":2024},'
        '"claimB":{"text":"...","source":"...","year":2024},"severity":"high|medium|low"}]'
    )
    user = (
        f"Papers:\n\n{paper_summaries}\n\n"
        "Identify 2-3 genuine contradictions or conflicting findings between these papers. "
        "Return JSON array only."
    )

    raw = _call_groq(system, user, max_tokens=800)
    contradictions: list[ContradictionPair] = []

    if raw:
        match = re.search(r'\[.*\]', raw, re.DOTALL)
        if match:
            try:
                items = json.loads(match.group())
                for item in items[:4]:
                    severity_val = item.get("severity", "medium")
                    if severity_val not in ("high", "medium", "low"):
                        severity_val = "medium"
                    cA = item.get("claimA", {})
                    cB = item.get("claimB", {})
                    contradictions.append(ContradictionPair(
                        id=item.get("id", f"c-{uuid.uuid4().hex[:6]}"),
                        topic=item.get("topic", "Unknown"),
                        claimA=ClaimSide(
                            text=cA.get("text", ""),
                            source=cA.get("source", "Unknown"),
                            year=int(cA.get("year", 2024)),
                        ),
                        claimB=ClaimSide(
                            text=cB.get("text", ""),
                            source=cB.get("source", "Unknown"),
                            year=int(cB.get("year", 2024)),
                        ),
                        severity=Severity(severity_val),
                    ))
            except (json.JSONDecodeError, Exception) as exc:
                logger.warning("Contradiction parsing failed: %s", exc)

    return contradictions if contradictions else seed_data.contradictions


# ── Hypotheses ─────────────────────────────────────────────────────────────────

def hypothesis_agent() -> list[Hypothesis]:
    papers = retrieve_papers("novel research hypothesis future directions", limit=6)
    if not papers:
        return seed_data.hypotheses

    paper_summaries = "\n\n".join(
        f"[{p.id}] {p.title} ({p.year}): {p.abstract[:300]}"
        for p in papers
    )

    system = (
        "You are a biomedical research strategist generating novel testable hypotheses. "
        "Return ONLY valid JSON array:\n"
        '[{"id":"h-1","question":"...","rationale":"...","relatedDrug":"...or null",'
        '"relatedDisease":"...or null","noveltyScore":75}]'
    )
    user = (
        f"Papers:\n\n{paper_summaries}\n\n"
        "Generate 3 novel, specific, testable research hypotheses inspired by gaps or patterns "
        "in these papers. noveltyScore 0-100. Return JSON array only."
    )

    raw = _call_groq(system, user, max_tokens=800)
    hypotheses: list[Hypothesis] = []

    if raw:
        match = re.search(r'\[.*\]', raw, re.DOTALL)
        if match:
            try:
                items = json.loads(match.group())
                for item in items[:4]:
                    hypotheses.append(Hypothesis(
                        id=item.get("id", f"h-{uuid.uuid4().hex[:6]}"),
                        question=item.get("question", ""),
                        rationale=item.get("rationale", ""),
                        relatedDrug=item.get("relatedDrug") or None,
                        relatedDisease=item.get("relatedDisease") or None,
                        noveltyScore=int(item.get("noveltyScore", 70)),
                    ))
            except (json.JSONDecodeError, Exception) as exc:
                logger.warning("Hypothesis parsing failed: %s", exc)

    return hypotheses if hypotheses else seed_data.hypotheses
