import { useState, useEffect } from 'react'
import { AppShell } from '@/components/AppShell'
import { getLiteratureReview } from '@/services/api'
import type { LiteratureReview as LRType } from '@/types'
import { FileStack, RefreshCw, Search } from 'lucide-react'

const TOPICS = ['CLL / BTK inhibitors', 'cancer immunotherapy', 'CRISPR gene therapy', 'Alzheimer drug discovery']

export default function LiteratureReview() {
  const [topic, setTopic] = useState('CLL / BTK inhibitors')
  const [input, setInput] = useState('CLL / BTK inhibitors')
  const [data, setData] = useState<LRType | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function load(t: string) {
    setLoading(true); setError(null)
    try { const d = await getLiteratureReview(t); setData(d); setTopic(d.topic) }
    catch (e) { setError(e instanceof Error ? e.message : 'Failed') }
    finally { setLoading(false) }
  }

  useEffect(() => { load(topic) }, [])

  return (
    <AppShell eyebrow="Synthesize" title="Literature Review Generator">
      {/* Topic search */}
      <form onSubmit={(e) => { e.preventDefault(); load(input) }}
        className="flex items-center gap-3 card px-4 py-3 mb-4">
        <Search size={15} className="shrink-0 text-text-faint"/>
        <input
          value={input} onChange={(e) => setInput(e.target.value)}
          className="flex-1 bg-transparent font-sans text-sm text-text outline-none placeholder:text-text-faint"
          placeholder="Enter a research topic to generate a review…"
        />
        <button type="submit" className="btn btn-primary btn-sm">Generate</button>
      </form>

      {/* Preset topics */}
      <div className="flex flex-wrap gap-1.5 mb-5">
        {TOPICS.map((t) => (
          <button key={t} onClick={() => { setInput(t); load(t) }}
            className={`btn btn-sm rounded-full ${topic === t ? 'btn-teal' : 'btn-secondary'}`}>
            {t}
          </button>
        ))}
      </div>

      {loading && (
        <div className="grid grid-cols-3 gap-5">
          <div className="col-span-2 skeleton rounded-xl h-96"/>
          <div className="skeleton rounded-xl h-96"/>
        </div>
      )}

      {error && !loading && (
        <div className="card p-12 flex flex-col items-center gap-3 text-center">
          <p className="text-sm text-text-muted">{error}</p>
          <button onClick={() => load(topic)} className="btn btn-secondary btn-sm"><RefreshCw size={12}/>Retry</button>
        </div>
      )}

      {!loading && !error && data && (
        <div className="grid grid-cols-3 gap-5 animate-fade-in">
          {/* Main review */}
          <div className="col-span-2 card p-6">
            <div className="flex items-center gap-2 mb-5">
              <FileStack size={14} className="text-text-faint"/>
              <span className="font-mono text-[10px] uppercase tracking-widest text-text-faint font-medium">
                Auto-generated · {data.source_count} sources · {data.topic}
              </span>
            </div>
            <div className="space-y-7">
              {data.sections.map((s, i) => (
                <div key={i}>
                  <h2 className="flex items-baseline gap-2.5 font-sans text-[15px] font-semibold text-text">
                    <span className="font-mono text-[11px] font-medium text-text-faint tabular-nums">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    {s.title}
                  </h2>
                  <p className="mt-2 text-sm leading-[1.75] text-text-muted pl-7">{s.body}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Sources panel */}
          <div className="card p-5">
            <h3 className="font-mono text-[10px] uppercase tracking-widest text-text-faint font-medium mb-4">
              Source Papers ({data.sources.length})
            </h3>
            <ul className="space-y-3 overflow-y-auto max-h-[520px]">
              {data.sources.map((p, i) => (
                <li key={p.id} className="border-b border-line pb-3 last:border-0">
                  <div className="flex gap-2">
                    <span className="font-mono text-[10px] text-text-faint shrink-0 mt-0.5">{i+1}.</span>
                    <div>
                      <div className="font-sans text-sm font-medium leading-snug text-text">{p.title}</div>
                      <div className="mt-0.5 font-mono text-[9.5px] text-text-faint">{p.journal} · {p.year}</div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </AppShell>
  )
}
