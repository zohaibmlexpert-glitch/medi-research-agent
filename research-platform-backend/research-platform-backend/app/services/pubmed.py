"""
PubMed E-utilities client — free, no API key needed.
Fetches real research papers and stores them in SQLite.
"""
import json
import logging
import re
import uuid
from xml.etree import ElementTree as ET

import httpx

from app.core.config import settings

logger = logging.getLogger(__name__)

ESEARCH_URL = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi"
EFETCH_URL  = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi"


def _clean(text: str | None) -> str:
    if not text:
        return ""
    return re.sub(r"\s+", " ", text).strip()


def fetch_papers(query: str, max_results: int | None = None) -> list[dict]:
    """
    Search PubMed and return a list of paper dicts matching app/schemas/models.py Paper shape.
    """
    limit = max_results or settings.pubmed_max_results
    try:
        # 1. Search for PMIDs
        search_resp = httpx.get(
            ESEARCH_URL,
            params={"db": "pubmed", "term": query, "retmax": limit, "retmode": "json"},
            timeout=15,
        )
        search_resp.raise_for_status()
        pmids: list[str] = search_resp.json().get("esearchresult", {}).get("idlist", [])

        if not pmids:
            logger.info("PubMed: no results for query '%s'", query)
            return []

        # 2. Fetch full records
        fetch_resp = httpx.post(
            EFETCH_URL,
            data={"db": "pubmed", "id": ",".join(pmids), "rettype": "xml", "retmode": "xml"},
            timeout=20,
        )
        fetch_resp.raise_for_status()

        return _parse_xml(fetch_resp.text)

    except Exception as exc:
        logger.warning("PubMed fetch failed: %s", exc)
        return []


def _parse_xml(xml_text: str) -> list[dict]:
    papers = []
    try:
        root = ET.fromstring(xml_text)
    except ET.ParseError:
        return papers

    for article in root.findall(".//PubmedArticle"):
        try:
            pmid_el = article.find(".//PMID")
            pmid = pmid_el.text if pmid_el is not None else str(uuid.uuid4())[:8]

            title_el = article.find(".//ArticleTitle")
            title = _clean(title_el.text if title_el is not None else "")
            if not title:
                continue

            abstract_parts = article.findall(".//AbstractText")
            abstract = _clean(" ".join((el.text or "") for el in abstract_parts))
            if not abstract:
                abstract = "No abstract available."

            # Authors
            authors: list[str] = []
            for author in article.findall(".//Author"):
                last = author.findtext("LastName", "")
                fore = author.findtext("ForeName", "")
                initials = author.findtext("Initials", "")
                if last:
                    name = f"{fore or initials} {last}".strip() if (fore or initials) else last
                    authors.append(name)
            if not authors:
                authors = ["Unknown Author"]

            # Journal & year
            journal = _clean(article.findtext(".//Journal/Title", "Unknown Journal"))
            year_text = article.findtext(".//PubDate/Year", "")
            if not year_text:
                year_text = article.findtext(".//PubDate/MedlineDate", "2024")[:4]
            try:
                year = int(year_text)
            except ValueError:
                year = 2024

            # Affiliation → organization
            affiliation = _clean(article.findtext(".//AffiliationInfo/Affiliation", ""))
            organization = affiliation[:80] if affiliation else "Unknown"

            # MeSH headings → entities
            entities: list[dict] = []
            seen_labels: set[str] = set()
            for mesh in article.findall(".//MeshHeading/DescriptorName"):
                label = _clean(mesh.text)
                if label and label not in seen_labels:
                    seen_labels.add(label)
                    entities.append({"label": label, "kind": "disease"})
                if len(entities) >= 6:
                    break

            papers.append({
                "id": f"pm-{pmid}",
                "title": title,
                "authors": authors,
                "organization": organization,
                "year": year,
                "journal": journal,
                "abstract": abstract,
                "entities": entities,
                "confidence": 75,
                "source": "pubmed",
            })

        except Exception as exc:
            logger.debug("Skipping article due to parse error: %s", exc)
            continue

    return papers
