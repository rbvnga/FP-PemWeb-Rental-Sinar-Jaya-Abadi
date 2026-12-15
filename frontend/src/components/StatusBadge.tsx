import type { StatusSewa } from '../types'

const STYLE: Record<StatusSewa, string> = {
  DIAJUKAN: 'bg-mustard text-ink',
  DISETUJUI: 'bg-emerald-600 text-white',
  BERJALAN: 'bg-flame text-ink',
  DIKEMBALIKAN: 'bg-retroblue text-white',
  DITOLAK: 'bg-racing text-cream',
  DIBATALKAN: 'bg-fog text-ink',
}

const LABEL: Record<StatusSewa, string> = {
  DIAJUKAN: 'Diajukan',
  DISETUJUI: 'Disetujui',
  BERJALAN: 'Berjalan',
  DIKEMBALIKAN: 'Dikembalikan',
  DITOLAK: 'Ditolak',
  DIBATALKAN: 'Dibatalkan',
}

export default function StatusBadge({ status }: { status: StatusSewa }) {
  return (
    <span
      className={`inline-block border-2 border-ink px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${STYLE[status]}`}
    >
      {LABEL[status]}
    </span>
  )
}