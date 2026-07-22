/**
 * Full typed API client — covers every endpoint in the EEF AI-003 spec.
 */
import type {
  DashboardMetrics, SearchResult, ChatMessage, GraphResponse,
  GraphNode, GraphEdge, LiteratureReview, ContradictionPair,
  Hypothesis, IngestJob, NoveltyScore, DuplicateGroup,
  AnalyticsSummary, FormattedCitation, TimelineResponse,
  ResearchReport, PeerReviewResponse,
} from '@/types'

const BASE = import.meta.env.VITE_API_URL as string

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    ...init,
  })
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText)
    throw new Error(`API ${res.status}: ${text}`)
  }
  return res.json() as Promise<T>
}

// ── Dashboard ────────────────────────────────────────────────────────────────
export async function getDashboard(): Promise<DashboardMetrics> {
  return apiFetch<DashboardMetrics>('/dashboard')
}

// ── Search ───────────────────────────────────────────────────────────────────
export async function search(q: string, limit = 10): Promise<SearchResult[]> {
  return apiFetch<SearchResult[]>(`/search?${new URLSearchParams({ q, limit: String(limit) })}`)
}

// ── Copilot ──────────────────────────────────────────────────────────────────
export async function sendChatMessage(message: string): Promise<ChatMessage> {
  return apiFetch<ChatMessage>('/copilot/chat', {
    method: 'POST',
    body: JSON.stringify({ message }),
  })
}

// ── Knowledge Graph ───────────────────────────────────────────────────────────
export async function getKnowledgeGraph(): Promise<GraphResponse> {
  return apiFetch<GraphResponse>('/knowledge-graph')
}
export async function getNode(id: string): Promise<GraphNode> {
  return apiFetch<GraphNode>(`/knowledge-graph/nodes/${encodeURIComponent(id)}`)
}
export async function getNodeNeighbors(id: string): Promise<GraphEdge[]> {
  return apiFetch<GraphEdge[]>(`/knowledge-graph/nodes/${encodeURIComponent(id)}/neighbors`)
}

// ── Literature Review ─────────────────────────────────────────────────────────
export async function getLiteratureReview(topic?: string): Promise<LiteratureReview> {
  const params = topic ? `?topic=${encodeURIComponent(topic)}` : ''
  return apiFetch<LiteratureReview>(`/literature-review${params}`)
}

// ── Contradictions ────────────────────────────────────────────────────────────
export async function getContradictions(): Promise<ContradictionPair[]> {
  return apiFetch<ContradictionPair[]>('/contradictions')
}

// ── Hypotheses ────────────────────────────────────────────────────────────────
export async function getHypotheses(): Promise<Hypothesis[]> {
  return apiFetch<Hypothesis[]>('/hypotheses')
}

// ── Documents ─────────────────────────────────────────────────────────────────
export async function uploadDocument(file: File): Promise<IngestJob> {
  const form = new FormData()
  form.append('file', file)
  const res = await fetch(`${BASE}/documents/upload`, { method: 'POST', body: form })
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText)
    throw new Error(`API ${res.status}: ${text}`)
  }
  return res.json() as Promise<IngestJob>
}
export async function getDocumentJob(jobId: string): Promise<IngestJob> {
  return apiFetch<IngestJob>(`/documents/jobs/${encodeURIComponent(jobId)}`)
}

// ── Analytics ─────────────────────────────────────────────────────────────────
export async function getNoveltyScores(): Promise<NoveltyScore[]> {
  return apiFetch<NoveltyScore[]>('/analytics/novelty')
}
export async function getDuplicates(): Promise<DuplicateGroup[]> {
  return apiFetch<DuplicateGroup[]>('/analytics/duplicates')
}
export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  return apiFetch<AnalyticsSummary>('/analytics/summary')
}

// ── Citations ─────────────────────────────────────────────────────────────────
export async function generateCitations(paperIds: string[], format: string): Promise<FormattedCitation[]> {
  return apiFetch<FormattedCitation[]>('/citations/generate', {
    method: 'POST',
    body: JSON.stringify({ paper_ids: paperIds, format }),
  })
}
export async function getAllCitations(paperId: string): Promise<FormattedCitation[]> {
  return apiFetch<FormattedCitation[]>(`/citations/paper/${encodeURIComponent(paperId)}`)
}

// ── Timeline ──────────────────────────────────────────────────────────────────
export async function getTimeline(topic: string): Promise<TimelineResponse> {
  return apiFetch<TimelineResponse>(`/timeline?topic=${encodeURIComponent(topic)}`)
}

// ── Agents ────────────────────────────────────────────────────────────────────
export async function runResearchAgent(topic: string, fetchNewPapers = true, maxPapers = 10): Promise<ResearchReport> {
  return apiFetch<ResearchReport>('/agents/research-report', {
    method: 'POST',
    body: JSON.stringify({ topic, fetch_new_papers: fetchNewPapers, max_papers: maxPapers }),
  })
}
export async function runPeerReview(paperTitle: string, abstract: string): Promise<PeerReviewResponse> {
  return apiFetch<PeerReviewResponse>('/agents/peer-review', {
    method: 'POST',
    body: JSON.stringify({ paper_title: paperTitle, abstract }),
  })
}
