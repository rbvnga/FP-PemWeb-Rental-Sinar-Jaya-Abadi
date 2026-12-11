import type { StatusSewa } from '../types'

const STYLE: Record<StatusSewa, string> = {
  DIAJUKAN: 'bg-mustard text-ink',
  DISETUJUI: 'bg-steel text-cream',
  BERJALAN: 'bg-flame text-ink',
  DIKEMBALIKAN: 'bg-emerald-600 text-white',
  DITOLAK: 'bg-racing text-cream',
  DIBATALKAN: 'bg-slate-400 text-ink',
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