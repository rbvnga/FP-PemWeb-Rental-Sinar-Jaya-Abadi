import type { ReactNode } from 'react'

interface FilterBarProps {
  children: ReactNode
  onReset?: () => void
}

// Wadah untuk kolom pencarian, dropdown filter, dan pengurutan
export default function FilterBar({ children, onReset }: FilterBarProps) {
  return (
    <div className="mb-4 flex flex-wrap items-end gap-3 border-2 border-ink bg-paper p-3">
      {children}
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="border-2 border-ink px-3 py-2 font-display text-lg tracking-wide hover:bg-mustard"
        >
          Reset
        </button>
      )}
    </div>
  )
}

// Kelas bersama agar input dan select di FilterBar seragam
export const filterInputClass =
  'border-2 border-ink bg-white px-3 py-2 text-sm focus:outline-none focus:ring-4 focus:ring-mustard'