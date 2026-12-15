import { useEffect } from 'react'
import type { FormEvent, ReactNode } from 'react'

interface FormModalProps {
  eyebrow?: string
  title: string
  error?: string
  /** Tanpa submitLabel, hanya tombol tutup yang tampil. */
  submitLabel?: string
  cancelLabel?: string
  submitting?: boolean
  submittingLabel?: string
  hideFooter?: boolean
  maxWidth?: string
  onSubmit?: (e: FormEvent<HTMLFormElement>) => void
  onClose: () => void
  children: ReactNode
}

// Form "ngambang" di tengah layar dengan gaya yang sama di semua halaman master data
export default function FormModal({
  eyebrow = 'Master Data',
  title,
  error,
  submitLabel,
  cancelLabel = 'Batal',
  submitting = false,
  submittingLabel = 'Menyimpan...',
  hideFooter = false,
  maxWidth = 'max-w-lg',
  onSubmit,
  onClose,
  children,
}: FormModalProps) {
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && !submitting) onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [submitting, onClose])

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    onSubmit?.(e)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/60 p-4"
      role="dialog"
      aria-modal="true"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose()
      }}
    >
      <form
        noValidate
        onSubmit={handleSubmit}
        className={`my-auto w-full ${maxWidth} space-y-5 border-4 border-ink bg-paper p-6 shadow-[8px_8px_0_0_var(--color-racing)]`}
      >
        <div>
          <p className="font-display text-lg uppercase tracking-widest text-racing">{eyebrow}</p>
          <h2 className="font-display text-4xl tracking-wide">{title}</h2>
          <div className="mt-1 h-1.5 bg-mustard" />
        </div>

        {error && (
          <p role="alert" className="border-2 border-racing bg-racing/10 px-3 py-2 text-sm text-racing">
            {error}
          </p>
        )}

        {children}

        {!hideFooter && (
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="border-2 border-ink px-4 py-2 font-semibold hover:bg-cream disabled:opacity-50"
            >
              {cancelLabel}
            </button>

            {submitLabel && (
              <button
                type="submit"
                disabled={submitting}
                className="border-2 border-ink bg-racing px-5 py-2 font-display text-xl tracking-wide text-cream shadow-[3px_3px_0_0_var(--color-ink)] hover:bg-flame disabled:opacity-50"
              >
                {submitting ? submittingLabel : submitLabel}
              </button>
            )}
          </div>
        )}
      </form>
    </div>
  )
}
