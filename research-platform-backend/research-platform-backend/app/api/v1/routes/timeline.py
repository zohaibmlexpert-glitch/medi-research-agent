"""
Scientific Timeline Generator — Bonus Challenge.
Generates a chronological timeline of discoveries for a research topic.
"""
import json
import re
from fastapi import APIRouter
from pydantic import BaseModel
from app.services.agents.orchestrator import _call_groq
from app.services.rag.retriever import retrieve_papers

router = APIRouter(prefix="/timeline", tags=["timeline"])


class TimelineEvent(BaseModel):
    year: int
    title: str
    description: str
    paper_id: str | None = None
    significance: str  # "breakthrough" | "incremental" | "foundation"


class TimelineResponse(BaseModel):
    topic: str
    events: list[TimelineEvent]


@router.get("", response_model=TimelineResponse)
def get_timeline(topic: str = "cancer immunotherapy") -> TimelineResponse:
    """Generate a scientific timeline of key discoveries for a topic."""
    papers = retrieve_papers(topic, limit=8)

    paper_summaries = "\n".join(
        f"- {p.year}: {p.title} ({p.journal})"
        for p in sorted(papers, key=lambda x: x.year)
    )

    system = (
        "You are a science historian. Generate a chronological research timeline. "
        "Return ONLY valid JSON array:\n"
        '[{"year":2020,"title":"...","description":"...","significance":"breakthrough|incremental|foundation"}]'
    )
    user = (
        f"Topic: {topic}\n\nKnown papers:\n{paper_summaries}\n\n"
        "Generate 5-8 key timeline events. Include events from the papers if relevant. "
        "Add important historical milestones even if not in the paper list. "
        "Return JSON array only."
    )

    raw = _call_groq(system, user, max_tokens=800)
    events: list[TimelineEvent] = []

    if raw:
        match = re.search(r'\[.*\]', raw, re.DOTALL)
        if match:
            try:
                items = json.loads(match.group())
                paper_by_year = {p.year: p.id for p in papers}
                for item in items:
                    year = int(item.get("year", 2020))
                    sig = item.get("significance", "incremental")
                    if sig not in ("breakthrough", "incremental", "foundation"):
                        sig = "incremental"
                    events.append(TimelineEvent(
                        year=year,
                        title=item.get("title", ""),
                        description=item.get("description", ""),
                        paper_id=paper_by_year.get(year),
                        significance=sig,
                    ))
            except Exception:
                pass

    # Fallback: use paper data directly
    if not events and papers:
        for p in sorted(papers, key=lambda x: x.year)[:6]:
            events.append(TimelineEvent(
                year=p.year,
                title=p.title,
                description=p.abstract[:200],
                paper_id=p.id,
                significance="incremental",
            ))

    events.sort(key=lambda e: e.year)
    return TimelineResponse(topic=topic, events=events)
