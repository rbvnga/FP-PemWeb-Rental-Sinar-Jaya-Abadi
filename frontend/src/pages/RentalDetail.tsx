import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { api, ApiError } from '../lib/api'
import { formatRupiah } from '../lib/format'
import { useAuth } from '../context/AuthContext'
import ErrorAlert from '../components/ErrorAlert'
import Loading from '../components/Loading'
import StatCard from '../components/StatCard'
import StatusBadge from '../components/StatusBadge'
import RentalActions from '../components/rental/RentalActions'
import type { RentalActionKey } from '../components/rental/RentalActions'

import type { DataResponse, Rental, RentalStatus } from '../types'

const BACK_BUTTON =
  'inline-flex items-center gap-2 border-2 border-ink bg-paper px-4 py-1 font-display text-xl tracking-wide shadow-[3px_3px_0_0_var(--color-ink)] transition hover:-translate-y-0.5 hover:bg-mustard hover:shadow-[3px_3px_0_0_var(--color-racing)] active:translate-y-0 active:shadow-none'

const SECTION_TONE = {
  ink: { shadow: 'shadow-[6px_6px_0_0_var(--color-ink)]', marker: 'bg-ink' },
  steel: { shadow: 'shadow-[6px_6px_0_0_var(--color-steel)]', marker: 'bg-steel' },
  mustard: { shadow: 'shadow-[6px_6px_0_0_var(--color-mustard)]', marker: 'bg-mustard' },
  racing: { shadow: 'shadow-[6px_6px_0_0_var(--color-racing)]', marker: 'bg-racing' },
}

