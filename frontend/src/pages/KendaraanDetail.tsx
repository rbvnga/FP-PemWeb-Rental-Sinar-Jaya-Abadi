import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ConfirmDialog from '../components/ConfirmDialog'
import DataTable from '../components/DataTable'
import type { Column } from '../components/DataTable'
import EmptyState from '../components/EmptyState'
import KendaraanFormModal from '../components/KendaraanFormModal'
import ErrorAlert from '../components/ErrorAlert'
import GambarKendaraan from '../components/GambarKendaraan'
import Loading from '../components/Loading'
import StatusBadge from '../components/StatusBadge'
import { useAuth } from '../context/AuthContext'
import { api, ApiError } from '../lib/api'
import { formatRupiah, formatTanggal } from '../lib/format'
import { daftarSpesifikasi } from '../lib/spesifikasi'
import type { DataResponse } from '../types'
import type {
  KendaraanDetail as KendaraanDetailData,
  RiwayatSewaKendaraan,
} from '../types/kendaraan'

const BACK_BUTTON =
  'inline-flex items-center gap-2 border-2 border-ink bg-paper px-4 py-1 font-display text-xl tracking-wide shadow-[3px_3px_0_0_var(--color-ink)] transition hover:-translate-y-0.5 hover:bg-mustard hover:shadow-[3px_3px_0_0_var(--color-racing)] active:translate-y-0 active:shadow-none'

