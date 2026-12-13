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
import type { ListResponse, Meta, Penyewaan, StatusSewa } from '../types'

const LIMIT = 10

const STATUS_OPTIONS: { value: StatusSewa; label: string }[] = [
  { value: 'DIAJUKAN', label: 'Diajukan' },
  { value: 'DISETUJUI', label: 'Disetujui' },
  { value: 'BERJALAN', label: 'Berjalan' },
  { value: 'DIKEMBALIKAN', label: 'Dikembalikan' },
  { value: 'DITOLAK', label: 'Ditolak' },
  { value: 'DIBATALKAN', label: 'Dibatalkan' },
]

const SORT_OPTIONS = [
  { value: 'createdAt:desc', label: 'Terbaru dibuat' },
  { value: 'tanggalMulai:asc', label: 'Tanggal mulai terdekat' },
  { value: 'tanggalMulai:desc', label: 'Tanggal mulai terjauh' },
  { value: 'totalBiaya:desc', label: 'Total terbesar' },
  { value: 'totalBiaya:asc', label: 'Total terkecil' },
  { value: 'kode:asc', label: 'Kode A–Z' },
]

export default function PenyewaanList() {
  const navigate = useNavigate()

  // Filter
  const [q, setQ] = useState('')
  const [status, setStatus] = useState<StatusSewa | ''>('')
  const [dari, setDari] = useState('')
  const [sampai, setSampai] = useState('')
  const [sortValue, setSortValue] = useState(SORT_OPTIONS[0].value)
  const [page, setPage] = useState(1)
  const debouncedQ = useDebounce(q, 400)

  // Data
  const [rows, setRows] = useState<Penyewaan[]>([])
  const [meta, setMeta] = useState<Meta>({ page: 1, limit: LIMIT, total: 0, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

    useEffect(() => {
    let cancelled = false
    const [sort, order] = sortValue.split(':')

    async function load() {
      setLoading(true)
      setError('')
      try {
        const res = await api.get<ListResponse<Penyewaan>>(
          `/penyewaan${buildQuery({
            q: debouncedQ.trim(),
            status,
            dari,
            sampai,
            sort,
            order,
            page,
            limit: LIMIT,
          })}`,
        )
        if (cancelled) return
        setRows(res.data)
        setMeta(res.meta)
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : 'Gagal memuat data penyewaan.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [debouncedQ, status, dari, sampai, sortValue, page, reloadKey])
    function resetFilter() {
    setQ('')
    setStatus('')
    setDari('')
    setSampai('')
    setSortValue(SORT_OPTIONS[0].value)
    setPage(1)
  }

  const hasFilter = q !== '' || status !== '' || dari !== '' || sampai !== ''

  const columns: Column<Penyewaan>[] = [
    { header: 'Kode', render: (p) => <span className="font-semibold">{p.kode}</span> },
    { header: 'Pelanggan', render: (p) => p.pelanggan?.nama ?? '-' },
    {
      header: 'Tanggal',
      render: (p) => (
        <span className="whitespace-nowrap">
          {formatTanggal(p.tanggalMulai)} – {formatTanggal(p.tanggalSelesai)}
        </span>
      ),
    },
    {
      header: 'Item',
      render: (p) => (
        <span className="text-xs">
          {p.detail && p.detail.length > 0
            ? p.detail.map((d) => `${d.jumlah}× ${d.kendaraan?.nama ?? 'Kendaraan'}`).join(', ')
            : '-'}
        </span>
      ),
    },
    {
      header: 'Total',
      render: (p) => (
        <div>
          <p>{formatRupiah(p.totalBiaya)}</p>
          {p.denda > 0 && <p className="text-xs text-racing">+ denda {formatRupiah(p.denda)}</p>}
        </div>
      ),
    },
    { header: 'Status', render: (p) => <StatusBadge status={p.status} /> },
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
          + Ajukan sewa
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
            placeholder="contoh: RNT-SEED, Budi"
            className={`${filterInputClass} mt-1 font-normal normal-case`}
          />
        </label>
        <label className="flex flex-col text-xs font-semibold uppercase">
          Status
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as StatusSewa | '')
              setPage(1)
            }}
            className={`${filterInputClass} mt-1 font-normal normal-case`}
          >
            <option value="">Semua status</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col text-xs font-semibold uppercase">
          Mulai dari
          <input
            type="date"
            value={dari}
            onChange={(e) => {
              setDari(e.target.value)
              setPage(1)
            }}
            className={`${filterInputClass} mt-1 font-normal`}
          />
        </label>
        <label className="flex flex-col text-xs font-semibold uppercase">
          Sampai
          <input
            type="date"
            value={sampai}
            onChange={(e) => {
              setSampai(e.target.value)
              setPage(1)
            }}
            className={`${filterInputClass} mt-1 font-normal`}
          />
        </label>
        <label className="flex flex-col text-xs font-semibold uppercase">
          Urutkan
          <select
            value={sortValue}
            onChange={(e) => {
              setSortValue(e.target.value)
              setPage(1)
            }}
            className={`${filterInputClass} mt-1 font-normal normal-case`}
          >
            {SORT_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </FilterBar>
            {loading ? (
        <Loading text="Memuat penyewaan..." />
      ) : error ? (
        <ErrorAlert message={error} onRetry={() => setReloadKey((k) => k + 1)} />
      ) : rows.length === 0 ? (
        <EmptyState
          title="Belum ada penyewaan"
          message={
            hasFilter
              ? 'Tidak ada penyewaan yang cocok dengan filter. Coba ubah atau reset filter.'
              : 'Belum ada pengajuan sewa. Klik "Ajukan sewa" untuk membuat yang pertama.'
          }
        />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={rows}
            rowKey={(p) => p.id}
            onRowClick={(p) => navigate(`/penyewaan/${p.id}`)}
          />
          <Pagination
            page={meta.page}
            totalPages={meta.totalPages}
            total={meta.total}
            onChange={setPage}
          />
        </>
      )}
    </div>
  )
}