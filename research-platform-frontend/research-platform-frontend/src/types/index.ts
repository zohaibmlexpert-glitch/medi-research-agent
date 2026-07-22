export type EntityKind = 'disease' | 'drug' | 'gene' | 'organization' | 'researcher' | 'technology'

export interface Citation {
  id: number
  title: string
  authors: string
  year: number
  source: string
}

export interface Paper {
  id: string
  title: string
  authors: string[]
  organization: string
  year: number
  journal: string
  abstract: string
  entities: { label: string; kind: EntityKind }[]
  confidence: number
  novelty_score?: number
  duplicate_of?: string | null
}

export interface ContradictionPair {
  id: string
  topic: string
  claimA: { text: string; source: string; year: number }
  claimB: { text: string; source: string; year: number }
  severity: 'high' | 'medium' | 'low'
}

export interface Hypothesis {
  id: string
  question: string
  rationale: string
  relatedDrug?: string
  relatedDisease?: string
  noveltyScore: number
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  citations?: Citation[]
  confidence?: number
}

export interface GraphNode {
  id: string
  label: string
  kind: EntityKind
  x: number
  y: number
}

export interface GraphEdge {
  source: string
  target: string
  relation: string
}

export interface GraphResponse {
  nodes: GraphNode[]
  edges: GraphEdge[]
}

export interface TrendPoint {
  month: string
  papers: number
  trials: number
}

export interface TopicShare {
  topic: string
  value: number
}

export interface DashboardMetrics {
  papers_indexed: number
  active_trials: number
  connected_scientists: number
  open_contradictions: number
  trend: TrendPoint[]
  topic_share: TopicShare[]
  recent_papers: Paper[]
  innovation_score: number
  emerging_topics: string[]
}

export interface SearchResult {
  paper: Paper
  relevance: number
}

export interface LiteratureReviewSection {
  title: string
  body: string
}

export interface LiteratureReview {
  topic: string
  source_count: number
  sections: LiteratureReviewSection[]
  sources: Paper[]
}

export type IngestJobStatus = 'queued' | 'processing' | 'done' | 'failed'

export interface IngestJob {
  job_id: string
  filename: string
  status: IngestJobStatus
  extracted_entities: { label: string; kind: EntityKind }[]
}

// Analytics
export interface NoveltyScore {
  paper_id: string
  title: string
  score: number
  rationale: string
}

export interface DuplicateGroup {
  canonical_id: string
  canonical_title: string
  duplicates: string[]
}

export interface AnalyticsSummary {
  total_papers: number
  total_entities: number
  top_journals: { journal: string; count: number }[]
  top_entities: { entity: string; count: number }[]
  yearly_distribution: { year: number; count: number }[]
  innovation_score: number
}

// Citations
export interface FormattedCitation {
  paper_id: string
  title: string
  citation: string
  format: string
}

// Timeline
export interface TimelineEvent {
  year: number
  title: string
  description: string
  paper_id?: string | null
  significance: 'breakthrough' | 'incremental' | 'foundation'
}

export interface TimelineResponse {
  topic: string
  events: TimelineEvent[]
}

// Agents
export interface ResearchReport {
  report_id: string
  topic: string
  papers_fetched: number
  literature_review: LiteratureReview
  contradictions: ContradictionPair[]
  hypotheses: Hypothesis[]
  status: string
}

export interface PeerReviewResponse {
  review_id: string
  paper_title: string
  verdict: 'accept' | 'major_revision' | 'reject'
  strengths: string[]
  weaknesses: string[]
  confidence: number
}
