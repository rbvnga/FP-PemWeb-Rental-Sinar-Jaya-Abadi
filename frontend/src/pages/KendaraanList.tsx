import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ConfirmDialog from '../components/ConfirmDialog'
import DataTable from '../components/DataTable'
import type { Column } from '../components/DataTable'
import EmptyState from '../components/EmptyState'
import ErrorAlert from '../components/ErrorAlert'
import FilterBar, { filterInputClass } from '../components/FilterBar'
import KendaraanFormModal from '../components/KendaraanFormModal'
import Loading from '../components/Loading'
import Pagination from '../components/Pagination'
import Select from '../components/Select'
import { useAuth } from '../context/AuthContext'
import { useDebounce } from '../hooks/useDebounce'
import { api, ApiError, buildQuery } from '../lib/api'
import { formatRupiah } from '../lib/format'
import type { JenisKendaraan, Kendaraan, Meta } from '../types'
import type { OpsiKategori, PagedResponse } from '../types/kendaraan'

const LIMIT = 10

// Pilihan urutan: nilai "kolom:arah" dipecah saat dikirim ke backend
const SORT_OPTIONS = [
  { value: 'nama:asc', label: 'Nama A–Z' },
  { value: 'hargaPerHari:asc', label: 'Harga termurah' },
  { value: 'hargaPerHari:desc', label: 'Harga termahal' },
  { value: 'stokTersedia:desc', label: 'Stok tersedia terbanyak' },
  { value: 'stokTersedia:asc', label: 'Stok tersedia tersedikit' },
  { value: 'stokTotal:desc', label: 'Stok total terbanyak' },
]

