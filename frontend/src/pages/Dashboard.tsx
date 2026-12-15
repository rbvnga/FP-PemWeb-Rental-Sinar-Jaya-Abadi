import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import ErrorAlert from '../components/ErrorAlert'
import Loading from '../components/Loading'
import StatCard from '../components/StatCard'
import StatusBadge from '../components/StatusBadge'
import { usePolling } from '../hooks/usePolling'
import { api, ApiError } from '../lib/api'
import { formatJam, formatRupiah, formatTanggalPendek, formatWaktu } from '../lib/format'
import type { DataResponse } from '../types'
import type { StatusSewa } from '../types'
import type { RingkasanDashboard } from '../types/dashboard'

// Pesan log yang hanya mengulang isi badge status; tidak perlu ditampilkan lagi.
// Pesan lain (alasan penolakan, denda > 0, dsb.) dianggap penting dan tetap tampil.
const KETERANGAN_UMUM = [
  /^Pengajuan penyewaan dibuat\.?$/i,
  /^Pengajuan disetujui\.?$/i,
  /^Penyewaan dibatalkan\.?$/i,
  /^Kendaraan telah diserahkan kepada pelanggan\.?$/i,
  /^Kendaraan dikembalikan\. Denda: 0\.?$/i,
]

function keteranganPenting(keterangan: string | null): string | null {
  const teks = keterangan?.trim()
  if (!teks || KETERANGAN_UMUM.some((re) => re.test(teks))) return null
  return teks
}

// Garis aksen di sisi kiri tiap aktivitas, warnanya mengikuti status tujuan
const AKSEN_STATUS: Record<StatusSewa, string> = {
  DIAJUKAN: 'border-l-mustard',
  DISETUJUI: 'border-l-steel',
  BERJALAN: 'border-l-flame',
  DIKEMBALIKAN: 'border-l-emerald-600',
  DITOLAK: 'border-l-racing',
  DIBATALKAN: 'border-l-slate-400',
}

const INTERVAL_MS = 7000 // auto-refresh tiap 7 detik (syarat: 5–10 detik)

