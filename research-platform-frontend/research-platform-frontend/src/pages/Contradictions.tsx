import { useState, useEffect } from 'react'
import { AppShell } from '@/components/AppShell'
import { getContradictions } from '@/services/api'
import type { ContradictionPair } from '@/types'
import { GitCompareArrows, RefreshCw, TriangleAlert } from 'lucide-react'
import clsx from 'clsx'

const SEVERITY_MAP: Record<string, string> = {
  high:   'severity-high',
  medium: 'severity-medium',
  low:    'severity-low',
}

export default function Contradictions() {
  const [data, setData] = useState<ContradictionPair[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function load() {
    setLoading(true); setError(null)
    try { setData(await getContradictions()) }
    catch (e) { setError(e instanceof Error ? e.message : 'Failed') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  return (
    <AppShell eyebrow="Verify" title="Contradiction Detection">
      {loading && (
        <div className="space-y-4">
          {Array.from({length:3}).map((_,i)=><div key={i} className="skeleton rounded-xl h-44"/>)}
        </div>
      )}

      {error && !loading && (
        <div className="card p-12 flex flex-col items-center gap-3 text-center">
          <TriangleAlert size={24} className="text-rust"/>
          <p className="text-sm text-text-muted">{error}</p>
          <button onClick={load} className="btn btn-secondary btn-sm"><RefreshCw size={12}/>Retry</button>
        </div>
      )}

      {!loading && !error && (
        <div className="space-y-4">
          {data.map((c, i) => (
            <div key={c.id} className="card p-5 animate-fade-in" style={{ animationDelay: `${i*50}ms` }}>
              <div className="flex items-start justify-between gap-4">
                <h2 className="flex items-center gap-2 font-sans text-[15px] font-semibold text-text">
                  <GitCompareArrows size={15} className="shrink-0 text-text-faint"/>
                  {c.topic}
                </h2>
                <span className={clsx('badge shrink-0', SEVERITY_MAP[c.severity])}>
                  {c.severity} severity
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                {[
                  { label: 'Claim A', side: c.claimA },
                  { label: 'Claim B', side: c.claimB },
                ].map(({ label, side }) => (
                  <div key={label} className="rounded-xl border border-line bg-paper p-4">
                    <div className="font-mono text-[9.5px] uppercase tracking-widest text-text-faint font-medium mb-2">{label}</div>
                    <p className="text-sm leading-relaxed text-text">{side.text}</p>
                    <div className="mt-2.5 font-mono text-[10px] text-text-faint">{side.source} · {side.year}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  )
}
