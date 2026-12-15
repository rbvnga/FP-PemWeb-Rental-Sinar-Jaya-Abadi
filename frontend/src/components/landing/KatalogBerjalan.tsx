import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import EmptyState from '../EmptyState'
import ErrorAlert from '../ErrorAlert'
import GambarKendaraan from '../GambarKendaraan'
import Loading from '../Loading'
import { useAuth } from '../../context/AuthContext'
import { usePublikKendaraan } from '../../hooks/usePublikKendaraan'
import { formatRupiah } from '../../lib/format'
import type { PublikKendaraan } from '../../types/publik'

type Filter = 'SEMUA' | 'MOTOR' | 'MOBIL'

const OPSI_FILTER: { nilai: Filter; label: string }[] = [
  { nilai: 'SEMUA', label: 'Semua' },
  { nilai: 'MOTOR', label: 'Motor' },
  { nilai: 'MOBIL', label: 'Mobil' },
]

const LABEL_TRANSMISI: Record<NonNullable<PublikKendaraan['transmisi']>, string> = {
  MATIC: 'Matic',
  MANUAL: 'Manual',
}

const LABEL_BAHAN_BAKAR: Record<NonNullable<PublikKendaraan['bahanBakar']>, string> = {
  BENSIN: 'Bensin',
  DIESEL: 'Diesel',
  LISTRIK: 'Listrik',
  HYBRID: 'Hybrid',
}

function daftarChip(k: PublikKendaraan): string[] {
  const chip: string[] = []

  if (k.transmisi) chip.push(LABEL_TRANSMISI[k.transmisi])
  if (k.jumlahKursi != null) chip.push(`${k.jumlahKursi} kursi`)
  if (k.bahanBakar) chip.push(LABEL_BAHAN_BAKAR[k.bahanBakar])
  if (k.kapasitasMesinCc != null) chip.push(`${k.kapasitasMesinCc} cc`)
  if (k.tahunProduksi != null) chip.push(String(k.tahunProduksi))

  return chip
}

function infoStok(stok: number): { label: string; kelas: string } {
  if (stok <= 0) {
    return { label: 'Habis', kelas: 'bg-racing text-cream' }
  }

  if (stok <= 2) {
    return { label: 'Stok menipis', kelas: 'bg-flame text-ink' }
  }

  return { label: 'Tersedia', kelas: 'bg-mustard text-ink' }
}

interface KartuProps {
  k: PublikKendaraan
  sudahLogin: boolean
  duplikat: boolean
}

function Kartu({ k, sudahLogin, duplikat }: KartuProps) {
  const stok = infoStok(k.stokTersedia)
  const chip = daftarChip(k)
  const habis = k.stokTersedia <= 0

  return (
    <div
      inert={duplikat}
      aria-hidden={duplikat ? true : undefined}
      className={`${duplikat ? 'marquee-salinan ' : ''}mr-4 w-72 shrink-0`}
    >
      <article className="flex h-full flex-col border-4 border-ink bg-paper shadow-[6px_6px_0_0_var(--color-ink)]">
        <GambarKendaraan
          kendaraan={{
            nama: k.nama,
            merek: k.merek,
            gambarUrl: k.gambarUrl,
          }}
          className="border-b-4 border-ink"
        />

        <div className="flex flex-1 flex-col gap-2 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase">
            <span className="bg-ink px-2 py-0.5 text-cream">
              {k.kategori.jenis}
            </span>
            <span className={`px-2 py-0.5 ${stok.kelas}`}>{stok.label}</span>
          </div>

          <div>
            <h3 className="font-display text-2xl leading-tight tracking-wide">
              {k.nama}
            </h3>
            <p className="text-sm text-steel">{k.merek}</p>
          </div>

          {chip.length > 0 && (
            <ul className="flex flex-wrap gap-1">
              {chip.map((c) => (
                <li
                  key={c}
                  className="border border-ink/40 bg-cream px-1.5 py-0.5 text-xs"
                >
                  {c}
                </li>
              ))}
            </ul>
          )}

          <p className="mt-auto pt-2 font-display text-2xl tracking-wide text-racing">
            {formatRupiah(k.hargaPerHari)}
            <span className="font-body text-sm text-steel"> / hari</span>
          </p>

          {habis ? (
            <button
              type="button"
              disabled
              className="border-2 border-ink/40 py-1.5 font-display text-lg tracking-wide text-ink/50"
            >
              Habis
            </button>
          ) : (
            <Link
              to={sudahLogin ? '/penyewaan/baru' : '/login'}
              className="border-2 border-ink bg-racing py-1.5 text-center font-display text-lg tracking-wide text-cream hover:bg-flame"
            >
              {sudahLogin ? 'Sewa' : 'Masuk untuk menyewa'}
            </Link>
          )}
        </div>
      </article>
    </div>
  )
}