export default function Dashboard() {
  const [data, setData] = useState<RingkasanDashboard | null>(null)
  const [error, setError] = useState('')
  const [refreshing, setRefreshing] = useState(false)

  // Mencegah request menumpuk jika server lambat, dan setState setelah halaman ditinggal
  const inFlight = useRef(false)
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const fetchRingkasan = useCallback(async () => {
    if (inFlight.current) return
    inFlight.current = true
    setRefreshing(true)
    try {
      const res = await api.get<DataResponse<RingkasanDashboard>>('/dashboard/ringkasan')
      if (!mounted.current) return
      setData(res.data)
      setError('')
    } catch (err) {
      if (mounted.current) setError(err instanceof ApiError ? err.message : 'Gagal memuat dashboard.')
    } finally {
      inFlight.current = false
      if (mounted.current) setRefreshing(false)
    }
  }, [])

  // setInterval + clearInterval ada di dalam hook usePolling
  usePolling(fetchRingkasan, INTERVAL_MS)

  if (!data) {
    if (error) return <ErrorAlert message={error} onRetry={() => void fetchRingkasan()} />
    return <Loading text="Memuat dashboard..." />
  }

  const maxRekap = Math.max(1, ...data.rekapStatus.map((r) => r.jumlah))

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-5xl tracking-wide">Dashboard</h1>
          <div className="mt-1 h-1.5 w-24 bg-mustard" />
        </div>
        <p className="flex items-center gap-2 text-xs text-steel">
          <span className={`h-2.5 w-2.5 rounded-full ${refreshing ? 'animate-pulse bg-flame' : 'bg-emerald-600'}`} />
          Diperbarui otomatis tiap {INTERVAL_MS / 1000} detik · terakhir {formatWaktu(data.diperbaruiPada)}
        </p>
      </div>

      {/* Data lama tetap tampil; error polling cukup diberi tahu */}
      {error && <ErrorAlert message={`Pembaruan terakhir gagal: ${error}`} onRetry={() => void fetchRingkasan()} />}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Menunggu persetujuan" value={data.kartu.menunggu} tone="mustard" hint="Status DIAJUKAN" />
        <StatCard label="Sedang berjalan" value={data.kartu.berjalan} tone="steel" hint="Status BERJALAN" />
        <StatCard
          label="Total pendapatan"
          value={formatRupiah(data.kartu.totalPendapatan)}
          tone="ink"
          hint="Disetujui, berjalan, dikembalikan"
        />
        <StatCard label="Total denda" value={formatRupiah(data.kartu.totalDenda)} tone="racing" hint="Keterlambatan" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="border-2 border-ink bg-paper p-4">
          <h2 className="font-display text-3xl tracking-wide">Rekap per status</h2>
          <p className="mb-3 text-xs text-steel">Total {data.totalPengajuan} pengajuan (seluruh data)</p>
          <ul className="space-y-2">
            {data.rekapStatus.map((r) => (
              <li key={r.status} className="grid grid-cols-[8.5rem_1fr_2.5rem] items-center gap-3">
                <StatusBadge status={r.status} />
                <div className="h-4 border-2 border-ink bg-white">
                  <div className="h-full bg-ink" style={{ width: `${(r.jumlah / maxRekap) * 100}%` }} />
                </div>
                <span className="text-right font-display text-2xl">{r.jumlah}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="border-2 border-ink bg-paper p-4">
          <h2 className="font-display text-3xl tracking-wide">Stok per kategori</h2>
          <p className="mb-3 text-xs text-steel">Unit terpakai dibanding stok total</p>
          {data.stokPerKategori.length === 0 ? (
            <EmptyState message="Belum ada kategori." />
          ) : (
            <ul className="space-y-3">
              {data.stokPerKategori.map((k) => {
                const persen = k.stokTotal > 0 ? (k.stokTerpakai / k.stokTotal) * 100 : 0
                return (
                  <li key={k.kategoriId}>
                    <div className="flex justify-between text-sm">
                      <span className="font-semibold">
                        {k.nama} <span className="text-xs text-steel">({k.jenis})</span>
                      </span>
                      <span>
                        {k.stokTerpakai} / {k.stokTotal} terpakai
                      </span>
                    </div>
                    <div className="mt-1 h-4 border-2 border-ink bg-white">
                      <div className="h-full bg-racing" style={{ width: `${persen}%` }} />
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>

      <section className="border-2 border-ink bg-paper p-4">
        <h2 className="mb-3 font-display text-3xl tracking-wide">Aktivitas terakhir</h2>
        {data.aktivitasTerakhir.length === 0 ? (
          <EmptyState message="Belum ada perubahan status." />
        ) : (
          <ol className="border-2 border-ink/15">
            {data.aktivitasTerakhir.map((log) => {
              const penting = keteranganPenting(log.keterangan)

              return (
                <li
                  key={log.id}
                  className={`grid items-center gap-x-4 gap-y-1 border-b-2 border-l-8 border-b-ink/15 px-4 py-2.5 text-sm transition-colors last:border-b-0 hover:bg-mustard/20 sm:grid-cols-[5.5rem_10rem_1fr_auto] ${AKSEN_STATUS[log.keStatus]}`}
                >
                  <div className="leading-tight">
                    <p className="font-semibold">{formatTanggalPendek(log.createdAt)}</p>
                    <p className="text-xs text-steel">{formatJam(log.createdAt)}</p>
                  </div>

                  <Link
                    to={`/penyewaan/${log.penyewaan.id}`}
                    className="font-semibold text-racing hover:underline"
                  >
                    {log.penyewaan.kode}
                  </Link>

                  <div className="flex flex-wrap items-center gap-2">
                    {log.dariStatus ? (
                      <StatusBadge status={log.dariStatus} />
                    ) : (
                      <span className="inline-block border-2 border-dashed border-ink/50 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-steel">
                        Baru
                      </span>
                    )}
                    <span aria-hidden="true">→</span>
                    <StatusBadge status={log.keStatus} />
                    {penting && <span className="ml-1 italic">“{penting}”</span>}
                  </div>

                  <p className="flex flex-wrap items-center gap-2 text-xs text-steel sm:justify-end">
                    <span>
                      oleh <span className="font-semibold text-ink">{log.oleh}</span>
                    </span>
                    <span className="border border-ink/40 px-1.5 text-[11px] font-semibold uppercase tracking-wide">
                      {log.role}
                    </span>
                  </p>
                </li>
              )
            })}
          </ol>
        )}
      </section>
    </div>
  )
}