const DOT_COLOR: Record<RentalStatus, string> = {
  DIAJUKAN: 'bg-mustard',
  DISETUJUI: 'bg-steel',
  BERJALAN: 'bg-flame',
  DIKEMBALIKAN: 'bg-emerald-600',
  DITOLAK: 'bg-racing',
  DIBATALKAN: 'bg-slate-400',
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

function countDays(start: string, end: string) {
  return Math.round((new Date(end).getTime() - new Date(start).getTime()) / 86_400_000)
}

function Section({
  title,
  tone,
  children,
}: {
  title: string
  tone: keyof typeof SECTION_TONE
  children: ReactNode
}) {
  return (
    <section className={`border-2 border-ink bg-paper p-5 ${SECTION_TONE[tone].shadow}`}>
      <h2 className="mb-4 flex items-center gap-3 font-display text-2xl tracking-wide">
        <span className={`inline-block h-3 w-3 border-2 border-ink ${SECTION_TONE[tone].marker}`} />
        {title}
      </h2>
      {children}
    </section>
  )
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-steel">{label}</p>
      <p className="font-semibold">{value}</p>
    </div>
  )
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
        text: err instanceof ApiError ? err.message : 'Gagal memuat ulang detail penyewaan.',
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
          setError(err instanceof ApiError ? err.message : 'Gagal mengambil detail penyewaan.')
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

      const response = await api.patch<DataResponse<Rental>>(`/penyewaan/${id}/${action}`, body)

      await refetchRental()

      setNotice({
        type: 'success',
        text:
          action === 'kembalikan'
            ? `Kendaraan dikembalikan. Denda: ${formatRupiah(response.data.denda)}.`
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

  if (loading) return <Loading text="Memuat detail penyewaan..." />

  if (error || !rental) {
    return (
      <div className="space-y-4">
        <ErrorAlert message={error || 'Data penyewaan tidak ditemukan.'} />
        <Link to="/penyewaan" className={BACK_BUTTON}>
          ‹ Kembali ke penyewaan
        </Link>
      </div>
    )
  }

  const hari = countDays(rental.tanggalMulai, rental.tanggalSelesai)

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <Link to="/penyewaan" className={BACK_BUTTON}>
          ‹ Kembali ke penyewaan
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-5xl tracking-wide">Detail Penyewaan</h1>
            <p className="mt-1 flex flex-wrap items-center gap-3">
              <span className="font-display text-2xl tracking-wide text-racing">{rental.kode}</span>
              <StatusBadge status={rental.status} />
            </p>
          </div>

          {rental.status === 'DIAJUKAN' && (
            <button
              type="button"
              onClick={() => navigate(`/penyewaan/${rental.id}/edit`)}
              className="border-2 border-ink bg-mustard px-4 py-1 font-display text-xl tracking-wide hover:bg-flame"
            >
              Ubah
            </button>
          )}
        </div>
      </div>

      {notice &&
        (notice.type === 'success' ? (
          <p
            role="status"
            className="border-2 border-emerald-700 bg-emerald-100 px-3 py-2 text-sm font-semibold text-emerald-800"
          >
            {notice.text}
          </p>
        ) : (
          <ErrorAlert message={notice.text} />
        ))}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total biaya sewa" value={formatRupiah(rental.totalBiaya)} tone="ink" />
        <StatCard
          label="Denda"
          value={formatRupiah(rental.denda)}
          tone="racing"
          hint={rental.denda > 0 ? 'Terlambat mengembalikan' : 'Tidak ada denda'}
        />
        <StatCard
          label="Total keseluruhan"
          value={formatRupiah(rental.totalBiaya + rental.denda)}
          tone="mustard"
        />
        <StatCard label="Durasi sewa" value={`${hari} hari`} tone="steel" />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <Section title="Informasi Penyewaan" tone="steel">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nama pelanggan" value={rental.pelanggan?.nama ?? '-'} />
              <Field label="Nomor HP" value={rental.pelanggan?.noHp ?? '-'} />
              <Field label="Tanggal mulai" value={formatDate(rental.tanggalMulai)} />
              <Field label="Tanggal selesai" value={formatDate(rental.tanggalSelesai)} />
              <Field label="Tanggal kembali" value={formatDate(rental.tanggalKembali)} />
              <Field label="Tanggal pengajuan" value={formatDate(rental.createdAt)} />
            </div>
          </Section>

          <Section title="Kendaraan yang Disewa" tone="mustard">
            <div className="space-y-3">
              {rental.detail?.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 border-2 border-ink bg-cream p-3"
                >
                  <div>
                    <p className="text-lg font-semibold">{item.kendaraan?.nama ?? 'Kendaraan'}</p>
                    <p className="text-sm text-steel">
                      {item.kendaraan?.merek ?? '-'} · {item.kendaraan?.kategori?.nama ?? '-'}
                    </p>
                    <p className="mt-1 text-sm">
                      {item.jumlah} unit × {formatRupiah(item.hargaPerHari)} / hari
                    </p>
                  </div>

                  <p className="text-right">
                    <span className="block font-display text-3xl tracking-wide text-racing">
                      {formatRupiah(item.jumlah * item.hargaPerHari)}
                    </span>
                    <span className="text-xs font-semibold uppercase text-steel">per hari</span>
                  </p>
                </div>
              ))}

              {!rental.detail?.length && (
                <p className="text-sm text-steel">Tidak ada detail kendaraan.</p>
              )}
            </div>
          </Section>

          {rental.status === 'DITOLAK' && rental.alasanTolak && (
            <section className="border-2 border-racing bg-racing/10 p-5 shadow-[6px_6px_0_0_var(--color-racing)]">
              <h2 className="font-display text-2xl tracking-wide text-racing">Alasan Penolakan</h2>
              <p className="mt-2">{rental.alasanTolak}</p>
            </section>
          )}
        </div>

        <div className="space-y-6 lg:col-span-2">
          <RentalActions
            status={rental.status}
            isAdmin={isAdmin}
            loading={actionLoading}
            onAction={handleAction}
          />

          <Section title="Riwayat Status" tone="ink">
            {rental.logStatus?.length ? (
              <ol className="space-y-5">
                {rental.logStatus.map((log) => (
                  <li key={log.id} className="relative pl-7">
                    <span
                      className={`absolute left-0 top-1 h-4 w-4 rounded-full border-2 border-ink ${DOT_COLOR[log.keStatus]}`}
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      {log.dariStatus ? (
                        <StatusBadge status={log.dariStatus} />
                      ) : (
                        <span className="text-xs font-semibold uppercase text-steel">Dibuat</span>
                      )}
                      <span aria-hidden="true">→</span>
                      <StatusBadge status={log.keStatus} />
                    </div>

                    {log.keterangan && <p className="mt-1">{log.keterangan}</p>}

                    <p className="mt-1 text-xs text-steel">
                      {new Date(log.createdAt).toLocaleString('id-ID')}
                      {log.user && ` · ${log.user.email} (${log.user.role})`}
                    </p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-steel">Belum ada riwayat status.</p>
            )}
          </Section>
        </div>
      </div>
    </div>
  )
}
