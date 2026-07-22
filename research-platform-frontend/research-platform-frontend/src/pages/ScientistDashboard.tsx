/**
 * Scientist Dashboard
 * Focus: upload research, run experiments, manage knowledge, use AI agent
 */
import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppShell } from '@/components/AppShell'
import { MetricCard } from '@/components/MetricCard'
import { EntityTag } from '@/components/EntityTag'
import { ConfidenceGauge } from '@/components/ConfidenceGauge'
import { getDashboard, uploadDocument, getAnalyticsSummary, runResearchAgent } from '@/services/api'
import type { DashboardMetrics, AnalyticsSummary, IngestJob } from '@/types'
import { useAuth } from '@/context/AuthContext'
import {
  Upload, FlaskConical, Network, Activity, Bot,
  RefreshCw, ArrowRight, CircleCheck, CircleAlert,
  TestTube, ChartColumn, Clock, FileText, Layers,
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from 'recharts'

function Sk({ h = 'h-28', cols = '' }: { h?: string; cols?: string }) {
  return <div className={`skeleton rounded-xl ${h} ${cols}`} />
}

export default function ScientistDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const fileRef = useRef<HTMLInputElement>(null)

  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null)
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Upload state
  const [uploadJob, setUploadJob] = useState<IngestJob | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  // Agent state
  const [agentTopic, setAgentTopic] = useState('')
  const [agentRunning, setAgentRunning] = useState(false)
  const [agentDone, setAgentDone] = useState(false)

  async function load() {
    setLoading(true); setError(null)
    try {
      const [m, a] = await Promise.all([getDashboard(), getAnalyticsSummary()])
      setMetrics(m); setAnalytics(a)
    } catch (e) { setError(e instanceof Error ? e.message : 'Failed to load') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true); setUploadError(null); setUploadJob(null)
    try {
      const job = await uploadDocument(file)
      setUploadJob(job)
      setTimeout(() => load(), 1500) // refresh metrics
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  async function runQuickAgent() {
    if (!agentTopic.trim() || agentRunning) return
    setAgentRunning(true); setAgentDone(false)
    try {
      await runResearchAgent(agentTopic, true, 6)
      setAgentDone(true)
      setTimeout(() => load(), 1000)
    } catch { setAgentDone(false) }
    finally { setAgentRunning(false) }
  }

  function fmt(n: number) {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
    if (n >= 1_000) return n.toLocaleString()
    return String(n)
  }

  if (loading) return (
    <AppShell eyebrow={`Lab — ${user?.name?.split(' ')[0]}`} title="Scientist Dashboard">
      <div className="grid grid-cols-4 gap-4 mb-4">{Array.from({length:4}).map((_,i)=><Sk key={i}/>)}</div>
      <div className="grid grid-cols-3 gap-4 mb-4"><Sk h="h-64" cols="col-span-2"/><Sk h="h-64"/></div>
      <div className="grid grid-cols-2 gap-4"><Sk h="h-60"/><Sk h="h-60"/></div>
    </AppShell>
  )

  if (error) return (
    <AppShell eyebrow="Scientist" title="Lab Dashboard">
      <div className="card p-12 flex flex-col items-center gap-3 text-center">
        <p className="text-sm text-text-muted">{error}</p>
        <button onClick={load} className="btn btn-secondary btn-sm"><RefreshCw size={12}/>Retry</button>
      </div>
    </AppShell>
  )

  if (!metrics) return null

  const topEntities = analytics?.top_entities.slice(0, 8) ?? []
  const yearDist = analytics?.yearly_distribution.slice(-6) ?? []

  return (
    <AppShell eyebrow={`${user?.organization ?? 'Lab'} · ${user?.name?.split(' ')[0]}`} title="Scientist Dashboard">

      {/* Upload + Agent row */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        {/* Upload research paper */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl"
              style={{ background: 'rgba(168,117,26,0.12)', border: '1.5px solid rgba(168,117,26,0.25)' }}>
              <Upload size={15} style={{ color: '#a8751a' }}/>
            </div>
            <div>
              <div style={{ fontFamily: 'Inter', fontSize: '0.9375rem', fontWeight: 700, color: '#111827' }}>Upload Research Paper</div>
              <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.6rem', color: '#9ca3af' }}>PDF or TXT — auto-indexed + entity extracted</div>
            </div>
          </div>

          <div
            className="border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all hover:border-teal hover:bg-teal-soft/20"
            style={{ borderColor: '#e2e4e9' }}
            onClick={() => fileRef.current?.click()}
          >
            <Upload size={22} className="mx-auto mb-2 text-text-faint"/>
            <p style={{ fontFamily: 'Inter', fontSize: '0.875rem', fontWeight: 500, color: '#4b5563' }}>
              {uploading ? 'Uploading…' : 'Click to upload or drag & drop'}
            </p>
            <p style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.625rem', color: '#9ca3af', marginTop: '4px' }}>
              PDF, TXT, DOCX supported
            </p>
          </div>
          <input ref={fileRef} type="file" accept=".pdf,.txt,.docx" className="hidden" onChange={handleUpload}/>

          {uploading && (
            <div className="mt-3 flex items-center gap-2">
              <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-teal/30 border-t-teal"/>
              <span style={{ fontFamily: 'Inter', fontSize: '0.8125rem', color: '#4b5563' }}>Processing paper…</span>
            </div>
          )}

          {uploadJob && (
            <div className="mt-3 rounded-xl border border-teal/30 bg-teal-soft/30 p-3 animate-fade-in">
              <div className="flex items-start gap-2">
                <CircleCheck size={15} style={{ color: '#0d7377', flexShrink: 0, marginTop: '1px' }}/>
                <div>
                  <p style={{ fontFamily: 'Inter', fontSize: '0.8125rem', fontWeight: 600, color: '#111827' }}>{uploadJob.filename}</p>
                  <p style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.6rem', color: '#0d7377', marginTop: '2px' }}>
                    {uploadJob.extracted_entities.length} entities extracted · Status: {uploadJob.status}
                  </p>
                  {uploadJob.extracted_entities.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {uploadJob.extracted_entities.slice(0, 4).map((e) => (
                        <EntityTag key={e.label} label={e.label} kind={e.kind}/>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {uploadError && (
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-rust/30 bg-rust-soft/50 p-3">
              <CircleAlert size={14} style={{ color: '#b91c1c', flexShrink: 0 }}/>
              <p style={{ fontFamily: 'Inter', fontSize: '0.8125rem', color: '#b91c1c' }}>{uploadError}</p>
            </div>
          )}
        </div>

        {/* Quick Research Agent */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl"
              style={{ background: 'rgba(13,115,119,0.12)', border: '1.5px solid rgba(13,115,119,0.25)' }}>
              <Bot size={15} style={{ color: '#0d7377' }}/>
            </div>
            <div>
              <div style={{ fontFamily: 'Inter', fontSize: '0.9375rem', fontWeight: 700, color: '#111827' }}>Quick Research Scan</div>
              <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.6rem', color: '#9ca3af' }}>Fetch + analyse + hypothesise in one step</div>
            </div>
          </div>

          <input
            value={agentTopic}
            onChange={(e) => setAgentTopic(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') runQuickAgent() }}
            placeholder="Enter a research topic (e.g. BTK inhibitor CLL)…"
            className="input mb-3"
            disabled={agentRunning}
          />

          <div className="flex flex-wrap gap-1.5 mb-3">
            {['BTK inhibitor CLL', 'CRISPR therapy', 'Cancer immunotherapy'].map((t) => (
              <button key={t} onClick={() => setAgentTopic(t)}
                className="btn btn-secondary btn-sm rounded-full text-[10.5px]">{t}</button>
            ))}
          </div>

          <button onClick={runQuickAgent}
            disabled={agentRunning || !agentTopic.trim()}
            className="btn btn-primary w-full">
            {agentRunning ? (
              <span className="flex items-center gap-2 justify-center">
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white"/>
                Running research scan…
              </span>
            ) : (
              <span className="flex items-center gap-2 justify-center">
                <Bot size={14}/> Run Research Scan
              </span>
            )}
          </button>

          {agentDone && (
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-teal/30 bg-teal-soft/30 p-3 animate-fade-in">
              <CircleCheck size={15} style={{ color: '#0d7377' }}/>
              <div>
                <p style={{ fontFamily: 'Inter', fontSize: '0.8125rem', fontWeight: 600, color: '#0d7377' }}>
                  Research scan complete!
                </p>
                <button onClick={() => navigate('/agent')} className="btn btn-ghost btn-sm text-teal p-0 h-auto mt-1">
                  View full report <ArrowRight size={11}/>
                </button>
              </div>
            </div>
          )}

          <div className="mt-4 pt-4 border-t border-line">
            <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.575rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#9ca3af', marginBottom: '8px' }}>
              Advanced Tools
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Full Agent',    icon: Bot,       path: '/agent',         color: '#0d7377' },
                { label: 'Knowledge Graph', icon: Network, path: '/knowledge-graph', color: '#6d28d9' },
                { label: 'Contradiction Lab', icon: TestTube, path: '/contradictions', color: '#b91c1c' },
                { label: 'Lab Analytics', icon: ChartColumn, path: '/analytics',   color: '#92600a' },
              ].map(({ label, icon: Icon, path, color }) => (
                <button key={path} onClick={() => navigate(path)}
                  className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-left hover:border-line-strong transition-all">
                  <Icon size={13} style={{ color, flexShrink: 0 }}/>
                  <span style={{ fontFamily: 'Inter', fontSize: '0.75rem', fontWeight: 500, color: '#111827' }}>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-4 gap-4">
        <MetricCard label="Papers in Lab"       value={fmt(metrics.papers_indexed)}    delta="indexed"          icon={FileText}   />
        <MetricCard label="Unique Entities"     value={String(analytics?.total_entities ?? 0)} delta="extracted" icon={Layers}    />
        <MetricCard label="Knowledge Nodes"     value={String(metrics.connected_scientists)} delta="in graph" icon={Network}       />
        <MetricCard label="Innovation Score"    value={String(metrics.innovation_score)} delta="field score"    icon={Activity} accent />
      </div>

      {/* Charts */}
      <div className="mt-4 grid grid-cols-2 gap-4">
        {/* Papers by year */}
        <div className="card p-5">
          <div className="flex items-baseline justify-between mb-4">
            <h2 style={{ fontFamily: 'Inter', fontSize: '1rem', fontWeight: 700, color: '#111827' }}>
              Publications by Year
            </h2>
            <button onClick={() => navigate('/analytics')} className="btn btn-ghost btn-sm text-teal">
              Full analytics <ArrowRight size={12}/>
            </button>
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={yearDist} margin={{ left: -20, right: 8, top: 4 }}>
                <CartesianGrid stroke="#e2e4e9" vertical={false} strokeDasharray="3 3"/>
                <XAxis dataKey="year" tick={{ fontSize: 10, fill: '#9ca3af', fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false}/>
                <YAxis tick={{ fontSize: 10, fill: '#9ca3af', fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false}/>
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #e2e4e9', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}/>
                <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={22}>
                  {yearDist.map((_, i) => (
                    <Cell key={i} fill={i === yearDist.length - 1 ? '#0d7377' : '#a8751a'}/>
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top entities */}
        <div className="card p-5">
          <div className="flex items-baseline justify-between mb-4">
            <h2 style={{ fontFamily: 'Inter', fontSize: '1rem', fontWeight: 700, color: '#111827' }}>
              Top Research Entities
            </h2>
            <button onClick={() => navigate('/knowledge-graph')} className="btn btn-ghost btn-sm text-teal">
              View graph <ArrowRight size={12}/>
            </button>
          </div>
          <div className="space-y-2.5">
            {topEntities.slice(0, 7).map((e, i) => (
              <div key={e.entity} className="flex items-center gap-3">
                <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.625rem', color: '#9ca3af', width: '1.25rem', textAlign: 'right', flexShrink: 0 }}>{i+1}</span>
                <span style={{ fontFamily: 'Inter', fontSize: '0.8125rem', fontWeight: 500, color: '#111827', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {e.entity}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <div style={{ width: '60px', height: '6px', borderRadius: '3px', background: '#e2e4e9', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      borderRadius: '3px',
                      background: '#0d7377',
                      width: `${Math.min(100, (e.count / (topEntities[0]?.count || 1)) * 100)}%`,
                      transition: 'width 0.5s ease',
                    }}/>
                  </div>
                  <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.625rem', color: '#9ca3af', width: '1.5rem', textAlign: 'right' }}>{e.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent papers + Timeline shortcut */}
      <div className="mt-4 grid grid-cols-3 gap-4">
        <div className="col-span-2 card p-5">
          <div className="flex items-baseline justify-between mb-4">
            <h2 style={{ fontFamily: 'Inter', fontSize: '1rem', fontWeight: 700, color: '#111827' }}>
              Recently Indexed Papers
            </h2>
            <button onClick={() => navigate('/search')} className="btn btn-ghost btn-sm text-teal">
              Search all <ArrowRight size={12}/>
            </button>
          </div>
          <div className="divide-y divide-line">
            {metrics.recent_papers.slice(0, 5).map((p) => (
              <div key={p.id}
                className="flex items-center justify-between gap-3 py-2.5 cursor-pointer hover:bg-paper/50 rounded-lg px-2 -mx-2 transition-colors group"
                onClick={() => navigate(`/search?q=${encodeURIComponent(p.title)}`)}>
                <div className="min-w-0 flex-1">
                  <div className="truncate" style={{ fontFamily: 'Inter', fontSize: '0.8125rem', fontWeight: 500, color: '#111827' }}>{p.title}</div>
                  <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.6rem', color: '#9ca3af', marginTop: '1px' }}>
                    {p.journal} · {p.year}
                  </div>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  {p.entities.slice(0, 2).map((e) => <EntityTag key={e.label} label={e.label} kind={e.kind}/>)}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5 flex flex-col">
          <h2 style={{ fontFamily: 'Inter', fontSize: '1rem', fontWeight: 700, color: '#111827', marginBottom: '12px' }}>
            Lab Tools
          </h2>
          <div className="space-y-2 flex-1">
            {[
              { label: 'Discovery Timeline', desc: 'Chronological breakthroughs', icon: Clock, path: '/timeline', color: '#0369a1' },
              { label: 'Literature Review',  desc: 'AI-generated summaries',       icon: FileText, path: '/literature-review', color: '#0d7377' },
              { label: 'Hypothesis Engine', desc: 'Novel research questions',      icon: TestTube, path: '/hypotheses', color: '#92600a' },
              { label: 'Lab Analytics',      desc: 'Novelty & duplicate scores',   icon: ChartColumn, path: '/analytics', color: '#6d28d9' },
            ].map(({ label, desc, icon: Icon, path, color }) => (
              <button key={path} onClick={() => navigate(path)}
                className="w-full flex items-center gap-3 rounded-xl border border-line px-3 py-2.5 text-left hover:border-line-strong transition-all group">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg shrink-0"
                  style={{ background: `${color}12`, border: `1.5px solid ${color}25` }}>
                  <Icon size={13} style={{ color }}/>
                </div>
                <div className="min-w-0">
                  <div style={{ fontFamily: 'Inter', fontSize: '0.8125rem', fontWeight: 600, color: '#111827' }}>{label}</div>
                  <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.575rem', color: '#9ca3af' }}>{desc}</div>
                </div>
                <ArrowRight size={12} className="ml-auto text-text-faint group-hover:text-teal transition-colors shrink-0"/>
              </button>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  )
}
