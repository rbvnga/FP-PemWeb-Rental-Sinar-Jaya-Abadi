import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import ConfirmDialog from '../components/ConfirmDialog'
import DataTable from '../components/DataTable'
import type { Column } from '../components/DataTable'
import EmptyState from '../components/EmptyState'
import ErrorAlert from '../components/ErrorAlert'
import KendaraanFormModal from '../components/KendaraanFormModal'
import Loading from '../components/Loading'
import StatusBadge from '../components/StatusBadge'
import { useAuth } from '../context/AuthContext'
import { api, ApiError } from '../lib/api'
import { formatRupiah, formatTanggal } from '../lib/format'
import type { DataResponse } from '../types'
import type { KendaraanDetail as KendaraanDetailData, RiwayatSewaKendaraan } from '../types/kendaraan'

export default function KendaraanDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'
  const navigate = useNavigate()
  const location = useLocation()
  const [flash, setFlash] = useState((location.state as { flash?: string } | null)?.flash ?? '')
  const [editOpen, setEditOpen] = useState(false)

  const [data, setData] = useState<KendaraanDetailData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [deleteConflict, setDeleteConflict] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError('')
      try {
        const res = await api.get<DataResponse<KendaraanDetailData>>(`/kendaraan/${id}`)
        if (!cancelled) setData(res.data)
      } catch (err) {
        if (!cancelled) setError(err instanceof ApiError ? err.message : 'Gagal memuat detail kendaraan.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [id, reloadKey])

  async function handleDelete() {
    setDeleting(true)
    setDeleteError('')
    try {
      await api.delete(`/kendaraan/${id}`)
      navigate('/kendaraan', { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        setDeleteError(err.message)
        setDeleteConflict(err.status === 409)
      } else {
        setDeleteError('Gagal menghapus kendaraan.')
      }
    } finally {
      setDeleting(false)
    }
  }

  if (loading) return <Loading />
  if (error) return <ErrorAlert message={error} onRetry={() => setReloadKey((k) => k + 1)} />
  if (!data) return null

  const terpakai = data.stokTotal - data.stokTersedia
  const persenTersedia = data.stokTotal > 0 ? Math.round((data.stokTersedia / data.stokTotal) * 100) : 0

  const riwayatColumns: Column<RiwayatSewaKendaraan>[] = [
    {
      header: 'Kode',
      render: (r) => (
        <Link to={`/penyewaan/${r.penyewaan.id}`} className="font-semibold text-racing hover:underline">
          {r.penyewaan.kode}
        </Link>
      ),
    },
    { header: 'Pelanggan', render: (r) => r.penyewaan.pelanggan?.nama ?? '-' },
    {
      header: 'Tanggal',
      render: (r) => `${formatTanggal(r.penyewaan.tanggalMulai)} – ${formatTanggal(r.penyewaan.tanggalSelesai)}`,
    },
    { header: 'Jumlah', render: (r) => `${r.jumlah} unit` },
    { header: 'Harga/hari', render: (r) => formatRupiah(r.hargaPerHari) },
    { header: 'Status', render: (r) => <StatusBadge status={r.penyewaan.status} /> },
  ]

  return (
    <div className="space-y-6">
      {flash && (
        <p role="status" className="border-2 border-emerald-700 bg-emerald-100 px-3 py-2 text-sm font-semibold text-emerald-800">
          {flash}
        </p>
      )}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link to="/kendaraan" className="text-sm font-semibold text-steel hover:underline">
            ‹ Kembali ke daftar
          </Link>
          <h1 className="font-display text-5xl tracking-wide">{data.nama}</h1>
          <p className="text-steel">
            {data.merek} · {data.kategori?.nama ?? '-'} ({data.kategori?.jenis ?? '-'})
          </p>
        </div>
        {isAdmin && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="border-2 border-ink bg-mustard px-4 py-1 font-display text-xl tracking-wide hover:bg-flame"
            >
              Ubah
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmOpen(true)
                setDeleteError('')
                setDeleteConflict(false)
              }}
              className="border-2 border-ink bg-racing px-4 py-1 font-display text-xl tracking-wide text-cream hover:bg-flame"
            >
              Hapus
            </button>
          </div>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="border-2 border-ink bg-paper p-4">
          <p className="text-xs font-semibold uppercase text-steel">Harga per hari</p>
          <p className="font-display text-3xl tracking-wide">{formatRupiah(data.hargaPerHari)}</p>
        </div>
        <div className="border-2 border-ink bg-paper p-4">
          <p className="text-xs font-semibold uppercase text-steel">Status</p>
          <p className={`font-display text-3xl tracking-wide ${data.aktif ? 'text-emerald-700' : 'text-racing'}`}>
            {data.aktif ? 'Aktif' : 'Nonaktif'}
          </p>
          {!data.aktif && <p className="text-xs text-steel">Tidak bisa dipilih di pengajuan baru.</p>}
        </div>
        <div className="border-2 border-ink bg-paper p-4">
          <p className="text-xs font-semibold uppercase text-steel">Stok tersedia / total</p>
          <p className="font-display text-3xl tracking-wide">
            {data.stokTersedia} / {data.stokTotal}
          </p>
          <div className="mt-2 h-3 border-2 border-ink bg-white">
            <div className="h-full bg-emerald-600" style={{ width: `${persenTersedia}%` }} />
          </div>
          <p className="mt-1 text-xs text-steel">{terpakai} unit sedang disewa</p>
        </div>
      </div>

      {isAdmin && (
        <section>
          <h2 className="mb-2 font-display text-3xl tracking-wide">Riwayat penyewaan</h2>
          {data.detail === undefined ? (
            <EmptyState
              title="Riwayat belum tersedia"
              message="Endpoint detail kendaraan belum menyertakan data riwayat penyewaan."
            />
          ) : data.detail.length === 0 ? (
            <EmptyState title="Belum pernah disewa" message="Kendaraan ini belum pernah masuk ke pengajuan sewa." />
          ) : (
            <DataTable columns={riwayatColumns} rows={data.detail} rowKey={(r) => r.id} />
          )}
        </section>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="Hapus kendaraan?"
        message={
          <>
            Kendaraan <strong>{data.nama}</strong> akan dihapus permanen.
          </>
        }
        confirmLabel="Hapus"
        danger
        loading={deleting}
        error={
          deleteError && (
            <>
              <p>{deleteError}</p>
              {deleteConflict && (
                <p className="mt-1 text-ink">
                  Saran: nonaktifkan kendaraan ini lewat{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmOpen(false)
                      setEditOpen(true)
                    }}
                    className="font-semibold underline"
                  >
                    form ubah
                  </button>
                  .
                </p>
              )}
            </>
          )
        }
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />

      {editOpen && (
        <KendaraanFormModal
          id={data.id}
          onClose={() => setEditOpen(false)}
          onSaved={(message) => {
            setEditOpen(false)
            setFlash(message)
            setReloadKey((k) => k + 1)
          }}
        />
      )}
    </div>
  )
}