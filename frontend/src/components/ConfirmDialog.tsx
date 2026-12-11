import { useEffect } from 'react'
import type { ReactNode } from 'react'

interface ConfirmDialogProps {
  open: boolean
  title: string
  message: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  danger?: boolean
  loading?: boolean
  error?: ReactNode
  children?: ReactNode
  onConfirm: () => void
  onCancel: () => void
}

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Ya, lanjutkan',
  cancelLabel = 'Batal',
  danger = false,
  loading = false,
  error,
  children,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  // Tutup dialog dengan tombol Escape (kecuali sedang memproses)
  useEffect(() => {
    if (!open) return
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && !loading) onCancel()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, loading, onCancel])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 px-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-md border-4 border-ink bg-paper p-5 shadow-[8px_8px_0_0_var(--color-racing)]">
        <h2 className="font-display text-3xl tracking-wide">{title}</h2>
        <div className="mt-2 text-sm">{message}</div>

        {children && <div className="mt-3">{children}</div>}

        {error && (
          <div role="alert" className="mt-3 border-2 border-racing bg-racing/10 px-3 py-2 text-sm text-racing">
            {error}
          </div>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="border-2 border-ink px-4 py-1 font-display text-xl tracking-wide hover:bg-mustard disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`border-2 border-ink px-4 py-1 font-display text-xl tracking-wide disabled:opacity-60 ${
              danger ? 'bg-racing text-cream hover:bg-flame' : 'bg-mustard text-ink hover:bg-flame'
            }`}
          >
            {loading ? 'Memproses...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}