import { useEffect } from 'react'
import { formatTanggal } from '../lib/format'

interface SewaBerhasilDialogProps {
  kode: string
  tanggalMulai: string
  /** true jika admin yang mengajukan atas nama pelanggan */
  olehAdmin: boolean
  onLanjut: () => void
}

export default function SewaBerhasilDialog({ kode, tanggalMulai, olehAdmin, onLanjut }: SewaBerhasilDialogProps) {
  // Escape juga melanjutkan ke halaman detail
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onLanjut()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onLanjut])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sewa-berhasil-judul"
    >
      <div className="w-full max-w-md border-4 border-ink bg-paper p-6 text-center shadow-[8px_8px_0_0_var(--color-racing)]">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-4 border-ink bg-mustard font-display text-3xl">
          ✓
        </div>

        <h2 id="sewa-berhasil-judul" className="mt-3 font-display text-4xl tracking-wide">
          Pengajuan berhasil!
        </h2>

        <p className="mt-1 text-sm text-steel">
          Kode penyewaan: <strong className="text-ink">{kode}</strong>
        </p>

        <div className="mt-4 border-2 border-dashed border-ink/40 bg-cream/60 p-3 text-sm">
          {olehAdmin ? 'Pelanggan' : 'Silakan'} kunjungi outlet <strong>Rental Sinar Jaya Abadi</strong> pada{' '}
          <strong>{formatTanggal(tanggalMulai)}</strong> untuk melanjutkan ke transaksi pembayaran.
        </div>

        <button
          type="button"
          onClick={onLanjut}
          autoFocus
          className="mt-5 w-full border-2 border-ink bg-racing px-5 py-2 font-display text-2xl tracking-wide text-cream shadow-[4px_4px_0_0_var(--color-ink)] hover:bg-flame"
        >
          Lihat detail penyewaan
        </button>
      </div>
    </div>
  )
}