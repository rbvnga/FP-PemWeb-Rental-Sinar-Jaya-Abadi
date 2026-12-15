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

const UKURAN = {
  sm: 'px-2 py-0.5 text-xs',
  lg: 'px-3 py-1 text-base',
}

interface StatusBadgeProps {
  status: StatusSewa
  // sm = badge tabel (bawaan), lg = badge besar untuk diagram
  size?: keyof typeof UKURAN
  // Hanya untuk tata letak (mis. lebar); jangan dipakai menimpa warna atau ukuran huruf
  className?: string
}

export default function StatusBadge({ status, size = 'sm', className = '' }: StatusBadgeProps) {
  return (
    <span
      className={`inline-block border-2 border-ink font-semibold uppercase tracking-wide ${UKURAN[size]} ${STYLE[status]} ${className}`}
    >
      {LABEL[status]}
    </span>
  )
}
