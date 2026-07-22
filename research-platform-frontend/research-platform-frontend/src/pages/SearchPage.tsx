import { useState, useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { AppShell } from '@/components/AppShell'
import { EntityTag } from '@/components/EntityTag'
import { ConfidenceGauge } from '@/components/ConfidenceGauge'
import { search, uploadDocument } from '@/services/api'
import type { SearchResult, IngestJob } from '@/types'
import { Search as SearchIcon, Upload, RefreshCw, CircleCheck, CircleX } from 'lucide-react'
import clsx from 'clsx'

const FILTERS = [
  { label: 'Concept',             mode: 'concept' },
  { label: 'Similar Studies',     mode: 'similar_studies' },
  { label: 'Research Gap',        mode: 'research_gap' },
  { label: 'Experimental Method', mode: 'experimental_method' },
]

export default function SearchPage() {
  const location = useLocation()
  const params = new URLSearchParams(location.search)
  const initialQ = params.get('q') ?? 'BTK inhibitor resistance in relapsed CLL'

  const [query, setQuery] = useState(initialQ)
  const [activeFilter, setActiveFilter] = useState('concept')
  const [results, setResults] = useState<SearchResult[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploadJob, setUploadJob] = useState<IngestJob | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  async function runSearch(q: string) {
    if (!q.trim()) return
    setLoading(true); setError(null)
    try { setResults(await search(q)) }
    catch (e) { setError(e instanceof Error ? e.message : 'Search failed') }
    finally { setLoading(false) }
  }

  useEffect(() => { runSearch(query) }, [])

  // Re-run search when URL changes (from Topbar quick-search)
  useEffect(() => {
    const q = new URLSearchParams(location.search).get('q')
    if (q && q !== query) { setQuery(q); runSearch(q) }
  }, [location.search])

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true); setUploadError(null); setUploadJob(null)
    try {
      const job = await uploadDocument(file)
      setUploadJob(job)
      setTimeout(() => runSearch(query), 1200)
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : 'Upload failed')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <AppShell eyebrow="Discover" title="Semantic Search">
      {/* Search bar */}
      <form onSubmit={(e) => { e.preventDefault(); runSearch(query) }}
        className="flex items-center gap-3 card px-4 py-3 card-hover">
        <SearchIcon size={17} className="shrink-0 text-text-faint" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 bg-transparent font-sans text-[15px] text-text outline-none placeholder:text-text-faint"
          placeholder="Search papers by meaning, concept, or research gap…"
        />
        <button type="submit" className="btn btn-primary btn-sm">Search</button>
      </form>

      {/* Filters + Upload */}
      <div className="mt-3 flex items-center justify-between flex-wrap gap-2">
        <div className="flex gap-1.5 flex-wrap">
          {FILTERS.map((f) => (
            <button key={f.mode}
              onClick={() => { setActiveFilter(f.mode); runSearch(query) }}
              className={clsx(
                'btn btn-sm rounded-full',
                activeFilter === f.mode ? 'btn-teal' : 'btn-secondary'
              )}>
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {uploading && <span className="font-mono text-[10.5px] text-text-faint animate-pulse">Uploading…</span>}
          {uploadJob && (
            <span className="flex items-center gap-1.5 font-mono text-[10.5px] text-teal">
              <CircleCheck size={12}/> {uploadJob.filename} · {uploadJob.extracted_entities.length} entities
            </span>
          )}
          {uploadError && (
            <span className="flex items-center gap-1.5 font-mono text-[10.5px] text-rust">
              <CircleX size={12}/> {uploadError}
            </span>
          )}
          <button onClick={() => fileRef.current?.click()} disabled={uploading}
            className="btn btn-secondary btn-sm">
            <Upload size={12}/> Upload Paper
          </button>
          <input ref={fileRef} type="file" accept=".pdf,.txt,.docx" className="hidden" onChange={handleUpload}/>
        </div>
      </div>

      {/* Results */}
      <div className="mt-5 space-y-3">
        {loading && Array.from({length:4}).map((_,i) => (
          <div key={i} className="skeleton rounded-xl h-32"/>
        ))}

        {error && !loading && (
          <div className="card p-10 flex flex-col items-center gap-3 text-center">
            <p className="text-sm text-text-muted">{error}</p>
            <button onClick={() => runSearch(query)} className="btn btn-secondary btn-sm"><RefreshCw size={12}/>Retry</button>
          </div>
        )}

        {!loading && !error && results?.length === 0 && (
          <div className="card p-10 text-center">
            <p className="text-sm text-text-muted">No results. Try a different query or upload a paper.</p>
          </div>
        )}

        {!loading && !error && results?.map((r, i) => (
          <div key={r.paper.id} className="card card-hover p-5 animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
            <div className="flex items-start justify-between gap-6">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-[10px] font-medium text-text-faint w-5">#{i+1}</span>
                  <h3 className="font-sans text-[15px] font-semibold text-text leading-snug">{r.paper.title}</h3>
                </div>
                <p className="font-mono text-[10.5px] text-text-faint ml-7">
                  {r.paper.authors.slice(0,2).join(', ')}{r.paper.authors.length > 2 ? ' et al.' : ''} · {r.paper.organization} · {r.paper.journal} · {r.paper.year}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-text-muted ml-7">{r.paper.abstract}</p>
                <div className="mt-3 ml-7 flex flex-wrap gap-1.5">
                  {r.paper.entities.map((e) => <EntityTag key={e.label} label={e.label} kind={e.kind}/>)}
                </div>
              </div>
              <div className="shrink-0 pt-1">
                <ConfidenceGauge value={r.relevance} label="Relevance"/>
              </div>
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  )
}
