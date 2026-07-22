import type { LucideIcon } from 'lucide-react'

export function MetricCard({
  label,
  value,
  delta,
  icon: Icon,
  accent = false,
}: {
  label: string
  value: string
  delta?: string
  icon: LucideIcon
  accent?: boolean
}) {
  return (
    <div className={`card p-5 ${accent ? 'border-teal/40' : ''}`}
      style={accent ? { background: 'linear-gradient(135deg, #e0f2f2 0%, #fff 60%)' } : {}}>
      <div className="flex items-start justify-between">
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-xl`}
          style={{
            background: accent ? 'rgb(13 115 119 / 0.12)' : 'var(--color-paper)',
            border: '1.5px solid var(--color-line)',
          }}
        >
          <Icon size={16} strokeWidth={1.75} style={{ color: accent ? 'var(--color-teal)' : 'var(--color-text-faint)' }} />
        </div>
      </div>
      <div
        style={{
          fontFamily: 'Inter',
          fontSize: '1.875rem',
          fontWeight: 800,
          letterSpacing: '-0.04em',
          color: accent ? 'var(--color-teal)' : 'var(--color-text)',
          lineHeight: 1,
          marginTop: '0.875rem',
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontFamily: 'Inter',
          fontSize: '0.75rem',
          fontWeight: 600,
          color: 'var(--color-text-muted)',
          marginTop: '0.375rem',
        }}
      >
        {label}
      </div>
      {delta && (
        <div
          style={{
            fontFamily: 'IBM Plex Mono',
            fontSize: '0.625rem',
            fontWeight: 500,
            color: 'var(--color-text-faint)',
            marginTop: '0.25rem',
          }}
        >
          {delta}
        </div>
      )}
    </div>
  )
}
