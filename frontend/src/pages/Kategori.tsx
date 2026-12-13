import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ApiError, api } from '../lib/api'
import type { DataResponse, Kategori } from '../types'

export default function KategoriPage() {
  const location = useLocation()
  const flash = (location.state as { message?: string } | null)?.message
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

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-display text-lg tracking-widest text-racing">
            MASTER DATA
          </p>
          <h1 className="font-display text-5xl tracking-wide">
            Kategori Kendaraan
          </h1>
          <p className="mt-1 text-sm text-steel">
            Kelola kategori motor dan mobil yang tersedia.
          </p>
        </div>

        <div className="flex flex-col items-end gap-3">
        <p className="font-display text-lg tracking-widest text-racing">
            TOTAL: {kategori.length} KATEGORI
        </p>

        <Link
            to="/kategori/baru"
            className="border-2 border-ink bg-racing px-5 py-2 font-display text-xl tracking-wide text-cream shadow-[4px_4px_0_0_var(--color-ink)] hover:bg-flame"
        >
            + Tambah Kategori
        </Link>
        </div>
      </div>

      {flash && (
        <p
          role="status"
          className="border-2 border-ink bg-mustard/30 px-4 py-3 text-sm"
        >
          {flash}
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="border-2 border-racing bg-racing/10 px-4 py-3 text-sm text-racing"
        >
          {error}
        </p>
      )}

      <div className="overflow-x-auto border-2 border-ink bg-white shadow-[5px_5px_0_0_var(--color-ink)]">
        <table className="w-full text-left text-sm">
          <thead className="bg-ink text-cream">
            <tr>
              <th className="px-4 py-3">No.</th>
              <th className="px-4 py-3">Nama Kategori</th>
              <th className="px-4 py-3">Jenis</th>
              <th className="px-4 py-3">Jumlah Kendaraan</th>
              <th className="px-4 py-3 text-center">Aksi</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center">
                  Memuat data kategori...
                </td>
              </tr>
            ) : kategori.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-steel"
                >
                  Belum ada kategori.
                </td>
              </tr>
            ) : (
              kategori.map((item, index) => (
                <tr
                  key={item.id}
                  className="border-t border-slate-200 hover:bg-cream/60"
                >
                  <td className="px-4 py-3">{index + 1}</td>

                  <td className="px-4 py-3 font-semibold">
                    {item.nama}
                  </td>

                  <td className="px-4 py-3">
                    <span className="border border-ink px-2 py-1 text-xs font-bold">
                      {item.jenis}
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    {item._count?.kendaraan ?? 0} kendaraan
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex justify-center gap-2">
                      <Link
                        to={`/kategori/${item.id}/edit`}
                        className="border border-ink bg-mustard px-3 py-1 font-semibold hover:bg-amber-300"
                      >
                        Edit
                      </Link>

                      <button
                        type="button"
                        disabled={deletingId === item.id}
                        onClick={() => void handleDelete(item)}
                        className="border border-ink bg-racing px-3 py-1 font-semibold text-white hover:bg-flame disabled:opacity-50"
                      >
                        {deletingId === item.id ? 'Menghapus...' : 'Hapus'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

    </section>
  )
}