/**
 * Researcher Dashboard
 * Focus: discover papers, read reviews, track contradictions, generate hypotheses
 */
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppShell } from '@/components/AppShell'
import { MetricCard } from '@/components/MetricCard'
import { EntityTag } from '@/components/EntityTag'
import { ConfidenceGauge } from '@/components/ConfidenceGauge'
import { getDashboard, search, getContradictions, getHypotheses } from '@/services/api'
import type { DashboardMetrics, ContradictionPair, Hypothesis } from '@/types'
import { useAuth } from '@/context/AuthContext'
import {
  FileText, Users, GitCompareArrows, Sparkles,
  Lightbulb, RefreshCw, Search, BookOpen, ArrowRight,
  TrendingUp, Clock,
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts'

function Sk({ h = 'h-28', cols = '' }: { h?: string; cols?: string }) {
  return <div className={`skeleton rounded-xl ${h} ${cols}`} />
}

export default function ResearcherDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null)
  const [contradictions, setContradictions] = useState<ContradictionPair[]>([])
  const [hypotheses, setHypotheses] = useState<Hypothesis[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [quickQ, setQuickQ] = useState('')

  async function load() {
    setLoading(true); setError(null)
    try {
      const [m, c, h] = await Promise.all([getDashboard(), getContradictions(), getHypotheses()])
      setMetrics(m); setContradictions(c.slice(0, 3)); setHypotheses(h.slice(0, 3))
    } catch (e) { setError(e instanceof Error ? e.message : 'Failed to load') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  function fmt(n: number) {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
    if (n >= 1_000) return n.toLocaleString()
    return String(n)
  }

  const SEVERITY_BG: Record<string, string> = {
    high: '#fef2f2', medium: '#fef3c7', low: '#f3f4f6',
  }
  const SEVERITY_COLOR: Record<string, string> = {
    high: '#b91c1c', medium: '#92600a', low: '#4b5563',
  }

  if (loading) return (
    <AppShell eyebrow={`Welcome back, ${user?.name?.split(' ')[0]}`} title="Researcher Dashboard">
      <div className="grid grid-cols-4 gap-4 mb-4">{Array.from({length:4}).map((_,i)=><Sk key={i}/>)}</div>
      <div className="grid grid-cols-3 gap-4 mb-4"><Sk h="h-64" cols="col-span-2"/><Sk h="h-64"/></div>
      <div className="grid grid-cols-2 gap-4"><Sk h="h-72"/><Sk h="h-72"/></div>
    </AppShell>
  )

  if (error) return (
    <AppShell eyebrow="Researcher" title="Dashboard">
      <div className="card p-12 flex flex-col items-center gap-3 text-center">
        <p className="text-sm text-text-muted">{error}</p>
        <button onClick={load} className="btn btn-secondary btn-sm"><RefreshCw size={12}/>Retry</button>
      </div>
    </AppShell>
  )

  if (!metrics) return null

  return (
    <AppShell eyebrow={`Welcome back, ${user?.name?.split(' ')[0] ?? 'Researcher'}`} title="Researcher Dashboard">

      {/* Quick search bar */}
      <div className="card p-4 mb-4 flex items-center gap-3">
        <Search size={16} className="text-text-faint shrink-0"/>
        <form className="flex-1 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (quickQ.trim()) navigate(`/search?q=${encodeURIComponent(quickQ)}`) }}>
          <input
            value={quickQ}
            onChange={(e) => setQuickQ(e.target.value)}
            placeholder="Search 36+ research papers instantly…"
            className="flex-1 bg-transparent text-sm text-text outline-none placeholder:text-text-faint"
          />
          <button type="submit" className="btn btn-teal btn-sm">Search</button>
        </form>
        <div className="flex gap-1.5 border-l border-line pl-3">
          {['BTK inhibitor', 'CRISPR therapy', 'Cancer immunotherapy'].map((q) => (
            <button key={q} onClick={() => navigate(`/search?q=${encodeURIComponent(q)}`)}
              className="btn btn-secondary btn-sm rounded-full text-[10.5px]">{q}</button>
          ))}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-4 gap-4">
        <MetricCard label="Papers Indexed"     value={fmt(metrics.papers_indexed)}       delta="from PubMed"    icon={FileText}        />
        <MetricCard label="Connected Scientists" value={fmt(metrics.connected_scientists)} delta="in network"     icon={Users}           />
        <MetricCard label="Contradictions"     value={String(metrics.open_contradictions)} delta="need review"   icon={GitCompareArrows}/>
        <MetricCard label="Hypotheses Ready"   value={String(hypotheses.length)}          delta="AI-generated"  icon={Sparkles}        />
      </div>

      {/* Innovation + Emerging topics */}
      <div className="mt-4 grid grid-cols-4 gap-4">
        <div className="card p-4" style={{ borderColor: 'rgba(13,115,119,0.3)', background: 'linear-gradient(135deg,#e0f2f220,#fff)' }}>
          <div className="flex items-center gap-1.5 mb-2">
            <Lightbulb size={13} style={{ color: '#0d7377' }}/>
            <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.575rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#0d7377', fontWeight: 600 }}>
              Innovation
            </span>
          </div>
          <div style={{ fontFamily: 'Inter', fontSize: '2.25rem', fontWeight: 800, color: '#0d7377', lineHeight: 1 }}>
            {metrics.innovation_score}
          </div>
          <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.6rem', color: '#0d7377', opacity: 0.6, marginTop: '4px' }}>
            field score / 100
          </div>
        </div>
        <div className="col-span-3 card p-4">
          <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.575rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#9ca3af', marginBottom: '10px', fontWeight: 600 }}>
            Emerging Topics in Your Field
          </div>
          <div className="flex flex-wrap gap-2">
            {metrics.emerging_topics.length > 0
              ? metrics.emerging_topics.map((t) => (
                  <button key={t}
                    onClick={() => navigate(`/search?q=${encodeURIComponent(t)}`)}
                    className="badge badge-drug cursor-pointer hover:opacity-80 transition-opacity">
                    {t}
                  </button>
                ))
              : <span style={{ fontSize: '0.875rem', color: '#9ca3af' }}>Analysing your field…</span>
            }
          </div>
        </div>
      </div>

      {/* Charts + Action cards */}
      <div className="mt-4 grid grid-cols-3 gap-4">
        {/* Publication trend */}
        <div className="col-span-2 card p-5">
          <div className="flex items-baseline justify-between mb-4">
            <h2 style={{ fontFamily: 'Inter', fontSize: '1rem', fontWeight: 700, color: '#111827' }}>Publication Velocity</h2>
            <button onClick={() => navigate('/analytics')} className="btn btn-ghost btn-sm text-teal">
              Full Analytics <ArrowRight size={12}/>
            </button>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics.trend} margin={{ left: -20, right: 8, top: 4 }}>
                <defs>
                  <linearGradient id="rGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0d7377" stopOpacity={0.18}/>
                    <stop offset="100%" stopColor="#0d7377" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#e2e4e9" vertical={false} strokeDasharray="3 3"/>
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#9ca3af', fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false}/>
                <YAxis tick={{ fontSize: 10, fill: '#9ca3af', fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false}/>
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #e2e4e9', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', fontFamily: 'IBM Plex Mono' }}/>
                <Area type="monotone" dataKey="papers" stroke="#0d7377" strokeWidth={2.5} fill="url(#rGrad)" name="Papers"/>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick actions */}
        <div className="card p-5 flex flex-col gap-3">
          <h2 style={{ fontFamily: 'Inter', fontSize: '1rem', fontWeight: 700, color: '#111827', marginBottom: '4px' }}>Quick Actions</h2>
          {[
            { label: 'Generate Literature Review', icon: BookOpen, path: '/literature-review', color: '#0d7377' },
            { label: 'Find Contradictions',        icon: GitCompareArrows, path: '/contradictions', color: '#b91c1c' },
            { label: 'Generate Hypotheses',        icon: Sparkles, path: '/hypotheses', color: '#92600a' },
            { label: 'View Knowledge Graph',       icon: TrendingUp, path: '/knowledge-graph', color: '#6d28d9' },
            { label: 'Research Timeline',          icon: Clock, path: '/timeline', color: '#0369a1' },
          ].map(({ label, icon: Icon, path, color }) => (
            <button key={path} onClick={() => navigate(path)}
              className="flex items-center gap-3 rounded-xl border border-line px-3.5 py-2.5 text-left transition-all hover:border-line-strong hover:shadow-card-hover group">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg shrink-0"
                style={{ background: `${color}12`, border: `1.5px solid ${color}25` }}>
                <Icon size={14} style={{ color }}/>
              </div>
              <span style={{ fontFamily: 'Inter', fontSize: '0.8125rem', fontWeight: 500, color: '#111827' }}>
                {label}
              </span>
              <ArrowRight size={12} className="ml-auto text-text-faint group-hover:text-teal transition-colors"/>
            </button>
          ))}
        </div>
      </div>

      {/* Contradictions + Hypotheses */}
      <div className="mt-4 grid grid-cols-2 gap-4">
        {/* Top contradictions */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 style={{ fontFamily: 'Inter', fontSize: '1rem', fontWeight: 700, color: '#111827' }}>
              Active Contradictions
            </h2>
            <button onClick={() => navigate('/contradictions')} className="btn btn-ghost btn-sm text-rust">
              View all <ArrowRight size={12}/>
            </button>
          </div>
          <div className="space-y-3">
            {contradictions.map((c) => (
              <div key={c.id} className="rounded-xl border border-line p-3.5 hover:border-line-strong transition-all cursor-pointer"
                onClick={() => navigate('/contradictions')}
                style={{ borderLeft: `3px solid ${SEVERITY_COLOR[c.severity]}` }}>
                <div className="flex items-start justify-between gap-2">
                  <div style={{ fontFamily: 'Inter', fontSize: '0.8125rem', fontWeight: 600, color: '#111827', lineHeight: 1.3 }}>
                    {c.topic}
                  </div>
                  <span className="badge shrink-0" style={{
                    background: SEVERITY_BG[c.severity],
                    color: SEVERITY_COLOR[c.severity],
                    borderColor: `${SEVERITY_COLOR[c.severity]}40`,
                  }}>
                    {c.severity}
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <div className="rounded-lg bg-paper p-2">
                    <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.575rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#9ca3af', marginBottom: '3px' }}>Claim A</div>
                    <p style={{ fontFamily: 'Inter', fontSize: '0.75rem', color: '#4b5563', lineHeight: 1.4 }}>{c.claimA.text.slice(0, 80)}…</p>
                  </div>
                  <div className="rounded-lg bg-paper p-2">
                    <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.575rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#9ca3af', marginBottom: '3px' }}>Claim B</div>
                    <p style={{ fontFamily: 'Inter', fontSize: '0.75rem', color: '#4b5563', lineHeight: 1.4 }}>{c.claimB.text.slice(0, 80)}…</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top hypotheses */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 style={{ fontFamily: 'Inter', fontSize: '1rem', fontWeight: 700, color: '#111827' }}>
              Generated Hypotheses
            </h2>
            <button onClick={() => navigate('/hypotheses')} className="btn btn-ghost btn-sm text-teal">
              View all <ArrowRight size={12}/>
            </button>
          </div>
          <div className="space-y-3">
            {hypotheses.map((h) => (
              <div key={h.id} className="rounded-xl border border-line p-3.5 hover:border-teal/40 transition-all cursor-pointer group"
                onClick={() => navigate('/hypotheses')}>
                <div className="flex items-start gap-2">
                  <Sparkles size={13} style={{ color: '#0d7377', marginTop: '2px', flexShrink: 0 }}/>
                  <p style={{ fontFamily: 'Inter', fontSize: '0.8125rem', fontWeight: 600, color: '#111827', lineHeight: 1.4 }}>
                    {h.question}
                  </p>
                </div>
                <p style={{ fontFamily: 'Inter', fontSize: '0.75rem', color: '#6b7280', lineHeight: 1.5, marginTop: '6px', paddingLeft: '21px' }}>
                  {h.rationale.slice(0, 100)}…
                </p>
                <div className="mt-3 pl-5">
                  <ConfidenceGauge value={h.noveltyScore} label="Novelty"/>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent papers */}
      <div className="mt-4 card p-5">
        <div className="flex items-baseline justify-between mb-4">
          <h2 style={{ fontFamily: 'Inter', fontSize: '1rem', fontWeight: 700, color: '#111827' }}>
            Latest Indexed Papers
          </h2>
          <button onClick={() => navigate('/search')} className="btn btn-ghost btn-sm text-teal">
            Search all <ArrowRight size={12}/>
          </button>
        </div>
        <div className="divide-y divide-line">
          {metrics.recent_papers.slice(0, 6).map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-4 py-3 group cursor-pointer hover:bg-paper/50 rounded-lg px-2 -mx-2 transition-colors"
              onClick={() => navigate(`/search?q=${encodeURIComponent(p.title)}`)}>
              <div className="min-w-0 flex-1">
                <div className="truncate" style={{ fontFamily: 'Inter', fontSize: '0.875rem', fontWeight: 500, color: '#111827' }}>
                  {p.title}
                </div>
                <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.625rem', color: '#9ca3af', marginTop: '2px' }}>
                  {p.authors[0]}{p.authors.length > 1 ? ' et al.' : ''} · {p.journal} · {p.year}
                </div>
              </div>
              <div className="flex shrink-0 gap-1.5">
                {p.entities.slice(0, 2).map((e) => <EntityTag key={e.label} label={e.label} kind={e.kind}/>)}
              </div>
              <ArrowRight size={13} className="text-text-faint group-hover:text-teal transition-colors shrink-0"/>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  )
}
