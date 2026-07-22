import type { EntityKind } from '@/types'
import clsx from 'clsx'

const KIND_CLASS: Record<EntityKind, string> = {
  disease:      'badge badge-disease',
  drug:         'badge badge-drug',
  gene:         'badge badge-gene',
  organization: 'badge badge-org',
  researcher:   'badge badge-org',
  technology:   'badge badge-org',
}

export function EntityTag({ label, kind }: { label: string; kind: EntityKind }) {
  return <span className={clsx(KIND_CLASS[kind])}>{label}</span>
}
