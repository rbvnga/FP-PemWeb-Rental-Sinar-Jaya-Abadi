import { useState } from 'react'
import ConfirmDialog from '../ConfirmDialog'
import type { RentalStatus } from '../../types'

export type RentalActionKey =
  | 'setujui'
  | 'tolak'
  | 'serah-terima'
  | 'kembalikan'
  | 'batal'
  | 'hapus'

interface RentalActionsProps {
  status: RentalStatus
  isAdmin: boolean
  loading: boolean
  onAction: (
    action: RentalActionKey,
    body?: Record<string, string>,
  ) => Promise<string | null>
}

const LABEL: Record<RentalActionKey, string> = {
  setujui: 'Setujui',
  tolak: 'Tolak',
  'serah-terima': 'Serah Terima Kendaraan',
  kembalikan: 'Proses Pengembalian',
  batal: 'Batalkan Penyewaan',
  hapus: 'Hapus Penyewaan',
}

const DANGER: RentalActionKey[] = ['tolak', 'batal', 'hapus']

const BUTTON_STYLE: Record<RentalActionKey, string> = {
  setujui: 'bg-mustard text-ink hover:bg-flame',
  tolak: 'bg-racing text-cream hover:bg-flame hover:text-ink',
  'serah-terima': 'bg-steel text-cream hover:bg-mustard hover:text-ink',
  kembalikan: 'bg-mustard text-ink hover:bg-flame',
  batal: 'bg-racing text-cream hover:bg-flame hover:text-ink',
  hapus: 'bg-racing text-cream hover:bg-flame hover:text-ink',
}

function availableActions(
  status: RentalStatus,
  isAdmin: boolean,
): RentalActionKey[] {
  if (!isAdmin) return status === 'DIAJUKAN' ? ['batal'] : []

  switch (status) {
    case 'DIAJUKAN':
      return ['setujui', 'tolak', 'batal']
    case 'DISETUJUI':
      return ['serah-terima', 'batal']
    case 'BERJALAN':
      return ['kembalikan']
    case 'DITOLAK':
    case 'DIBATALKAN':
      return ['hapus']
    default:
      return []
  }
}

function dialogMessage(action: RentalActionKey, status: RentalStatus) {
  switch (action) {
    case 'setujui':
      return 'Pengajuan akan disetujui dan stok kendaraan dikurangi sesuai jumlah yang diminta.'
    case 'tolak':
      return 'Pengajuan akan ditolak. Isi alasan penolakan di bawah.'
    case 'serah-terima':
      return 'Kendaraan ditandai sudah diserahkan kepada pelanggan.'
    case 'kembalikan':
      return 'Pilih tanggal pengembalian. Denda keterlambatan dihitung otomatis oleh sistem.'
    case 'batal':
      return status === 'DISETUJUI'
        ? 'Pengajuan akan dibatalkan dan stok kendaraan dikembalikan.'
        : 'Pengajuan akan dibatalkan. Tindakan ini tidak dapat diurungkan.'
    case 'hapus':
      return 'Data penyewaan beserta riwayatnya akan dihapus permanen.'
  }
}

function today() {
  return new Date().toLocaleDateString('en-CA')
}

export default function RentalActions({
  status,
  isAdmin,
  loading,
  onAction,
}: RentalActionsProps) {
  const [pending, setPending] = useState<RentalActionKey | null>(null)
  const [reason, setReason] = useState('')
  const [returnDate, setReturnDate] = useState(today())
  const [dialogError, setDialogError] = useState('')

  const actions = availableActions(status, isAdmin)

  function openDialog(action: RentalActionKey) {
    setReason('')
    setReturnDate(today())
    setDialogError('')
    setPending(action)
  }

  function closeDialog() {
    if (loading) return
    setPending(null)
    setDialogError('')
  }

  async function handleConfirm() {
    if (!pending) return

    let body: Record<string, string> | undefined

    if (pending === 'tolak') {
      const alasan = reason.trim()
      if (!alasan) {
        setDialogError('Alasan penolakan wajib diisi.')
        return
      }
      body = { alasanTolak: alasan }
    }

    if (pending === 'kembalikan') {
      if (!returnDate) {
        setDialogError('Tanggal pengembalian wajib diisi.')
        return
      }
      body = { tanggalKembali: returnDate }
    }

    setDialogError('')
    const error = await onAction(pending, body)

    if (error) {
      setDialogError(error)
      return
    }

    setPending(null)
  }

  return (
    <section className="border-2 border-ink bg-paper p-5 shadow-[6px_6px_0_0_var(--color-racing)]">
      <h2 className="mb-4 flex items-center gap-3 font-display text-2xl tracking-wide">
        <span className="inline-block h-3 w-3 border-2 border-ink bg-racing" />
        Aksi Penyewaan
      </h2>

      {actions.length > 0 ? (
        <div className="flex flex-wrap gap-3">
          {actions.map((action) => (
            <button
              key={action}
              type="button"
              disabled={loading}
              onClick={() => openDialog(action)}
              className={`border-2 border-ink px-4 py-1 font-display text-xl tracking-wide transition hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 ${BUTTON_STYLE[action]}`}
            >
              {LABEL[action]}
            </button>
          ))}
        </div>
      ) : (
        <p className="text-sm text-steel">
          Tidak ada aksi yang tersedia untuk status penyewaan ini.
        </p>
      )}

      {pending && (
        <ConfirmDialog
          open
          title={LABEL[pending]}
          message={dialogMessage(pending, status)}
          confirmLabel="Ya, lanjutkan"
          danger={DANGER.includes(pending)}
          loading={loading}
          error={dialogError || undefined}
          onConfirm={() => void handleConfirm()}
          onCancel={closeDialog}
        >
          {pending === 'tolak' && (
            <textarea
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              rows={3}
              className="w-full border-2 border-ink p-2"
              placeholder="Alasan penolakan..."
            />
          )}

          {pending === 'kembalikan' && (
            <input
              type="date"
              value={returnDate}
              onChange={(event) => setReturnDate(event.target.value)}
              className="w-full border-2 border-ink p-2"
            />
          )}
        </ConfirmDialog>
      )}
    </section>
  )
}
