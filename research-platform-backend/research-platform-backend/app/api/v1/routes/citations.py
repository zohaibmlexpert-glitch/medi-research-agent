"""
Automatic Citation Generator — Bonus Challenge.
Generates properly formatted citations in APA, MLA, Vancouver, and BibTeX formats.
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services.paper_store import get_papers

router = APIRouter(prefix="/citations", tags=["citations"])


class CitationRequest(BaseModel):
    paper_ids: list[str]
    format: str = "apa"   # apa | mla | vancouver | bibtex


class FormattedCitation(BaseModel):
    paper_id: str
    title: str
    citation: str
    format: str


def _apa(p) -> str:
    authors = ", ".join(p.authors[:3])
    if len(p.authors) > 3:
        authors += ", et al."
    return f"{authors} ({p.year}). {p.title}. *{p.journal}*."


def _mla(p) -> str:
    first = p.authors[0] if p.authors else "Unknown"
    rest = ", ".join(p.authors[1:3])
    author_str = f"{first}, et al." if len(p.authors) > 2 else (
        f"{first}, and {rest}" if rest else first
    )
    return f'{author_str}. "{p.title}." *{p.journal}*, {p.year}.'


def _vancouver(p) -> str:
    authors = ", ".join(p.authors[:6])
    if len(p.authors) > 6:
        authors += " et al"
    return f"{authors}. {p.title}. {p.journal}. {p.year}."


def _bibtex(p) -> str:
    key = p.authors[0].split()[-1].lower() + str(p.year) if p.authors else "unknown2024"
    key = "".join(c for c in key if c.isalnum())
    return (
        f"@article{{{key},\n"
        f"  title = {{{p.title}}},\n"
        f"  author = {{{' and '.join(p.authors)}}},\n"
        f"  journal = {{{p.journal}}},\n"
        f"  year = {{{p.year}}},\n"
        f"  organization = {{{p.organization}}}\n"
        f"}}"
    )


FORMAT_FNS = {"apa": _apa, "mla": _mla, "vancouver": _vancouver, "bibtex": _bibtex}


@router.post("/generate", response_model=list[FormattedCitation])
def generate_citations(req: CitationRequest) -> list[FormattedCitation]:
    fmt = req.format.lower()
    if fmt not in FORMAT_FNS:
        raise HTTPException(status_code=400, detail=f"Unsupported format '{fmt}'. Use: apa, mla, vancouver, bibtex")

    papers_by_id = {p.id: p for p in get_papers()}
    results: list[FormattedCitation] = []

    for pid in req.paper_ids:
        paper = papers_by_id.get(pid)
        if not paper:
            continue
        results.append(FormattedCitation(
            paper_id=pid,
            title=paper.title,
            citation=FORMAT_FNS[fmt](paper),
            format=fmt,
        ))

    return results


@router.get("/paper/{paper_id}", response_model=list[FormattedCitation])
def get_all_citations(paper_id: str) -> list[FormattedCitation]:
    """Return citations for one paper in all four formats."""
    papers_by_id = {p.id: p for p in get_papers()}
    paper = papers_by_id.get(paper_id)
    if not paper:
        raise HTTPException(status_code=404, detail="Paper not found")

    return [
        FormattedCitation(
            paper_id=paper_id,
            title=paper.title,
            citation=fn(paper),
            format=fmt,
        )
        for fmt, fn in FORMAT_FNS.items()
    ]
