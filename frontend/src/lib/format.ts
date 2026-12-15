export function formatRupiah(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatTanggal(value: string): string {
  return new Date(value).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatWaktu(value: string): string {
  return new Date(value).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// Tanggal pendek tanpa jam, mis. "15 Des"
export function formatTanggalPendek(value: string): string {
  return new Date(value).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
}

// Jam saja, mis. "12.19"
export function formatJam(value: string): string {
  return new Date(value).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
}
