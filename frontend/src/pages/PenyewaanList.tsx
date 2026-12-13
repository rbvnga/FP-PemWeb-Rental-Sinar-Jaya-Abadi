import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import DataTable from '../components/DataTable'
import type { Column } from '../components/DataTable'
import EmptyState from '../components/EmptyState'
import ErrorAlert from '../components/ErrorAlert'
import FilterBar, { filterInputClass } from '../components/FilterBar'
import Loading from '../components/Loading'
import Pagination from '../components/Pagination'
import StatusBadge from '../components/StatusBadge'
import { useDebounce } from '../hooks/useDebounce'
import { api, ApiError, buildQuery } from '../lib/api'
import { formatRupiah, formatTanggal } from '../lib/format'
import type { ListResponse, Meta, Rental, StatusSewa } from '../types'

const LIMIT = 10

const STATUS_OPTIONS: { value: '' | StatusSewa; label: string }[] = [
  { value: '', label: 'Semua status' },
  { value: 'DIAJUKAN', label: 'Diajukan' },
  { value: 'DISETUJUI', label: 'Disetujui' },
  { value: 'BERJALAN', label: 'Berjalan' },
  { value: 'DIKEMBALIKAN', label: 'Dikembalikan' },
  { value: 'DITOLAK', label: 'Ditolak' },
  { value: 'DIBATALKAN', label: 'Dibatalkan' },
]

export default function PenyewaanList() {
  const navigate = useNavigate()

  const [q, setQ] = useState('')
  const [status, setStatus] = useState<'' | StatusSewa>('')
  const [page, setPage] = useState(1)
  const debouncedQ = useDebounce(q, 400)

  const [rows, setRows] = useState<Rental[]>([])
  const [meta, setMeta] = useState<Meta>({ page: 1, limit: LIMIT, total: 0, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError('')
      try {
        const res = await api.get<ListResponse<Rental>>(
          `/penyewaan${buildQuery({
            q: debouncedQ.trim(),
            status,
            page,
            limit: LIMIT,
          })}`,
        )
        if (cancelled) return
        setRows(res.data)
        setMeta(res.meta)
      } catch (err) {
        if (!cancelled) setError(err instanceof ApiError ? err.message : 'Gagal memuat data penyewaan.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [debouncedQ, status, page, reloadKey])

  function resetFilter() {
    setQ('')
    setStatus('')
    setPage(1)
  }

  const columns: Column<Rental>[] = [
    {
      header: 'Kode',
      render: (r) => (
        <Link to={`/penyewaan/${r.id}`} className="font-semibold text-racing hover:underline">
          {r.kode}
        </Link>
      ),
    },
    {
      header: 'Pelanggan',
      render: (r) => (
        <div>
          <p className="font-semibold">{r.pelanggan?.nama ?? '-'}</p>
          <p className="text-xs text-steel">{r.pelanggan?.noHp ?? '-'}</p>
        </div>
      ),
    },
    {
      header: 'Tanggal sewa',
      render: (r) => (
        <span>
          {formatTanggal(r.tanggalMulai)} — {formatTanggal(r.tanggalSelesai)}
        </span>
      ),
    },
    { header: 'Total', render: (r) => formatRupiah(r.totalBiaya) },
    { header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      header: 'Diajukan',
      render: (r) => <span className="text-xs text-steel">{formatTanggal(r.createdAt)}</span>,
    },
  ]

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-5xl tracking-wide">Penyewaan</h1>
          <div className="mt-1 h-1.5 w-24 bg-mustard" />
        </div>
        <Link
          to="/penyewaan/baru"
          className="border-2 border-ink bg-racing px-4 py-2 font-display text-xl tracking-wide text-cream shadow-[4px_4px_0_0_var(--color-ink)] hover:bg-flame"
        >
          + Ajukan penyewaan
        </Link>
      </div>

      <FilterBar onReset={resetFilter}>
        <label className="flex min-w-48 flex-1 flex-col text-xs font-semibold uppercase">
          Cari kode / pelanggan
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setPage(1)
            }}
            placeholder="contoh: RNT-2026, Budi"
            className={`${filterInputClass} mt-1 font-normal normal-case`}
          />
        </label>

        <label className="flex flex-col text-xs font-semibold uppercase">
          Status
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as '' | StatusSewa)
              setPage(1)
            }}
            className={`${filterInputClass} mt-1 font-normal normal-case`}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value || 'all'} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </FilterBar>

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorAlert message={error} onRetry={() => setReloadKey((k) => k + 1)} />
      ) : rows.length === 0 ? (
        <EmptyState
          title="Belum ada penyewaan"
          message="Tidak ada penyewaan yang cocok dengan pencarian atau filter. Coba ubah kata kunci atau reset filter."
        />
      ) : (
        <>
          <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} onRowClick={(r) => navigate(`/penyewaan/${r.id}`)} />
          <Pagination page={meta.page} totalPages={meta.totalPages} total={meta.total} onChange={setPage} />
        </>
      )}
    </div>
  )
}
