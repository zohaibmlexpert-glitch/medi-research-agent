"""
RAG chain — uses Groq LLaMA-3 for real AI responses.
Retrieves relevant papers, builds a context prompt, calls Groq API.
"""
import logging
import uuid

from groq import Groq

from app.core.config import settings
from app.schemas.models import ChatMessage, ChatRole, Citation
from app.services.rag.retriever import retrieve

logger = logging.getLogger(__name__)

_groq_client: Groq | None = None


def _get_client() -> Groq:
    global _groq_client
    if _groq_client is None:
        _groq_client = Groq(api_key=settings.groq_api_key)
    return _groq_client


def _build_citations(papers) -> list[Citation]:
    return [
        Citation(
            id=i + 1,
            title=p.title,
            authors=", ".join(p.authors[:2]) + (" et al." if len(p.authors) > 2 else ""),
            year=p.year,
            source=p.journal,
        )
        for i, p in enumerate(papers)
    ]


def answer(question: str) -> ChatMessage:
    results = retrieve(question, limit=4)
    top = [r for r in results if r.relevance >= 20]

    # Build context from retrieved papers
    context_parts = []
    for r in top[:4]:
        p = r.paper
        context_parts.append(
            f"Paper: {p.title}\n"
            f"Authors: {', '.join(p.authors[:2])}\n"
            f"Journal: {p.journal} ({p.year})\n"
            f"Abstract: {p.abstract[:500]}"
        )
    context = "\n\n---\n\n".join(context_parts) if context_parts else "No papers found in index."

    system_prompt = (
        "You are a scientific research assistant for a biomedical research platform. "
        "Answer questions based on the provided paper abstracts. "
        "Be concise, accurate, and cite specific papers when possible. "
        "If the context doesn't contain enough information, say so honestly. "
        "Format your response in clear paragraphs. Do not use markdown headers."
    )

    user_prompt = (
        f"Context papers:\n\n{context}\n\n"
        f"Question: {question}\n\n"
        "Provide a focused, evidence-based answer using the papers above."
    )

    try:
        client = _get_client()
        completion = client.chat.completions.create(
            model=settings.groq_model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user",   "content": user_prompt},
            ],
            temperature=0.3,
            max_tokens=600,
        )
        content = completion.choices[0].message.content or "No response generated."
        confidence = min(95, max(30, int(sum(r.relevance for r in top) / max(len(top), 1))))
        citations = _build_citations([r.paper for r in top[:3]])

    except Exception as exc:
        logger.error("Groq API error: %s", exc)
        content = (
            f"I encountered an error contacting the AI model: {exc}. "
            "Please check your GROQ_API_KEY and try again."
        )
        confidence = 0
        citations = []

    return ChatMessage(
        id=f"a-{uuid.uuid4().hex[:10]}",
        role=ChatRole.assistant,
        content=content,
        citations=citations or None,
        confidence=confidence,
    )
