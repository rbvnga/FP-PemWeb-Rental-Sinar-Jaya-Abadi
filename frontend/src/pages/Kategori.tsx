
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import DataTable from '../components/DataTable'
import type { Column } from '../components/DataTable'
import EmptyState from '../components/EmptyState'
import Loading from '../components/Loading'
import { ApiError, api } from '../lib/api'
import type { DataResponse, Kategori } from '../types'

export default function KategoriPage() {
  const [kategori, setKategori] = useState<Kategori[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const loadKategori = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get<DataResponse<Kategori[]>>('/kategori')
      setKategori(response.data)
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Gagal mengambil data kategori.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadKategori()
  }, [loadKategori])

  async function handleDelete(item: Kategori) {
    const confirmed = window.confirm(
      `Yakin ingin menghapus kategori "${item.nama}"?`,
    )

    if (!confirmed) return

    setDeletingId(item.id)
    setError('')

    try {
      await api.delete(`/kategori/${item.id}`)
      await loadKategori()
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Gagal menghapus kategori.',
      )
    } finally {
      setDeletingId(null)
    }
  }

  const columns: Column<Kategori>[] = [
    {
      header: 'No.',
      render: (item) => kategori.indexOf(item) + 1,
    },
    {
      header: 'Nama Kategori',
      render: (item) => <span className="font-semibold">{item.nama}</span>,
    },
    {
      header: 'Jenis',
      render: (item) => (
        <span className="text-xs font-semibold uppercase">
          {item.jenis}
        </span>
      ),
    },
    {
      header: 'Jumlah Kendaraan',
      render: (item) => `${item._count?.kendaraan ?? 0} kendaraan`,
    },
    {
      header: 'Aksi',
      render: (item) => (
        <div className="flex gap-2">
          <Link
            to={`/kategori/${item.id}/edit`}
            className="border-2 border-ink px-2 py-0.5 text-xs font-semibold hover:bg-mustard"
          >
            Ubah
          </Link>

          <button
            type="button"
            disabled={deletingId === item.id}
            onClick={() => void handleDelete(item)}
            className="border-2 border-racing px-2 py-0.5 text-xs font-semibold text-racing hover:bg-racing hover:text-cream disabled:opacity-50"
          >
            {deletingId === item.id ? 'Menghapus...' : 'Hapus'}
          </button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-5xl tracking-wide">
            Kategori Kendaraan
          </h1>
          <div className="mt-1 h-1.5 w-24 bg-mustard" />
        </div>

        <div className="flex flex-col items-end gap-3">
          <p className="font-display text-lg tracking-widest text-racing">
            TOTAL: {kategori.length} KATEGORI
          </p>

          <Link
            to="/kategori/baru"
            className="border-2 border-ink bg-racing px-4 py-2 font-display text-xl tracking-wide text-cream shadow-[4px_4px_0_0_var(--color-ink)] hover:bg-flame"
          >
            + Tambah kategori
          </Link>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mb-4 border-2 border-racing bg-racing/10 px-4 py-3 text-sm text-racing"
        >
          {error}
        </p>
      )}

      {loading ? (
        <Loading />
      ) : kategori.length === 0 ? (
        <EmptyState
          title="Kategori tidak ditemukan"
          message="Belum ada kategori kendaraan yang tersedia."
        />
      ) : (
        <DataTable
          columns={columns}
          rows={kategori}
          rowKey={(item) => item.id}
        />
      )}
    </div>
  )
}
