import { useState, useEffect } from 'react'
import { AppShell } from '@/components/AppShell'
import { getAnalyticsSummary, getNoveltyScores, getDuplicates } from '@/services/api'
import type { AnalyticsSummary, NoveltyScore, DuplicateGroup } from '@/types'
import { RefreshCw, ChartColumn, Layers, Copy, TrendingUp } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts'

function KpiBox({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="card p-5">
      <div className="font-mono text-[10px] uppercase tracking-widest text-text-faint font-medium">{label}</div>
      <div className="mt-2 font-sans text-3xl font-medium text-text leading-none">{value}</div>
    </div>
  )
}

export default function Analytics() {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null)
  const [novelty, setNovelty] = useState<NoveltyScore[]>([])
  const [dupes, setDupes] = useState<DuplicateGroup[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function load() {
    setLoading(true); setError(null)
    try {
      const [s, n, d] = await Promise.all([getAnalyticsSummary(), getNoveltyScores(), getDuplicates()])
      setSummary(s); setNovelty(n); setDupes(d)
    } catch (e) { setError(e instanceof Error ? e.message : 'Failed') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  if (loading) return (
    <AppShell eyebrow="Analyse" title="Research Analytics">
      <div className="grid grid-cols-4 gap-4 mb-4">{Array.from({length:4}).map((_,i)=><div key={i} className="skeleton rounded-xl h-28"/>)}</div>
      <div className="grid grid-cols-2 gap-4 mb-4">{Array.from({length:4}).map((_,i)=><div key={i} className="skeleton rounded-xl h-64"/>)}</div>
    </AppShell>
  )

  if (error || !summary) return (
    <AppShell eyebrow="Analyse" title="Research Analytics">
      <div className="card p-12 flex flex-col items-center gap-3 text-center">
        <p className="text-sm text-text-muted">{error ?? 'No data'}</p>
        <button onClick={load} className="btn btn-secondary btn-sm"><RefreshCw size={12}/>Retry</button>
      </div>
    </AppShell>
  )

  return (
    <AppShell eyebrow="Analyse" title="Research Analytics">
      {/* KPIs */}
      <div className="grid grid-cols-4 gap-4">
        <KpiBox label="Total Papers"     value={summary.total_papers}     />
        <KpiBox label="Unique Entities"  value={summary.total_entities}   />
        <KpiBox label="Innovation Score" value={summary.innovation_score} />
        <KpiBox label="Duplicate Groups" value={dupes.length}             />
      </div>

      {/* Charts */}
      <div className="mt-4 grid grid-cols-2 gap-4">
        {/* Top Journals */}
        <div className="card p-5">
          <h2 className="flex items-center gap-2 font-sans text-[15px] font-semibold text-text mb-4">
            <ChartColumn size={15} className="text-text-faint"/> Top Journals
          </h2>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.top_journals} layout="vertical" margin={{ left: 8, right: 20 }}>
                <XAxis type="number" hide/>
                <YAxis dataKey="journal" type="category" width={140} tick={{ fontSize: 10, fill: '#52606e', fontFamily: 'Inter' }} axisLine={false} tickLine={false}/>
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #e4e2db', boxShadow: '0 4px 12px rgb(0 0 0/0.08)' }} cursor={{ fill: '#f5f5f2' }}/>
                <Bar dataKey="count" fill="#147a6e" radius={[0, 4, 4, 0]} barSize={11}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Papers by Year */}
        <div className="card p-5">
          <h2 className="flex items-center gap-2 font-sans text-[15px] font-semibold text-text mb-4">
            <TrendingUp size={15} className="text-text-faint"/> Papers by Year
          </h2>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.yearly_distribution} margin={{ left: -20, right: 8, top: 4 }}>
                <CartesianGrid stroke="#e4e2db" vertical={false} strokeDasharray="3 3"/>
                <XAxis dataKey="year" tick={{ fontSize: 10, fill: '#8a929f', fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false}/>
                <YAxis tick={{ fontSize: 10, fill: '#8a929f', fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false}/>
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #e4e2db', boxShadow: '0 4px 12px rgb(0 0 0/0.08)' }}/>
                <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={22}>
                  {summary.yearly_distribution.map((_, i) => (
                    <Cell key={i} fill={i === summary.yearly_distribution.length - 1 ? '#147a6e' : '#a8751a'}/>
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Novelty Scores */}
        <div className="card p-5">
          <h2 className="flex items-center gap-2 font-sans text-[15px] font-semibold text-text mb-4">
            <Layers size={15} className="text-text-faint"/> Research Novelty Scores
          </h2>
          <div className="space-y-3 max-h-60 overflow-y-auto">
            {novelty.slice(0, 10).map((n) => (
              <div key={n.paper_id} className="border-b border-line pb-3 last:border-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-sans text-sm font-medium leading-snug text-text line-clamp-2">{n.title}</p>
                  <span className="shrink-0 rounded-lg border border-teal/30 bg-teal-soft px-2 py-0.5 font-mono text-xs font-semibold text-teal">{n.score}</span>
                </div>
                <p className="mt-1 font-mono text-[9.5px] text-text-faint leading-relaxed">{n.rationale}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Top Entities */}
        <div className="card p-5">
          <h2 className="font-sans text-[15px] font-semibold text-text mb-4">Top Research Entities</h2>
          <div className="space-y-2.5 max-h-60 overflow-y-auto">
            {summary.top_entities.map((e, i) => (
              <div key={e.entity} className="flex items-center gap-3">
                <span className="font-mono text-[10px] text-text-faint w-5 shrink-0 text-right">{i+1}</span>
                <span className="flex-1 text-sm text-text font-medium truncate">{e.entity}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="h-1.5 rounded-full bg-line" style={{ width: '60px' }}>
                    <div className="h-full rounded-full bg-teal transition-all" style={{ width: `${Math.min(100, (e.count / (summary.top_entities[0]?.count || 1)) * 100)}%` }}/>
                  </div>
                  <span className="font-mono text-[10px] text-text-faint w-5 text-right">{e.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Duplicates */}
      {dupes.length > 0 && (
        <div className="mt-4 card p-5">
          <h2 className="flex items-center gap-2 font-sans text-[15px] font-semibold text-text mb-4">
            <Copy size={15} className="text-text-faint"/> Detected Duplicate Papers
          </h2>
          <div className="space-y-3">
            {dupes.map((d) => (
              <div key={d.canonical_id} className="rounded-xl border border-amber/30 bg-amber-soft/50 p-4">
                <div className="font-sans text-sm font-semibold text-text">{d.canonical_title}</div>
                <div className="mt-1 font-mono text-[9.5px] text-text-faint">
                  Canonical: <span className="text-amber">{d.canonical_id}</span> · {d.duplicates.length} duplicate{d.duplicates.length !== 1 ? 's' : ''} · IDs: {d.duplicates.join(', ')}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </AppShell>
  )
}
