import { useState, useEffect } from 'react'
import { AppShell } from '@/components/AppShell'
import { getTimeline } from '@/services/api'
import type { TimelineEvent } from '@/types'
import { RefreshCw, Zap, TrendingUp, BookOpen, Search } from 'lucide-react'
import clsx from 'clsx'

const SIG: Record<string, {
  icon: typeof Zap
  dot: string
  card: string
  badge: string
  label: string
}> = {
  breakthrough: { icon: Zap,        dot: '#147a6e', card: 'border-teal/30 bg-teal-soft/40',   badge: 'badge badge-drug',     label: 'Breakthrough' },
  incremental:  { icon: TrendingUp,  dot: '#ccc9bf', card: 'card',                              badge: 'badge badge-org',      label: 'Incremental'  },
  foundation:   { icon: BookOpen,    dot: '#a8751a', card: 'border-amber/30 bg-amber-soft/40', badge: 'badge badge-gene',    label: 'Foundation'   },
}

const TOPICS = ['cancer immunotherapy', 'BTK inhibitor CLL', 'CRISPR gene therapy', 'mRNA vaccine', 'Alzheimer therapy']

export default function Timeline() {
  const [topic, setTopic] = useState('cancer immunotherapy')
  const [input, setInput] = useState('cancer immunotherapy')
  const [events, setEvents] = useState<TimelineEvent[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function load(t: string) {
    setLoading(true); setError(null)
    try {
      const r = await getTimeline(t)
      setEvents(r.events); setTopic(r.topic)
    } catch (e) { setError(e instanceof Error ? e.message : 'Failed') }
    finally { setLoading(false) }
  }

  useEffect(() => { load(topic) }, [])

  return (
    <AppShell eyebrow="Discover" title="Scientific Timeline">
      {/* Search */}
      <form onSubmit={(e) => { e.preventDefault(); load(input) }}
        className="flex items-center gap-3 card px-4 py-3 mb-3">
        <Search size={15} className="shrink-0 text-text-faint"/>
        <input value={input} onChange={(e) => setInput(e.target.value)}
          className="flex-1 bg-transparent font-sans text-[15px] text-text outline-none placeholder:text-text-faint"
          placeholder="Enter a research topic to generate its scientific timeline…"/>
        <button type="submit" className="btn btn-primary btn-sm">Generate</button>
      </form>

      {/* Presets */}
      <div className="flex flex-wrap gap-1.5 mb-6">
        {TOPICS.map((t) => (
          <button key={t} onClick={() => { setInput(t); load(t) }}
            className={`btn btn-sm rounded-full ${topic === t ? 'btn-teal' : 'btn-secondary'}`}>
            {t}
          </button>
        ))}
      </div>

      {loading && (
        <div className="space-y-4">
          {Array.from({length:5}).map((_,i)=>(
            <div key={i} className="skeleton rounded-xl h-24" style={{ animationDelay: `${i*100}ms` }}/>
          ))}
        </div>
      )}

      {error && !loading && (
        <div className="card p-12 flex flex-col items-center gap-3 text-center">
          <p className="text-sm text-text-muted">{error}</p>
          <button onClick={() => load(topic)} className="btn btn-secondary btn-sm"><RefreshCw size={12}/>Retry</button>
        </div>
      )}

      {!loading && !error && events.length > 0 && (
        <div className="relative animate-fade-in">
          {/* Vertical spine */}
          <div className="absolute left-[116px] top-3 bottom-3 w-px bg-line"/>

          <div className="space-y-5">
            {events.map((ev, i) => {
              const s = SIG[ev.significance] ?? SIG.incremental
              const Icon = s.icon
              return (
                <div key={i} className="flex items-start gap-5 animate-fade-in" style={{ animationDelay: `${i*60}ms` }}>
                  {/* Year label */}
                  <div className="w-[100px] shrink-0 pt-2.5 text-right">
                    <span className="font-mono text-sm font-semibold text-text tabular-nums">{ev.year}</span>
                  </div>

                  {/* Dot on spine */}
                  <div className="relative z-10 mt-2 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 bg-paper-raised shadow-[var(--shadow-card)]"
                    style={{ borderColor: s.dot }}>
                    <Icon size={11} strokeWidth={2.5} style={{ color: s.dot }}/>
                  </div>

                  {/* Event card */}
                  <div className={clsx('flex-1 rounded-xl border p-4', s.card)}>
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <h3 className="font-sans text-[14px] font-semibold leading-snug text-text">{ev.title}</h3>
                      <span className={s.badge}>{s.label}</span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-text-muted">{ev.description}</p>
                    {ev.paper_id && (
                      <div className="mt-2 font-mono text-[9.5px] text-text-faint">Paper ref: {ev.paper_id}</div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {!loading && !error && events.length === 0 && (
        <div className="card p-12 text-center">
          <p className="text-sm text-text-faint">No timeline events generated yet. Try a different topic.</p>
        </div>
      )}
    </AppShell>
  )
}
