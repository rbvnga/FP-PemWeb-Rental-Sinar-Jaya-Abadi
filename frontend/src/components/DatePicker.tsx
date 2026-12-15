import { useEffect, useLayoutEffect, useRef, useState } from 'react'

const BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
]
const HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
const POPUP_WIDTH = 288 // w-72

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

// Bulan memakai indeks 0–11 seperti objek Date
function toValue(y: number, m: number, d: number): string {
  return `${y}-${pad(m + 1)}-${pad(d)}`
}

function parse(value: string): { y: number; m: number; d: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  return match ? { y: Number(match[1]), m: Number(match[2]) - 1, d: Number(match[3]) } : null
}

function todayValue(): string {
  const now = new Date()
  return toValue(now.getFullYear(), now.getMonth(), now.getDate())
}

function formatDisplay(value: string): string {
  const p = parse(value)
  return p ? `${pad(p.d)}/${pad(p.m + 1)}/${p.y}` : ''
}

interface DatePickerProps {
  /** Format yyyy-mm-dd, sama seperti <input type="date">; kosong = belum dipilih. */
  value: string
  onChange: (value: string) => void
  placeholder?: string
  /** Kelas untuk pembungkus (mis. lebar minimum). */
  className?: string
  invalid?: boolean
  disabled?: boolean
}

// Pemilih tanggal bergaya retro sebagai pengganti kalender bawaan browser
export default function DatePicker({
  value,
  onChange,
  placeholder = 'dd/mm/yyyy',
  className = '',
  invalid,
  disabled,
}: DatePickerProps) {
  const [open, setOpen] = useState(false)
  const [view, setView] = useState(() => {
    const p = parse(value) ?? parse(todayValue())!
    return { y: p.y, m: p.m }
  })
  const [alignRight, setAlignRight] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  // Tutup saat klik di luar komponen
  useEffect(() => {
    if (!open) return
    function handleDown(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleDown)
    return () => document.removeEventListener('mousedown', handleDown)
  }, [open])

  // Jika kalender akan keluar dari layar di sisi kanan, rata-kan ke kanan
  useLayoutEffect(() => {
    if (!open || !rootRef.current) return
    const rect = rootRef.current.getBoundingClientRect()
    setAlignRight(rect.left + POPUP_WIDTH > window.innerWidth - 8 && rect.right - POPUP_WIDTH >= 8)
  }, [open])

  function openPopup() {
    const p = parse(value) ?? parse(todayValue())!
    setView({ y: p.y, m: p.m })
    setOpen(true)
  }

  function shiftMonth(delta: number) {
    setView((cur) => {
      const date = new Date(cur.y, cur.m + delta, 1)
      return { y: date.getFullYear(), m: date.getMonth() }
    })
  }

  function pick(next: string) {
    onChange(next)
    setOpen(false)
  }

  const selected = parse(value)
  const today = todayValue()
  const offset = (new Date(view.y, view.m, 1).getDay() + 6) % 7 // pekan mulai Senin
  const daysInMonth = new Date(view.y, view.m + 1, 0).getDate()
  const cells: (number | null)[] = [
    ...Array<null>(offset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]

  const navBtn =
    'flex h-8 w-8 items-center justify-center border-2 border-ink font-display text-lg leading-none hover:bg-mustard'

  return (
    <div
      ref={rootRef}
      className={`relative ${className}`}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.preventDefault()
          e.stopPropagation()
          setOpen(false)
        }
      }}
    >
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-invalid={invalid ? true : undefined}
        onClick={() => (open ? setOpen(false) : openPopup())}
        className={`flex w-full items-center justify-between gap-2 border-2 bg-white px-3 py-2 text-left text-sm font-normal normal-case focus:outline-none focus:ring-4 focus:ring-mustard disabled:cursor-not-allowed disabled:opacity-50 ${
          invalid ? 'border-racing' : 'border-ink'
        }`}
      >
        <span className={value ? '' : 'text-ink/50'}>{value ? formatDisplay(value) : placeholder}</span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
          className="shrink-0"
        >
          <rect x="1.5" y="3" width="13" height="11.5" />
          <path d="M1.5 6.5h13M5 1v3.5M11 1v3.5" />
        </svg>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Pilih tanggal"
          // Cegah klik di area kosong kalender "menekan" label pembungkus
          onClick={(e) => e.preventDefault()}
          className={`absolute top-full z-40 mt-1 w-72 border-2 border-ink bg-paper p-3 text-sm font-normal normal-case shadow-[4px_4px_0_0_var(--color-ink)] ${
            alignRight ? 'right-0' : 'left-0'
          }`}
        >
          <div className="mb-2 flex items-center justify-between gap-1">
            <button type="button" aria-label="Tahun sebelumnya" onClick={() => shiftMonth(-12)} className={navBtn}>
              «
            </button>
            <button type="button" aria-label="Bulan sebelumnya" onClick={() => shiftMonth(-1)} className={navBtn}>
              ‹
            </button>
            <span className="flex-1 text-center font-display text-xl tracking-wide">
              {BULAN[view.m]} {view.y}
            </span>
            <button type="button" aria-label="Bulan berikutnya" onClick={() => shiftMonth(1)} className={navBtn}>
              ›
            </button>
            <button type="button" aria-label="Tahun berikutnya" onClick={() => shiftMonth(12)} className={navBtn}>
              »
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {HARI.map((h) => (
              <span key={h} className="py-1 font-display text-sm tracking-widest text-steel">
                {h}
              </span>
            ))}

            {cells.map((day, i) => {
              if (day === null) return <span key={`kosong-${i}`} />
              const dayValue = toValue(view.y, view.m, day)
              const isSelected = selected?.y === view.y && selected.m === view.m && selected.d === day
              const isToday = dayValue === today

              return (
                <button
                  key={dayValue}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => pick(dayValue)}
                  className={`h-9 border-2 text-sm ${
                    isSelected
                      ? 'border-ink bg-ink font-semibold text-cream'
                      : isToday
                        ? 'border-racing font-semibold hover:bg-mustard'
                        : 'border-transparent hover:bg-mustard'
                  }`}
                >
                  {day}
                </button>
              )
            })}
          </div>

          <div className="mt-3 flex justify-between border-t-2 border-ink/20 pt-2">
            <button
              type="button"
              onClick={() => pick(today)}
              className="border-2 border-ink px-3 py-0.5 font-display text-base tracking-wide hover:bg-mustard"
            >
              Hari ini
            </button>
            {value && (
              <button
                type="button"
                onClick={() => pick('')}
                className="border-2 border-racing px-3 py-0.5 font-display text-base tracking-wide text-racing hover:bg-racing hover:text-cream"
              >
                Hapus
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
