import { useState } from 'react'
import type { Citation } from '@/types'

export function CitationChip({ citation }: { citation: Citation }) {
  const [open, setOpen] = useState(false)

  return (
    <span className="relative inline-block">
      <button
        type="button"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className="mx-0.5 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full border border-teal/40 bg-teal-soft px-1 font-mono text-[9px] leading-none text-teal align-super transition-colors hover:bg-teal hover:text-white"
        aria-label={`Citation: ${citation.title}`}
      >
        {citation.id}
      </button>
      {open && (
        <span
          className="absolute bottom-full left-1/2 z-50 mb-2 w-64 -translate-x-1/2 rounded-xl border border-line bg-paper-raised p-3 text-left animate-fade-in"
          style={{ boxShadow: 'var(--shadow-dropdown)' }}
        >
          <span className="block font-display text-sm font-medium leading-snug text-text">{citation.title}</span>
          <span className="mt-1 block font-mono text-[10px] text-text-muted">
            {citation.authors} · {citation.source} · {citation.year}
          </span>
        </span>
      )}
    </span>
  )
}
