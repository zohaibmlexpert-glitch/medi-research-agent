import { useState, useEffect } from 'react'
import { AppShell } from '@/components/AppShell'
import { GraphCanvas } from '@/components/GraphCanvas'
import { EntityTag } from '@/components/EntityTag'
import { getKnowledgeGraph } from '@/services/api'
import type { GraphNode, GraphEdge } from '@/types'
import { RefreshCw, Share2 } from 'lucide-react'

export default function KnowledgeGraph() {
  const [nodes, setNodes] = useState<GraphNode[]>([])
  const [edges, setEdges] = useState<GraphEdge[]>([])
  const [selected, setSelected] = useState<GraphNode | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function load() {
    setLoading(true); setError(null)
    try {
      const g = await getKnowledgeGraph()
      setNodes(g.nodes); setEdges(g.edges)
      setSelected(g.nodes[0] ?? null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load graph')
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { load() }, [])

  const connectedEdges = edges.filter((e) => e.source === selected?.id || e.target === selected?.id)

  return (
    <AppShell eyebrow="Explore" title="Knowledge Graph">
      <div className="grid grid-cols-3 gap-4" style={{ height: 'calc(100vh - 148px)' }}>
        {/* Canvas */}
        <div className="col-span-2 card p-3 overflow-hidden">
          {loading ? (
            <div className="h-full skeleton rounded-xl"/>
          ) : error ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <Share2 size={24} className="text-text-faint"/>
              <p className="text-sm text-text-muted">{error}</p>
              <button onClick={load} className="btn btn-secondary btn-sm"><RefreshCw size={12}/>Retry</button>
            </div>
          ) : (
            <GraphCanvas nodes={nodes} edges={edges} onSelect={setSelected}/>
          )}
        </div>

        {/* Detail panel */}
        <div className="card p-5 overflow-y-auto">
          <div className="font-mono text-[10px] uppercase tracking-widest text-text-faint font-medium mb-3">
            Selected Node
          </div>

          {selected ? (
            <div className="animate-fade-in">
              <div className="font-sans text-xl font-semibold text-text leading-tight">{selected.label}</div>
              <div className="mt-2">
                <EntityTag label={selected.kind} kind={selected.kind}/>
              </div>

              <div className="mt-5 border-t border-line pt-4">
                <div className="font-mono text-[10px] uppercase tracking-widest text-text-faint font-medium mb-3">
                  Connected Entities ({connectedEdges.length})
                </div>
                {connectedEdges.length === 0 ? (
                  <p className="text-sm text-text-faint">No connections found.</p>
                ) : (
                  <ul className="space-y-2">
                    {connectedEdges.map((e, i) => {
                      const otherId = e.source === selected.id ? e.target : e.source
                      const other = nodes.find((n) => n.id === otherId)
                      return (
                        <li key={i}
                          className="flex items-center justify-between rounded-lg border border-line px-3 py-2 cursor-pointer hover:border-teal hover:bg-teal-soft/30 transition-colors"
                          onClick={() => other && setSelected(other)}>
                          <div className="flex items-center gap-2">
                            <EntityTag label={other?.kind ?? 'disease'} kind={other?.kind ?? 'disease'}/>
                            <span className="text-sm font-medium text-text">{other?.label}</span>
                          </div>
                          <span className="font-mono text-[9.5px] text-text-faint">{e.relation}</span>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>

              {/* Node stats */}
              <div className="mt-5 border-t border-line pt-4">
                <div className="font-mono text-[10px] uppercase tracking-widest text-text-faint font-medium mb-2">
                  Node Info
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-text-faint">ID</span>
                    <span className="font-mono text-text-muted">{selected.id}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-text-faint">Connections</span>
                    <span className="font-mono font-semibold text-teal">{connectedEdges.length}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-text-faint">Type</span>
                    <span className="font-mono text-text-muted">{selected.kind}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-40 gap-3 text-center">
              <Share2 size={28} className="text-line-strong"/>
              <p className="text-sm text-text-faint">Click any node on the graph to inspect its relationships.</p>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  )
}
