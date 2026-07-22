import { useState } from 'react'
import { AppShell } from '@/components/AppShell'
import { ConfidenceGauge } from '@/components/ConfidenceGauge'
import { runResearchAgent, runPeerReview } from '@/services/api'
import type { ResearchReport, PeerReviewResponse } from '@/types'
import {
  Bot, GitCompareArrows, Sparkles, FileText,
  CircleCheck, CircleAlert, CircleMinus, ChevronDown, ChevronUp,
} from 'lucide-react'
import clsx from 'clsx'

const PRESETS = [
  'BTK inhibitor resistance in CLL',
  'CRISPR gene therapy clinical trials',
  'Cancer immunotherapy checkpoint inhibitors',
  'Alzheimer disease drug targets',
]

const VERDICT_STYLE: Record<string, { icon: typeof CircleCheck; cls: string; bg: string; label: string }> = {
  accept:         { icon: CircleCheck,  cls: 'text-teal',  bg: 'bg-teal-soft border-teal/30',   label: 'Accept' },
  major_revision: { icon: CircleAlert,  cls: 'text-amber', bg: 'bg-amber-soft border-amber/30', label: 'Major Revision' },
  reject:         { icon: CircleMinus,  cls: 'text-rust',  bg: 'bg-rust-soft border-rust/30',   label: 'Reject' },
}

function AgentSteps({ active }: { active: boolean }) {
  const steps = [
    'Fetching papers from PubMed…',
    'Saving to database…',
    'Rebuilding knowledge graph…',
    'Generating literature review…',
    'Detecting contradictions…',
    'Generating hypotheses…',
  ]
  if (!active) return null
  return (
    <div className="card p-5 space-y-2.5 animate-fade-in">
      <div className="font-mono text-[10px] uppercase tracking-widest text-text-faint font-medium mb-1">Agent Running</div>
      {steps.map((step, i) => (
        <div key={i} className="flex items-center gap-2.5">
          <span className="h-1.5 w-1.5 rounded-full bg-teal animate-bounce shrink-0"
            style={{ animationDelay: `${i * 120}ms` }}/>
          <span className="font-sans text-sm text-text-muted">{step}</span>
        </div>
      ))}
    </div>
  )
}