export default function KendaraanList() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'
  const navigate = useNavigate()

  // Filter
  const [q, setQ] = useState('')
  const [kategoriId, setKategoriId] = useState('')
  const [jenis, setJenis] = useState<JenisKendaraan | ''>('')
  const [sortValue, setSortValue] = useState(SORT_OPTIONS[0].value)
  const [page, setPage] = useState(1)
  const debouncedQ = useDebounce(q, 400)

  // Data
  const [rows, setRows] = useState<Kendaraan[]>([])
  const [meta, setMeta] = useState<Meta>({ page: 1, limit: LIMIT, total: 0, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [kategoriOpsi, setKategoriOpsi] = useState<OpsiKategori[]>([])

  // Form tambah / ubah (modal): null = tertutup, 'baru' = tambah, angka = id yang diubah
  const [formTarget, setFormTarget] = useState<'baru' | number | null>(null)
  const [flash, setFlash] = useState('')

  // Hapus
  const [target, setTarget] = useState<Kendaraan | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [deleteConflict, setDeleteConflict] = useState(false)

  // Dropdown kategori dari /api/opsi/kategori
  useEffect(() => {
    api
      .get<{ data: OpsiKategori[] }>('/opsi/kategori')
      .then((res) => setKategoriOpsi(res.data))
      .catch(() => setKategoriOpsi([]))
  }, [])

  // Ambil daftar kendaraan; pencarian, filter, urutan, dan paginasi diproses di backend
  useEffect(() => {
    let cancelled = false
    const [sort, order] = sortValue.split(':')

    async function load() {
      setLoading(true)
      setError('')
      try {
        const res = await api.get<PagedResponse<Kendaraan>>(
          `/kendaraan${buildQuery({
            q: debouncedQ.trim(),
            kategoriId,
            jenis,
            sort,
            order,
            page,
            limit: LIMIT,
          })}`,
        )
        if (cancelled) return
        setRows(res.data)
        setMeta(res.meta ?? res.pagination ?? { page, limit: LIMIT, total: res.data.length, totalPages: 1 })
      } catch (err) {
        if (!cancelled) setError(err instanceof ApiError ? err.message : 'Gagal memuat data kendaraan.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [debouncedQ, kategoriId, jenis, sortValue, page, reloadKey])

  // Setiap filter berubah, halaman kembali ke 1
  function resetFilter() {
    setQ('')
    setKategoriId('')
    setJenis('')
    setSortValue(SORT_OPTIONS[0].value)
    setPage(1)
  }

  function openDelete(row: Kendaraan) {
    setTarget(row)
    setDeleteError('')
    setDeleteConflict(false)
  }

  async function handleDelete() {
    if (!target) return
    setDeleting(true)
    setDeleteError('')
    try {
      await api.delete(`/kendaraan/${target.id}`)
      setTarget(null)
      setReloadKey((k) => k + 1)
    } catch (err) {
      if (err instanceof ApiError) {
        setDeleteError(err.message) // pesan backend ditampilkan apa adanya
        setDeleteConflict(err.status === 409)
      } else {
        setDeleteError('Gagal menghapus kendaraan.')
      }
    } finally {
      setDeleting(false)
    }
  }

  const columns: Column<Kendaraan>[] = [
        {
      header: 'Kendaraan',
      render: (k) => (
        <div>
          <p className="font-semibold">{k.nama}</p>
          <p className="text-xs text-steel">{k.merek}</p>
        </div>
      ),
    },
    {
      header: 'Kategori',
      render: (k) => (
        <span>
          {k.kategori?.nama ?? '-'}{' '}
          {k.kategori && <span className="text-xs text-steel">({k.kategori.jenis})</span>}
        </span>
      ),
    },
    { header: 'Harga/hari', render: (k) => formatRupiah(k.hargaPerHari) },
    {
      header: 'Stok',
      render: (k) => (
        <span className={k.stokTersedia === 0 ? 'font-semibold text-racing' : ''}>
          {k.stokTersedia} / {k.stokTotal}
        </span>
      ),
    },
    {
      header: 'Status',
      render: (k) =>
        k.aktif ? (
          <span className="text-xs font-semibold uppercase text-emerald-700">Aktif</span>
        ) : (
          <span className="text-xs font-semibold uppercase text-racing">Nonaktif</span>
        ),
    },
  ]

  if (isAdmin) {
    columns.push({
      header: 'Aksi',
      render: (k) => (
        <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => setFormTarget(k.id)}
            className="border-2 border-ink px-2 py-0.5 text-xs font-semibold hover:bg-mustard"
          >
            Ubah
          </button>
          <button
            type="button"
            onClick={() => openDelete(k)}
            className="border-2 border-racing px-2 py-0.5 text-xs font-semibold text-racing hover:bg-racing hover:text-cream"
          >
            Hapus
          </button>
        </div>
      ),
    })
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-5xl tracking-wide">Kendaraan</h1>
          <div className="mt-1 h-1.5 w-24 bg-mustard" />
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={() => setFormTarget('baru')}
            className="border-2 border-ink bg-racing px-4 py-2 font-display text-xl tracking-wide text-cream shadow-[4px_4px_0_0_var(--color-ink)] hover:bg-flame"
          >
            + Tambah kendaraan
          </button>
        )}
      </div>

      {flash && (
        <p
          role="status"
          className="mb-4 border-2 border-emerald-700 bg-emerald-100 px-3 py-2 text-sm font-semibold text-emerald-800"
        >
          {flash}
        </p>
      )}

      <FilterBar onReset={resetFilter}>
        <label className="flex min-w-48 flex-1 flex-col text-xs font-semibold uppercase">
          Cari nama / merek
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setPage(1)
            }}
            placeholder="contoh: Vario, Toyota"
            className={`${filterInputClass} mt-1 font-normal normal-case`}
          />
        </label>
        <label className="flex flex-col text-xs font-semibold uppercase">
          Kategori
          <Select
            className="mt-1 min-w-48"
            value={kategoriId}
            onChange={(v) => {
              setKategoriId(v)
              setPage(1)
            }}
            options={[
              { value: '', label: 'Semua kategori' },
              ...kategoriOpsi.map((k) => ({ value: String(k.id), label: k.nama })),
            ]}
          />
        </label>
        <label className="flex flex-col text-xs font-semibold uppercase">
          Jenis
          <Select
            className="mt-1 min-w-40"
            value={jenis}
            onChange={(v) => {
              setJenis(v as JenisKendaraan | '')
              setPage(1)
            }}
            options={[
              { value: '', label: 'Semua jenis' },
              { value: 'MOTOR', label: 'Motor' },
              { value: 'MOBIL', label: 'Mobil' },
            ]}
          />
        </label>
        <label className="flex flex-col text-xs font-semibold uppercase">
          Urutkan
          <Select
            className="mt-1 min-w-56"
            value={sortValue}
            onChange={(v) => {
              setSortValue(v)
              setPage(1)
            }}
            options={SORT_OPTIONS}
          />
        </label>
      </FilterBar>

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorAlert message={error} onRetry={() => setReloadKey((k) => k + 1)} />
      ) : rows.length === 0 ? (
        <EmptyState
          title="Kendaraan tidak ditemukan"
          message="Tidak ada kendaraan yang cocok dengan pencarian atau filter. Coba ubah kata kunci atau reset filter."
        />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={rows}
            rowKey={(k) => k.id}
            onRowClick={(k) => navigate(`/kendaraan/${k.id}`)}
          />
          <Pagination page={meta.page} totalPages={meta.totalPages} total={meta.total} onChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={target !== null}
        title="Hapus kendaraan?"
        message={
          <>
            Kendaraan <strong>{target?.nama}</strong> akan dihapus permanen.
          </>
        }
        confirmLabel="Hapus"
        danger
        loading={deleting}
        error={
          deleteError && (
            <>
              <p>{deleteError}</p>
              {deleteConflict && target && (
                <p className="mt-1 text-ink">
                  Saran: nonaktifkan kendaraan ini lewat{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setFormTarget(target.id)
                      setTarget(null)
                    }}
                    className="font-semibold underline"
                  >
                    form ubah
                  </button>{' '}
                  agar tidak bisa disewa lagi tanpa menghapus riwayatnya.
                </p>
              )}
            </>
          )
        }
        onConfirm={handleDelete}
        onCancel={() => setTarget(null)}
      />

      {formTarget !== null && (
        <KendaraanFormModal
          id={formTarget === 'baru' ? undefined : formTarget}
          onClose={() => setFormTarget(null)}
          onSaved={(message) => {
            setFormTarget(null)
            setFlash(message)
            setReloadKey((k) => k + 1)
          }}
        />
      )}
    </div>
  )
}