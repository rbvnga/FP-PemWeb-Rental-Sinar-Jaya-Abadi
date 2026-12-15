import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
  /** Judul kelompok; header tampil setiap kali nilainya berubah antar opsi berurutan. */
  group?: string
}

interface SelectProps {
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  placeholder?: string
  /** Kelas untuk pembungkus (mis. lebar minimum). */
  className?: string
  invalid?: boolean
  disabled?: boolean
  ariaLabel?: string
}

// Dropdown buatan sendiri supaya tampilannya mengikuti gaya retro web,
// bukan tampilan bawaan browser. Mendukung keyboard (panah, Enter, Esc).
export default function Select({
  value,
  onChange,
  options,
  placeholder = 'Pilih...',
  className = '',
  invalid,
  disabled,
  ariaLabel,
}: SelectProps) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const rootRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const listId = useId()

  const selected = options.find((o) => o.value === value)

  // Tutup saat klik di luar komponen
  useEffect(() => {
    if (!open) return
    function handleDown(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleDown)
    return () => document.removeEventListener('mousedown', handleDown)
  }, [open])

  // Jaga opsi yang disorot tetap terlihat saat menu di-scroll lewat keyboard
  useEffect(() => {
    if (!open || active < 0) return
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: 'nearest' })
  }, [open, active])

  function move(from: number, dir: 1 | -1): number {
    let i = from
    for (let n = 0; n < options.length; n++) {
      i = (i + dir + options.length) % options.length
      if (!options[i].disabled) return i
    }
    return from
  }

  function openMenu() {
    const idx = options.findIndex((o) => o.value === value && !o.disabled)
    setActive(idx >= 0 ? idx : move(-1, 1))
    setOpen(true)
  }

  function choose(index: number) {
    const opt = options[index]
    if (!opt || opt.disabled) return
    onChange(opt.value)
    setOpen(false)
  }

  function handleKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!open) openMenu()
      else setActive((cur) => move(cur, e.key === 'ArrowDown' ? 1 : -1))
    } else if (e.key === 'Enter' && open && active >= 0) {
      e.preventDefault()
      choose(active)
    } else if (e.key === 'Escape' && open) {
      e.preventDefault()
      e.stopPropagation()
      setOpen(false)
    } else if (e.key === 'Tab') {
      setOpen(false)
    }
  }

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel}
        aria-invalid={invalid ? true : undefined}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={handleKeyDown}
        className={`flex w-full items-center justify-between gap-2 border-2 bg-white px-3 py-2 text-left text-sm font-normal normal-case focus:outline-none focus:ring-4 focus:ring-mustard disabled:cursor-not-allowed disabled:opacity-50 ${
          invalid ? 'border-racing' : 'border-ink'
        }`}
      >
        <span className={`truncate ${selected ? '' : 'text-ink/50'}`}>
          {selected ? selected.label : placeholder}
        </span>
        <svg
          width="12"
          height="8"
          viewBox="0 0 12 8"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          aria-hidden="true"
          className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
        >
          <path d="M1 1.5 6 6.5 11 1.5" />
        </svg>
      </button>

      {open && (
        <div
          ref={listRef}
          id={listId}
          role="listbox"
          className="absolute left-0 top-full z-40 mt-1 max-h-64 w-max min-w-full max-w-[90vw] overflow-y-auto border-2 border-ink bg-paper shadow-[4px_4px_0_0_var(--color-ink)]"
        >
          {options.map((opt, i) => {
            const isSelected = opt.value === value
            const isActive = i === active
            const showGroup = opt.group && opt.group !== options[i - 1]?.group

            return (
              <div key={`${opt.value}-${i}`}>
                {showGroup && (
                  <div
                    onClick={(e) => e.preventDefault()}
                    className="border-y-2 border-ink/20 bg-cream px-3 py-1 font-display text-sm font-normal uppercase tracking-widest text-steel first:border-t-0"
                  >
                    {opt.group}
                  </div>
                )}
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  disabled={opt.disabled}
                  data-index={i}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => !opt.disabled && setActive(i)}
                  onClick={() => choose(i)}
                  className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-normal normal-case disabled:cursor-not-allowed disabled:opacity-40 ${
                    isActive ? 'bg-mustard' : isSelected ? 'bg-mustard/30' : ''
                  } ${isSelected ? 'font-semibold' : ''}`}
                >
                  <span className="w-4 shrink-0 text-center" aria-hidden="true">
                    {isSelected ? '✓' : ''}
                  </span>
                  <span>{opt.label}</span>
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