function ReportCard({ report }: { report: ResearchReport }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <div className="card p-5 space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-widest text-teal font-medium">Report Generated</div>
          <div className="font-sans text-[15px] font-semibold text-text mt-0.5">{report.topic}</div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="badge badge-drug">{report.papers_fetched} papers fetched</span>
          <span className="badge badge-org">ID: {report.report_id}</span>
        </div>
      </div>

      {/* Literature Review */}
      <div>
        <div className="font-mono text-[10px] uppercase tracking-widest text-text-faint font-medium mb-3">Literature Review</div>
        <div className="space-y-3">
          {(expanded ? report.literature_review.sections : report.literature_review.sections.slice(0, 2)).map((s, i) => (
            <div key={i} className="rounded-xl bg-paper border border-line p-4">
              <div className="font-mono text-[10px] uppercase tracking-widest text-text-faint font-medium mb-1.5">{s.title}</div>
              <p className="text-sm leading-relaxed text-text-muted">{s.body}</p>
            </div>
          ))}
        </div>
        {report.literature_review.sections.length > 2 && (
          <button onClick={() => setExpanded((v) => !v)}
            className="btn btn-ghost btn-sm mt-2 w-full justify-center">
            {expanded ? <><ChevronUp size={13}/> Show less</> : <><ChevronDown size={13}/> Show all {report.literature_review.sections.length} sections</>}
          </button>
        )}
      </div>

      {/* Contradictions */}
      {report.contradictions.length > 0 && (
        <div>
          <div className="font-mono text-[10px] uppercase tracking-widest text-text-faint font-medium mb-2">
            Contradictions Detected ({report.contradictions.length})
          </div>
          {report.contradictions.slice(0, 2).map((c) => (
            <div key={c.id} className="flex items-start gap-2 rounded-xl border border-rust/20 bg-rust-soft/40 p-3 mb-2">
              <GitCompareArrows size={13} className="shrink-0 text-rust mt-0.5"/>
              <div>
                <div className="font-sans text-sm font-semibold text-text">{c.topic}</div>
                <div className="font-mono text-[9.5px] text-text-faint mt-0.5">
                  {c.claimA.source} vs {c.claimB.source}
                </div>
              </div>
              <span className={clsx('badge ml-auto shrink-0', c.severity === 'high' ? 'severity-high' : c.severity === 'medium' ? 'severity-medium' : 'severity-low')}>
                {c.severity}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Hypotheses */}
      {report.hypotheses.length > 0 && (
        <div>
          <div className="font-mono text-[10px] uppercase tracking-widest text-text-faint font-medium mb-2">
            Hypotheses Generated ({report.hypotheses.length})
          </div>
          {report.hypotheses.slice(0, 3).map((h) => (
            <div key={h.id} className="rounded-xl border border-line bg-paper p-4 mb-2">
              <div className="flex items-start gap-2">
                <Sparkles size={13} className="shrink-0 text-teal mt-0.5"/>
                <p className="font-sans text-sm font-medium text-text leading-snug">{h.question}</p>
              </div>
              <div className="mt-2 ml-5">
                <ConfidenceGauge value={h.noveltyScore} label="Novelty"/>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function ResearchAgent() {
  const [topic, setTopic] = useState('')
  const [report, setReport] = useState<ResearchReport | null>(null)
  const [agentLoading, setAgentLoading] = useState(false)
  const [agentError, setAgentError] = useState<string | null>(null)

  const [prTitle, setPrTitle] = useState('')
  const [prAbstract, setPrAbstract] = useState('')
  const [prResult, setPrResult] = useState<PeerReviewResponse | null>(null)
  const [prLoading, setPrLoading] = useState(false)
  const [prError, setPrError] = useState<string | null>(null)

  async function runAgent(t: string) {
    const topic = t.trim()
    if (!topic) return
    setAgentLoading(true); setAgentError(null); setReport(null)
    try { setReport(await runResearchAgent(topic, true, 8)) }
    catch (e) { setAgentError(e instanceof Error ? e.message : 'Agent failed') }
    finally { setAgentLoading(false) }
  }

  async function submitPR() {
    if (!prTitle.trim() || !prAbstract.trim()) return
    setPrLoading(true); setPrError(null); setPrResult(null)
    try { setPrResult(await runPeerReview(prTitle, prAbstract)) }
    catch (e) { setPrError(e instanceof Error ? e.message : 'Peer review failed') }
    finally { setPrLoading(false) }
  }

  return (
    <AppShell eyebrow="Automate" title="Autonomous Research Agent">
      <div className="grid grid-cols-2 gap-5">

        {/* ── Left: Research Agent ── */}
        <div className="space-y-4">
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-soft">
                <Bot size={14} className="text-teal"/>
              </div>
              <span className="font-sans text-[15px] font-semibold text-text">Autonomous Research Agent</span>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); runAgent(topic) }} className="space-y-3">
              <input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Enter research topic to analyse…"
                className="input"
              />
              <div className="flex flex-wrap gap-1.5">
                {PRESETS.map((p) => (
                  <button key={p} type="button"
                    onClick={() => { setTopic(p); runAgent(p) }}
                    className="btn btn-secondary btn-sm rounded-full text-[10.5px]">
                    {p}
                  </button>
                ))}
              </div>
              <button type="submit" disabled={agentLoading || !topic.trim()} className="btn btn-primary w-full">
                {agentLoading ? (
                  <span className="flex items-center gap-2 justify-center">
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white"/>
                    Running agent…
                  </span>
                ) : (
                  <span className="flex items-center gap-2 justify-center"><Bot size={14}/> Run Research Agent</span>
                )}
              </button>
            </form>
          </div>

          {agentError && (
            <div className="card p-4 border-rust/30 bg-rust-soft/50">
              <div className="flex items-start gap-2 text-sm text-rust">
                <CircleAlert size={15} className="shrink-0 mt-0.5"/>
                {agentError}
              </div>
            </div>
          )}

          <AgentSteps active={agentLoading}/>
          {report && !agentLoading && <ReportCard report={report}/>}
        </div>

        {/* ── Right: AI Peer Review ── */}
        <div className="space-y-4">
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-soft">
                <FileText size={14} className="text-amber"/>
              </div>
              <span className="font-sans text-[15px] font-semibold text-text">AI Peer Review</span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block font-sans text-xs font-medium text-text-muted mb-1.5">Paper Title</label>
                <input value={prTitle} onChange={(e) => setPrTitle(e.target.value)}
                  placeholder="Enter the paper title…" className="input"/>
              </div>
              <div>
                <label className="block font-sans text-xs font-medium text-text-muted mb-1.5">Abstract</label>
                <textarea value={prAbstract} onChange={(e) => setPrAbstract(e.target.value)}
                  placeholder="Paste the abstract here…" rows={6}
                  className="input textarea"/>
              </div>
              <button onClick={submitPR}
                disabled={prLoading || !prTitle.trim() || !prAbstract.trim()}
                className="btn btn-primary w-full">
                {prLoading ? (
                  <span className="flex items-center gap-2 justify-center">
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white"/>
                    Reviewing…
                  </span>
                ) : (
                  <span className="flex items-center gap-2 justify-center"><FileText size={14}/> Submit for Peer Review</span>
                )}
              </button>
            </div>
          </div>

          {prError && (
            <div className="card p-4 border-rust/30 bg-rust-soft/50">
              <div className="flex items-start gap-2 text-sm text-rust">
                <CircleAlert size={15} className="shrink-0 mt-0.5"/>
                {prError}
              </div>
            </div>
          )}

          {prResult && !prLoading && (() => {
            const vs = VERDICT_STYLE[prResult.verdict] ?? VERDICT_STYLE.major_revision
            const VIcon = vs.icon
            return (
              <div className="card p-5 space-y-4 animate-fade-in">
                {/* Verdict */}
                <div className={clsx('flex items-center justify-between rounded-xl border p-3', vs.bg)}>
                  <div className="flex items-center gap-2">
                    <VIcon size={18} className={vs.cls}/>
                    <span className={clsx('font-sans text-[15px] font-bold', vs.cls)}>{vs.label}</span>
                  </div>
                  <ConfidenceGauge value={prResult.confidence} label="Confidence"/>
                </div>

                {/* Strengths */}
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-widest text-teal font-medium mb-2">Strengths</div>
                  <ul className="space-y-1.5">
                    {prResult.strengths.map((s, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-text-muted">
                        <CircleCheck size={13} className="shrink-0 text-teal mt-0.5"/>
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Weaknesses */}
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-widest text-rust font-medium mb-2">Weaknesses</div>
                  <ul className="space-y-1.5">
                    {prResult.weaknesses.map((w, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-text-muted">
                        <CircleAlert size={13} className="shrink-0 text-rust mt-0.5"/>
                        {w}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="font-mono text-[9.5px] text-text-faint">
                  Review ID: {prResult.review_id}
                </div>
              </div>
            )
          })()}
        </div>
      </div>
    </AppShell>
  )
}
