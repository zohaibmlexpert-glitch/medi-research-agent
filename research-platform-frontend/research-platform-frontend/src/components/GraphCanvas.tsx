import { useState } from 'react'
import type { GraphNode, GraphEdge, EntityKind } from '@/types'

const KIND_COLOR: Record<EntityKind, string> = {
  disease:      '#b91c1c',
  drug:         '#0d7377',
  gene:         '#92600a',
  organization: '#4b5563',
  researcher:   '#6d28d9',
  technology:   '#0369a1',
}

const KIND_BG: Record<EntityKind, string> = {
  disease:      '#fef2f2',
  drug:         '#e0f2f2',
  gene:         '#fef3c7',
  organization: '#f3f4f6',
  researcher:   '#f5f3ff',
  technology:   '#e0f2fe',
}

export function GraphCanvas({
  nodes,
  edges,
  onSelect,
}: {
  nodes: GraphNode[]
  edges: GraphEdge[]
  onSelect?: (n: GraphNode) => void
}) {
  const [hovered, setHovered] = useState<string | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]))

  function handleSelect(n: GraphNode) {
    setSelected(n.id)
    onSelect?.(n)
  }

  return (
    <svg viewBox="0 0 700 420" className="h-full w-full" style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* Background grid */}
      <defs>
        <pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse">
          <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#e2e4e9" strokeWidth="0.5" />
        </pattern>
        <filter id="node-shadow">
          <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#000" floodOpacity="0.08" />
        </filter>
      </defs>
      <rect width="700" height="420" fill="url(#grid)" />

      {/* Edges */}
      {edges.map((e, i) => {
        const a = byId[e.source]
        const b = byId[e.target]
        if (!a || !b) return null
        const isActive = hovered === a.id || hovered === b.id || selected === a.id || selected === b.id
        const mx = (a.x + b.x) / 2
        const my = (a.y + b.y) / 2
        return (
          <g key={i}>
            <line
              x1={a.x} y1={a.y} x2={b.x} y2={b.y}
              stroke={isActive ? '#0d7377' : '#c8cbd4'}
              strokeWidth={isActive ? 2 : 1}
              strokeDasharray={isActive ? undefined : '4 3'}
              opacity={isActive ? 1 : 0.7}
            />
            {isActive && (
              <text
                x={mx} y={my - 5}
                textAnchor="middle"
                fontSize="9"
                fontFamily="IBM Plex Mono, monospace"
                fontWeight="500"
                fill="#0d7377"
                style={{ pointerEvents: 'none' }}
              >
                {e.relation}
              </text>
            )}
          </g>
        )
      })}

      {/* Nodes */}
      {nodes.map((n) => {
        const isHov = hovered === n.id
        const isSel = selected === n.id
        const color = KIND_COLOR[n.kind] ?? '#4b5563'
        const bg = KIND_BG[n.kind] ?? '#f3f4f6'
        const r = isSel ? 26 : isHov ? 24 : 20
        const label = n.label.length > 14 ? n.label.slice(0, 12) + '…' : n.label

        return (
          <g
            key={n.id}
            transform={`translate(${n.x}, ${n.y})`}
            onMouseEnter={() => setHovered(n.id)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => handleSelect(n)}
            style={{ cursor: 'pointer' }}
          >
            {/* Selection ring */}
            {isSel && (
              <circle r={r + 6} fill="none" stroke={color} strokeWidth="2" opacity="0.25" />
            )}

            {/* Node circle */}
            <circle
              r={r}
              fill={bg}
              stroke={color}
              strokeWidth={isSel ? 2.5 : isHov ? 2 : 1.5}
              filter="url(#node-shadow)"
              style={{ transition: 'r 120ms ease' }}
            />

            {/* Center dot */}
            <circle r={4} fill={color} />

            {/* Label */}
            <text
              y={r + 14}
              textAnchor="middle"
              fontSize="11"
              fontFamily="Inter, sans-serif"
              fontWeight={isSel ? 700 : 500}
              fill={isSel ? color : '#111827'}
              style={{ pointerEvents: 'none', userSelect: 'none' }}
            >
              {label}
            </text>

            {/* Kind label */}
            <text
              y={r + 26}
              textAnchor="middle"
              fontSize="8.5"
              fontFamily="IBM Plex Mono, monospace"
              fill="#9ca3af"
              style={{ pointerEvents: 'none', userSelect: 'none' }}
            >
              {n.kind}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
