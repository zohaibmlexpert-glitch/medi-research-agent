import { useState, useEffect } from 'react'
import { AppShell } from '@/components/AppShell'
import { ConfidenceGauge } from '@/components/ConfidenceGauge'
import { getHypotheses } from '@/services/api'
import type { Hypothesis } from '@/types'
import { Sparkles, RefreshCw, FlaskConical } from 'lucide-react'

export default function Hypotheses() {
  const [data, setData] = useState<Hypothesis[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function load() {
    setLoading(true); setError(null)
    try { setData(await getHypotheses()) }
    catch (e) { setError(e instanceof Error ? e.message : 'Failed') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  return (
    <AppShell eyebrow="Ideate" title="AI Hypothesis Generator">
      {loading && (
        <div className="grid grid-cols-2 gap-4">
          {Array.from({length:4}).map((_,i)=><div key={i} className="skeleton rounded-xl h-48"/>)}
        </div>
      )}

      {error && !loading && (
        <div className="card p-12 flex flex-col items-center gap-3 text-center">
          <p className="text-sm text-text-muted">{error}</p>
          <button onClick={load} className="btn btn-secondary btn-sm"><RefreshCw size={12}/>Retry</button>
        </div>
      )}

      {!loading && !error && (
        <div className="grid grid-cols-2 gap-4">
          {data.map((h, i) => (
            <div key={h.id} className="card p-5 animate-fade-in" style={{ animationDelay: `${i*60}ms` }}>
              <div className="flex items-center gap-1.5 mb-3">
                <Sparkles size={13} className="text-teal"/>
                <span className="font-mono text-[9.5px] uppercase tracking-widest text-teal font-medium">Generated Hypothesis</span>
              </div>
              <h2 className="font-sans text-[15px] font-semibold leading-snug text-text">{h.question}</h2>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">{h.rationale}</p>

              <div className="mt-4 pt-3 border-t border-line flex items-center justify-between">
                <ConfidenceGauge value={h.noveltyScore} label="Novelty"/>
                <div className="flex items-center gap-1.5">
                  {h.relatedDrug && (
                    <span className="badge badge-drug"><FlaskConical size={9}/> {h.relatedDrug}</span>
                  )}
                  {h.relatedDisease && (
                    <span className="badge badge-disease">{h.relatedDisease}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  )
}
