from enum import Enum
from pydantic import BaseModel


class EntityKind(str, Enum):
    disease = "disease"
    drug = "drug"
    gene = "gene"
    organization = "organization"
    researcher = "researcher"
    technology = "technology"


class Entity(BaseModel):
    label: str
    kind: EntityKind


class Citation(BaseModel):
    id: int
    title: str
    authors: str
    year: int
    source: str


class Paper(BaseModel):
    id: str
    title: str
    authors: list[str]
    organization: str
    year: int
    journal: str
    abstract: str
    entities: list[Entity]
    confidence: int
    novelty_score: int = 0        # NEW: computed novelty / innovation score
    duplicate_of: str | None = None  # NEW: id of original if duplicate


class ClaimSide(BaseModel):
    text: str
    source: str
    year: int


class Severity(str, Enum):
    high = "high"
    medium = "medium"
    low = "low"


class ContradictionPair(BaseModel):
    id: str
    topic: str
    claimA: ClaimSide
    claimB: ClaimSide
    severity: Severity


class Hypothesis(BaseModel):
    id: str
    question: str
    rationale: str
    relatedDrug: str | None = None
    relatedDisease: str | None = None
    noveltyScore: int


class ChatRole(str, Enum):
    user = "user"
    assistant = "assistant"


class ChatMessage(BaseModel):
    id: str
    role: ChatRole
    content: str
    citations: list[Citation] | None = None
    confidence: int | None = None


class ChatRequest(BaseModel):
    message: str
    history: list[ChatMessage] = []


class GraphNode(BaseModel):
    id: str
    label: str
    kind: EntityKind
    x: float
    y: float


class GraphEdge(BaseModel):
    source: str
    target: str
    relation: str


class GraphResponse(BaseModel):
    nodes: list[GraphNode]
    edges: list[GraphEdge]


class TrendPoint(BaseModel):
    month: str
    papers: int
    trials: int


class TopicShare(BaseModel):
    topic: str
    value: int


class DashboardMetrics(BaseModel):
    papers_indexed: int
    active_trials: int
    connected_scientists: int
    open_contradictions: int
    trend: list[TrendPoint]
    topic_share: list[TopicShare]
    recent_papers: list[Paper]
    innovation_score: int = 0       # NEW: computed from paper novelty
    emerging_topics: list[str] = [] # NEW: top emerging topics


class SearchRequest(BaseModel):
    query: str
    mode: str = "concept"  # concept | similar_studies | research_gap | experimental_method
    limit: int = 10


class SearchResult(BaseModel):
    paper: Paper
    relevance: int


class LiteratureReviewSection(BaseModel):
    title: str
    body: str


class LiteratureReview(BaseModel):
    topic: str
    source_count: int
    sections: list[LiteratureReviewSection]
    sources: list[Paper]


class IngestJobStatus(str, Enum):
    queued = "queued"
    processing = "processing"
    done = "done"
    failed = "failed"


class IngestJob(BaseModel):
    job_id: str
    filename: str
    status: IngestJobStatus
    extracted_entities: list[Entity] = []


# NEW: Novelty Score Response
class NoveltyScore(BaseModel):
    paper_id: str
    title: str
    score: int       # 0-100
    rationale: str


# NEW: Duplicate Detection
class DuplicateGroup(BaseModel):
    canonical_id: str
    canonical_title: str
    duplicates: list[str]  # list of paper ids


# NEW: Analytics summary
class AnalyticsSummary(BaseModel):
    total_papers: int
    total_entities: int
    top_journals: list[dict]
    top_entities: list[dict]
    yearly_distribution: list[dict]
    innovation_score: int