export default function KatalogBerjalan() {
  const { user } = useAuth()
  const { data, loading, error, muatUlang } = usePublikKendaraan()
  const [filter, setFilter] = useState<Filter>('SEMUA')

  const daftar =
    filter === 'SEMUA'
      ? data
      : data.filter((k) => k.kategori.jenis === filter)

  // Ulangi daftar agar satu "separuh" cukup lebar (>= 2x layar terlebar), lalu gandakan.
  // Separuh pertama dan kedua identik, jadi posisi gulir bisa dilompatkan sejauh satu
  // separuh tanpa terlihat: ujung rantai selalu tersambung ke kendaraan pertama.
  const ulang = daftar.length > 0 ? Math.max(1, Math.ceil(24 / daftar.length)) : 1
  const separuh = Array.from({ length: ulang }, () => daftar).flat()

  const jendelaRef = useRef<HTMLDivElement>(null)
  const tampil = !loading && !error && daftar.length > 0

  useEffect(() => {
    const el = jendelaRef.current
    if (!el || !tampil) return

    // Tanpa animasi: salinan disembunyikan (CSS), cukup gulir manual biasa
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const KECEPATAN = 50 // px per detik
    let jeda = false
    let timerLepas: number | undefined
    let posisi = 0
    let terakhir = performance.now()
    let raf = 0

    const lebarSeparuh = () => el.scrollWidth / 2

    // Jaga posisi di rentang [0.5, 1.5) separuh; karena dua separuh identik, lompatan tak terlihat
    function bungkus() {
      const h = lebarSeparuh()
      if (el!.scrollLeft >= h * 1.5) el!.scrollLeft -= h
      else if (el!.scrollLeft < h * 0.5) el!.scrollLeft += h
      posisi = el!.scrollLeft
    }

    el.scrollLeft = lebarSeparuh()
    posisi = el.scrollLeft

    function frame(now: number) {
      const dt = Math.min(now - terakhir, 100) / 1000
      terakhir = now

      if (!jeda) {
        posisi += KECEPATAN * dt
        el!.scrollLeft = posisi
        bungkus()
      }

      raf = requestAnimationFrame(frame)
    }

    function saatGulir() {
      // Gulir manual (scrollbar, roda mouse, sentuh): sinkronkan dan sambungkan ujungnya
      if (jeda) bungkus()
    }

    const tahan = () => {
      window.clearTimeout(timerLepas)
      jeda = true
    }
    const lepas = () => {
      window.clearTimeout(timerLepas)
      timerLepas = window.setTimeout(() => {
        jeda = false
        posisi = el.scrollLeft
      }, 1500)
    }
    const lepasCepat = () => {
      window.clearTimeout(timerLepas)
      jeda = false
      posisi = el.scrollLeft
    }

    el.addEventListener('scroll', saatGulir, { passive: true })
    el.addEventListener('mouseenter', tahan)
    el.addEventListener('mouseleave', lepasCepat)
    el.addEventListener('focusin', tahan)
    el.addEventListener('focusout', lepasCepat)
    el.addEventListener('touchstart', tahan, { passive: true })
    el.addEventListener('touchend', lepas, { passive: true })

    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(timerLepas)
      el.removeEventListener('scroll', saatGulir)
      el.removeEventListener('mouseenter', tahan)
      el.removeEventListener('mouseleave', lepasCepat)
      el.removeEventListener('focusin', tahan)
      el.removeEventListener('focusout', lepasCepat)
      el.removeEventListener('touchstart', tahan)
      el.removeEventListener('touchend', lepas)
    }
  }, [tampil, filter, separuh.length])

  return (
    <section id="katalog" className="scroll-mt-24 bg-cream py-12">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="font-display text-5xl tracking-wide">
          Katalog kendaraan
        </h2>
        <div className="mt-1 h-1.5 w-24 bg-mustard" />
        <p className="mt-3 max-w-2xl text-steel">
          Kendaraan yang saat ini bisa disewa. Arahkan kursor atau sentuh
          untuk menjeda, atau geser sendiri.
        </p>

        <div className="mt-4 flex gap-2" role="group" aria-label="Filter jenis kendaraan">
          {OPSI_FILTER.map((opsi) => (
            <button
              key={opsi.nilai}
              type="button"
              onClick={() => setFilter(opsi.nilai)}
              aria-pressed={filter === opsi.nilai}
              className={`border-2 border-ink px-4 py-1 font-display text-lg tracking-wide ${
                filter === opsi.nilai
                  ? 'bg-ink text-cream'
                  : 'bg-paper hover:bg-mustard'
              }`}
            >
              {opsi.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6">
        {loading ? (
          <div className="mx-auto max-w-6xl px-4">
            <Loading text="Memuat katalog..." />
          </div>
        ) : error ? (
          <div className="mx-auto max-w-6xl px-4">
            <ErrorAlert message={error} onRetry={muatUlang} />
          </div>
        ) : daftar.length === 0 ? (
          <div className="mx-auto max-w-6xl px-4">
            <EmptyState
              title="Belum ada kendaraan"
              message="Belum ada kendaraan yang tersedia pada kategori ini."
            />
          </div>
        ) : (
          <div ref={jendelaRef} className="marquee py-3">
            <div className="marquee-track">
              {[0, 1].map((salinan) => (
                <div key={salinan} className="flex">
                  {separuh.map((k, i) => (
                    <Kartu
                      key={`${salinan}-${i}-${k.id}`}
                      k={k}
                      sudahLogin={user !== null}
                      duplikat={salinan === 1 || i >= daftar.length}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}