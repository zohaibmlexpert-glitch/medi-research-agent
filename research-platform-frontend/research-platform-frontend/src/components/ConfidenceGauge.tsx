export function ConfidenceGauge({ value, label = 'Confidence' }: { value: number; label?: string }) {
  const filled = Math.round(value / 10)
  const color = value >= 75 ? '#0d7377' : value >= 50 ? '#92600a' : '#b91c1c'

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <span style={{
        fontFamily: 'IBM Plex Mono',
        fontSize: '0.6rem',
        fontWeight: 500,
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        color: 'var(--color-text-faint)',
        whiteSpace: 'nowrap',
      }}>
        {label}
      </span>

      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '2px' }}
        role="img" aria-label={`${label}: ${value}/100`}>
        {Array.from({ length: 10 }).map((_, i) => (
          <span
            key={i}
            style={{
              display: 'block',
              width: '3px',
              height: i % 5 === 4 ? '16px' : '10px',
              borderRadius: '2px',
              background: i < filled ? color : '#e2e4e9',
              transition: 'background 200ms ease',
            }}
          />
        ))}
      </div>

      <span style={{
        fontFamily: 'IBM Plex Mono',
        fontSize: '0.75rem',
        fontWeight: 700,
        color,
        minWidth: '2ch',
        textAlign: 'right',
        tabularNums: true,
      } as React.CSSProperties}>
        {value}
      </span>
    </div>
  )
}
