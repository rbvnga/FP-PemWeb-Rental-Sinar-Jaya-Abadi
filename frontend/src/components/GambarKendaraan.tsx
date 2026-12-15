import { useState } from 'react'
import { getGambarKendaraan } from '../lib/gambarKendaraan'
import type { Kendaraan } from '../types'

interface GambarKendaraanProps {
  kendaraan: Pick<Kendaraan, 'nama' | 'merek' | 'gambarUrl'>
  className?: string
  eager?: boolean
}

// Kotak selalu 169; foto dan placeholder memenuhi seluruh isi kotak (object-cover).
export default function GambarKendaraan({ kendaraan, className = '', eager = false }: GambarKendaraanProps) {
  const src = getGambarKendaraan(kendaraan)
  // Simpan src yang gagal dimuat; otomatis pulih saat src berubah.
  const [gagalSrc, setGagalSrc] = useState<string | null>(null)
  const gagal = gagalSrc === src

  return (
    <div className={`relative block aspect-video overflow-hidden bg-steel/10 ${className}`}>
      {gagal ? (
        <div
          role="img"
          aria-label={`Belum ada foto ${kendaraan.merek} ${kendaraan.nama}`}
          className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-steel"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth={1.5}>
            <rect x={3} y={5} width={18} height={14} rx={2} />
            <circle cx={9} cy={10} r={1.8} />
            <path d="M4 17l4.5-4.5 3 3L15 12l5 5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="text-[10px] font-semibold uppercase tracking-wide">Belum ada foto</span>
        </div>
      ) : (
        <img
          src={src}
          alt={`${kendaraan.merek} ${kendaraan.nama}`}
          loading={eager ? 'eager' : 'lazy'}
          onError={() => setGagalSrc(src)}
          className="absolute inset-0 block h-full w-full object-cover object-center"
        />
      )}
    </div>
  )
}
