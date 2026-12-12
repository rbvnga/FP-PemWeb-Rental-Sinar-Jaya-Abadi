import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import ErrorAlert from '../components/ErrorAlert'
import Loading from '../components/Loading'
import StatCard from '../components/StatCard'
import StatusBadge from '../components/StatusBadge'
import { usePolling } from '../hooks/usePolling'
import { api, ApiError } from '../lib/api'
import { formatRupiah, formatWaktu } from '../lib/format'
import type { DataResponse } from '../types'
import type { RingkasanDashboard } from '../types/dashboard'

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
          <ol className="divide-y-2 divide-ink/15">
            {data.aktivitasTerakhir.map((log) => (
              <li key={log.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2 text-sm">
                <span className="w-28 shrink-0 text-xs text-steel">{formatWaktu(log.createdAt)}</span>
                <Link to={`/penyewaan/${log.penyewaan.id}`} className="font-semibold text-racing hover:underline">
                  {log.penyewaan.kode}
                </Link>
                {log.dariStatus ? <StatusBadge status={log.dariStatus} /> : <span className="text-xs">(baru)</span>}
                <span>→</span>
                <StatusBadge status={log.keStatus} />
                <span className="text-steel">
                  oleh {log.oleh} ({log.role.toLowerCase()})
                </span>
                {log.keterangan && <span className="basis-full pl-31 text-xs italic">“{log.keterangan}”</span>}
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  )
}