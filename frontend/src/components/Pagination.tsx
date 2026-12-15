interface PaginationProps {
  page: number
  totalPages: number
  total?: number
  /** Matikan jika total sudah ditampilkan di tempat lain (mis. di atas tabel). */
  showTotal?: boolean
  onChange: (page: number) => void
}

export default function Pagination({ page, totalPages, total = 0, showTotal = true, onChange }: PaginationProps) {
  const lastPage = Math.max(totalPages, 1)
  const btn =
    'border-2 border-ink bg-paper px-3 py-1 font-display text-lg tracking-wide hover:bg-mustard disabled:cursor-not-allowed disabled:opacity-40'

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
      <span>
        {showTotal && (
          <>
            Total <strong>{total}</strong> data ·{' '}
          </>
        )}
        Halaman <strong>{page}</strong> dari <strong>{lastPage}</strong>
      </span>
      <div className="flex gap-2">
        <button type="button" className={btn} disabled={page <= 1} onClick={() => onChange(page - 1)}>
          ‹ Sebelumnya
        </button>
        <button type="button" className={btn} disabled={page >= lastPage} onClick={() => onChange(page + 1)}>
          Berikutnya ›
        </button>
      </div>
    </div>
  )
}
