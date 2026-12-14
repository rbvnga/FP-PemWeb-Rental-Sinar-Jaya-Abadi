
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { api, ApiError } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import RentalActions from '../components/rental/RentalActions'
import type { RentalActionKey } from '../components/rental/RentalActions'

import type {
  DataResponse,
  Rental,
  RentalStatus,
} from '../types'

const STATUS_LABEL: Record<RentalStatus, string> = {
  DIAJUKAN: 'Menunggu Persetujuan',
  DISETUJUI: 'Disetujui',
  BERJALAN: 'Sedang Berjalan',
  DIKEMBALIKAN: 'Selesai',
  DITOLAK: 'Ditolak',
  DIBATALKAN: 'Dibatalkan',
}

function formatDate(value: string | null) {
  if (!value) return '-'

  return new Date(value).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value)
}

export default function RentalDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [rental, setRental] = useState<Rental | null>(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const isAdmin = user?.role === 'ADMIN'

  const refetchRental = useCallback(async () => {
    if (!id) return

    try {
      const response = await api.get<DataResponse<Rental>>(`/penyewaan/${id}`)
      setRental(response.data)
    } catch (err) {
      setNotice({
        type: 'error',
        text:
          err instanceof ApiError
            ? err.message
            : 'Gagal memuat ulang detail penyewaan.',
      })
    }
  }, [id])

  useEffect(() => {
    if (!id) return

    let cancelled = false

    api
      .get<DataResponse<Rental>>(`/penyewaan/${id}`)
      .then((response) => {
        if (!cancelled) setRental(response.data)
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof ApiError
              ? err.message
              : 'Gagal mengambil detail penyewaan.',
          )
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [id])

  async function handleAction(
    action: RentalActionKey,
    body?: Record<string, string>,
  ): Promise<string | null> {
    try {
      setActionLoading(true)
      setNotice(null)

      if (action === 'hapus') {
        await api.delete(`/penyewaan/${id}`)
        navigate('/penyewaan', { replace: true })
        return null
      }

      const response = await api.patch<DataResponse<Rental>>(
        `/penyewaan/${id}/${action}`,
        body,
      )

      await refetchRental()

      setNotice({
        type: 'success',
        text:
          action === 'kembalikan'
            ? `Kendaraan dikembalikan. Denda: ${formatCurrency(response.data.denda)}.`
            : 'Aksi berhasil dilakukan.',
      })

      return null
    } catch (err) {
      await refetchRental()

      return err instanceof ApiError ? err.message : 'Aksi gagal dilakukan.'
    } finally {
      setActionLoading(false)
    }
  }

  if (loading) {
    return <p className="p-4">Memuat detail penyewaan...</p>
  }

  if (error || !rental) {
    return (
      <div className="space-y-4">
        <p className="text-racing">
          {error || 'Data penyewaan tidak ditemukan.'}
        </p>

        <Link to="/penyewaan" className="underline">
          Kembali ke daftar penyewaan
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <Link to="/penyewaan" className="text-sm underline">
          ← Kembali ke penyewaan
        </Link>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl uppercase">
              Detail Penyewaan
            </h1>
            <p className="text-steel">{rental.kode}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="border-2 border-ink px-4 py-2 font-semibold">
              {STATUS_LABEL[rental.status]}
            </span>

            {rental.status === 'DIAJUKAN' && (
              <Link
                to={`/penyewaan/${rental.id}/edit`}
                className="border-2 border-ink bg-mustard px-4 py-2 font-semibold hover:bg-flame"
              >
                Ubah
              </Link>
            )}
          </div>
        </div>
      </div>

      {notice && (
        <p
          className={`border-2 p-3 ${
            notice.type === 'success' ? 'border-ink' : 'border-racing text-racing'
          }`}
          role={notice.type === 'success' ? 'status' : 'alert'}
        >
          {notice.text}
        </p>
      )}

      <section className="border-2 border-ink p-5">
        <h2 className="mb-4 font-display text-xl uppercase">
          Informasi Penyewaan
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-steel">Nama Pelanggan</p>
            <p className="font-semibold">
              {rental.pelanggan?.nama ?? '-'}
            </p>
          </div>

          <div>
            <p className="text-sm text-steel">Nomor HP</p>
            <p className="font-semibold">
              {rental.pelanggan?.noHp ?? '-'}
            </p>
          </div>

          <div>
            <p className="text-sm text-steel">Tanggal Mulai</p>
            <p className="font-semibold">
              {formatDate(rental.tanggalMulai)}
            </p>
          </div>

          <div>
            <p className="text-sm text-steel">Tanggal Selesai</p>
            <p className="font-semibold">
              {formatDate(rental.tanggalSelesai)}
            </p>
          </div>

          <div>
            <p className="text-sm text-steel">Tanggal Kembali</p>
            <p className="font-semibold">
              {formatDate(rental.tanggalKembali)}
            </p>
          </div>

          <div>
            <p className="text-sm text-steel">Tanggal Pengajuan</p>
            <p className="font-semibold">
              {formatDate(rental.createdAt)}
            </p>
          </div>
        </div>
      </section>

      <section className="border-2 border-ink p-5">
        <h2 className="mb-4 font-display text-xl uppercase">
          Kendaraan yang Disewa
        </h2>

        <div className="space-y-4">
          {rental.detail?.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap justify-between gap-3 border-b pb-3"
            >
              <div>
                <p className="font-semibold">
                  {item.kendaraan?.nama ?? 'Kendaraan'}
                </p>

                <p className="text-sm text-steel">
                  {item.kendaraan?.merek ?? '-'} ·{' '}
                  {item.kendaraan?.kategori?.nama ?? '-'}
                </p>

                <p className="text-sm">
                  {item.jumlah} unit ×{' '}
                  {formatCurrency(item.hargaPerHari)} / hari
                </p>
              </div>

              <p className="font-semibold">
                {formatCurrency(item.jumlah * item.hargaPerHari)}
                <span className="text-xs text-steel"> / hari</span>
              </p>
            </div>
          ))}

          {!rental.detail?.length && (
            <p className="text-sm text-steel">
              Tidak ada detail kendaraan.
            </p>
          )}
        </div>
      </section>

      <section className="border-2 border-ink p-5">
        <h2 className="mb-4 font-display text-xl uppercase">
          Ringkasan Biaya
        </h2>

        <div className="flex justify-between">
          <span>Total Biaya Sewa</span>
          <strong>{formatCurrency(rental.totalBiaya)}</strong>
        </div>

        <div className="mt-2 flex justify-between">
          <span>Denda</span>
          <strong>{formatCurrency(rental.denda)}</strong>
        </div>

        <div className="mt-3 flex justify-between border-t-2 border-ink pt-3 text-lg">
          <strong>Total Keseluruhan</strong>
          <strong>
            {formatCurrency(rental.totalBiaya + rental.denda)}
          </strong>
        </div>
      </section>

      {rental.status === 'DITOLAK' && rental.alasanTolak && (
        <section className="border-2 border-racing p-5">
          <h2 className="font-display text-xl uppercase">
            Alasan Penolakan
          </h2>
          <p className="mt-2">{rental.alasanTolak}</p>
        </section>
      )}

      <section className="border-2 border-ink p-5">
        <h2 className="mb-4 font-display text-xl uppercase">
          Riwayat Status
        </h2>

        {rental.logStatus?.length ? (
          <div className="space-y-4">
            {rental.logStatus.map((log) => (
              <div
                key={log.id}
                className="border-l-4 border-mustard pl-4"
              >
                <p className="font-semibold">
                  {log.dariStatus
                    ? STATUS_LABEL[log.dariStatus]
                    : 'Penyewaan dibuat'}{' '}
                  → {STATUS_LABEL[log.keStatus]}
                </p>

                <p className="text-sm text-steel">
                  {new Date(log.createdAt).toLocaleString('id-ID')}
                </p>

                {log.keterangan && <p>{log.keterangan}</p>}

                {log.user && (
                  <p className="text-sm text-steel">
                    Oleh: {log.user.email} ({log.user.role})
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-steel">
            Belum ada riwayat status.
          </p>
        )}
      </section>

      <RentalActions
        status={rental.status}
        isAdmin={isAdmin}
        loading={actionLoading}
        onAction={handleAction}
      />
    </div>
  )
}