export default function KendaraanDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'
  const navigate = useNavigate()

  const [data, setData] = useState<KendaraanDetailData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const [ubahOpen, setUbahOpen] = useState(false)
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
        const res = await api.get<DataResponse<KendaraanDetailData>>(
          `/kendaraan/${id}`
        )

        if (!cancelled) {
          setData(res.data)
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError
              ? err.message
              : 'Gagal memuat detail kendaraan.'
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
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

  if (error) {
    return (
      <div className="space-y-4">
        <ErrorAlert
          message={error}
          onRetry={() => setReloadKey((k) => k + 1)}
        />

        <Link to="/kendaraan" className={BACK_BUTTON}>
          ‹ Kembali ke kendaraan
        </Link>
      </div>
    )
  }

  if (!data) return null

  const terpakai = data.stokTotal - data.stokTersedia

  const persenTersedia =
    data.stokTotal > 0
      ? Math.round((data.stokTersedia / data.stokTotal) * 100)
      : 0

  const spesifikasi = daftarSpesifikasi(data)

  const riwayatColumns: Column<RiwayatSewaKendaraan>[] = [
    {
      header: 'Kode',
      render: (r) => (
        <Link
          to={`/penyewaan/${r.penyewaan.id}`}
          className="font-semibold text-racing hover:underline"
        >
          {r.penyewaan.kode}
        </Link>
      ),
    },
    {
      header: 'Pelanggan',
      render: (r) => r.penyewaan.pelanggan?.nama ?? '-',
    },
    {
      header: 'Tanggal',
      render: (r) =>
        `${formatTanggal(r.penyewaan.tanggalMulai)} – ${formatTanggal(
          r.penyewaan.tanggalSelesai
        )}`,
    },
    {
      header: 'Jumlah',
      render: (r) => `${r.jumlah} unit`,
    },
    {
      header: 'Harga/hari',
      render: (r) => formatRupiah(r.hargaPerHari),
    },
    {
      header: 'Status',
      render: (r) => <StatusBadge status={r.penyewaan.status} />,
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-3">
          <Link to="/kendaraan" className={BACK_BUTTON}>
            ‹ Kembali ke kendaraan
          </Link>

          <div>
            <h1 className="font-display text-5xl tracking-wide">
              {data.nama}
            </h1>

            <p className="text-steel">
              {data.merek} · {data.kategori?.nama ?? '-'} (
              {data.kategori?.jenis ?? '-'})
            </p>
          </div>
        </div>

        {isAdmin && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setUbahOpen(true)}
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

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <GambarKendaraan
          kendaraan={data}
          className="border-2 border-ink"
        />

        <section className="flex flex-col border-2 border-ink bg-paper shadow-[6px_6px_0_0_var(--color-mustard)]">
          <h2 className="bg-ink px-4 py-2 font-display text-3xl tracking-wide text-cream">
            Spesifikasi
          </h2>

          {spesifikasi.length === 0 ? (
            <p className="flex-1 p-4 text-steel">Spesifikasi belum diisi.</p>
          ) : (
            <dl className="flex flex-1 flex-col">
              {spesifikasi.map((item) => (
                <div
                  key={item.label}
                  className="flex flex-1 items-center justify-between gap-4 border-t-2 border-ink/15 px-4 py-2 first:border-t-0"
                >
                  <dt className="text-xs font-semibold uppercase tracking-wide text-steel">
                    {item.label}
                  </dt>
                  <dd className="font-display text-2xl tracking-wide">
                    {item.nilai}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="border-2 border-ink bg-paper p-4">
          <p className="text-xs font-semibold uppercase text-steel">
            Harga per hari
          </p>
          <p className="font-display text-3xl tracking-wide">
            {formatRupiah(data.hargaPerHari)}
          </p>
        </div>

        <div className="border-2 border-ink bg-paper p-4">
          <p className="text-xs font-semibold uppercase text-steel">
            Status
          </p>
          <p
            className={`font-display text-3xl tracking-wide ${data.aktif ? 'text-emerald-700' : 'text-racing'
              }`}
          >
            {data.aktif ? 'Aktif' : 'Nonaktif'}
          </p>
          {!data.aktif && (
            <p className="text-xs text-steel">
              Tidak bisa dipilih di pengajuan baru.
            </p>
          )}
        </div>

        <div className="border-2 border-ink bg-paper p-4">
          <p className="text-xs font-semibold uppercase text-steel">
            Stok tersedia / total
          </p>
          <p className="font-display text-3xl tracking-wide">
            {data.stokTersedia} / {data.stokTotal}
          </p>

          <div className="mt-2 h-3 border-2 border-ink bg-white">
            <div
              className="h-full bg-emerald-600"
              style={{ width: `${persenTersedia}%` }}
            />
          </div>

          <p className="mt-1 text-xs text-steel">
            {terpakai} unit sedang disewa
          </p>
        </div>
      </div>

      {isAdmin && (
        <section>
          <h2 className="mb-2 font-display text-3xl tracking-wide">
            Riwayat penyewaan
            {data.detail && data.detail.length > 0 && (
              <span className="ml-2 text-xl text-steel">
                ({data.detail.length})
              </span>
            )}
          </h2>

          {data.detail === undefined ? (
            <EmptyState
              title="Riwayat belum tersedia"
              message="Endpoint detail kendaraan belum menyertakan data riwayat penyewaan."
            />
          ) : data.detail.length === 0 ? (
            <EmptyState
              title="Belum pernah disewa"
              message="Kendaraan ini belum pernah masuk ke pengajuan sewa."
            />
          ) : (
            <>
              <DataTable
                columns={riwayatColumns}
                rows={data.detail}
                rowKey={(r) => r.id}
              />
              {data.detail.length >= 50 && (
                <p className="mt-2 text-xs text-steel">
                  Menampilkan 50 penyewaan terakhir.
                </p>
              )}
            </>
          )}
        </section>
      )}

      {ubahOpen && (
        <KendaraanFormModal
          id={id}
          onClose={() => setUbahOpen(false)}
          onSaved={() => {
            setUbahOpen(false)
            setReloadKey((k) => k + 1)
          }}
        />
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
                  Kendaraan ini masih memiliki riwayat penyewaan. Kamu bisa
                  menonaktifkannya melalui form ubah.
                </p>
              )}
            </>
          )
        }
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}