import { useEffect, useState } from 'react'
import { DURASI_MELAJU_MS, EFEK_SEWA_EVENT } from '../lib/rentalEffect'
import type { EfekSewaDetail } from '../lib/rentalEffect'
import type { JenisKendaraan } from '../types'

function Roda({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g className="vehicle-wheel" style={{ transformOrigin: `${cx}px ${cy}px` }}>
      <circle cx={cx} cy={cy} r={r} fill="#16212e" />
      <circle cx={cx} cy={cy} r={r * 0.55} fill="#f4ecd8" stroke="#16212e" strokeWidth="2" />
      <path
        d={`M${cx - r * 0.5} ${cy} H${cx + r * 0.5} M${cx} ${cy - r * 0.5} V${cy + r * 0.5}`}
        stroke="#16212e"
        strokeWidth="2"
      />
    </g>
  )
}

function Mobil() {
  return (
    <svg viewBox="0 0 180 70" className="h-full w-full" aria-hidden="true">
      <path
        d="M8 46 Q8 34 22 32 L50 30 L66 12 Q69 9 74 9 H112 Q118 9 122 14 L138 30 L162 34 Q172 36 172 46 V50 H8 Z"
        fill="#d6402a"
        stroke="#16212e"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M70 15 H92 V30 H60 Z" fill="#f4ecd8" stroke="#16212e" strokeWidth="2" />
      <path d="M98 15 H112 Q116 15 119 19 L130 30 H98 Z" fill="#f4ecd8" stroke="#16212e" strokeWidth="2" />
      <rect x="160" y="38" width="10" height="6" fill="#f2b630" stroke="#16212e" strokeWidth="1.5" />
      <rect x="8" y="38" width="6" height="6" fill="#f07a2b" />
      <Roda cx={42} cy={52} r={13} />
      <Roda cx={136} cy={52} r={13} />
    </svg>
  )
}

function Motor() {
  return (
    <svg viewBox="0 0 150 80" className="h-full w-full" aria-hidden="true">
      <path
        d="M40 54 L62 30 H92 L108 54"
        fill="none"
        stroke="#16212e"
        strokeWidth="4"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path d="M56 28 Q68 18 92 22 L98 30 H60 Z" fill="#d6402a" stroke="#16212e" strokeWidth="3" strokeLinejoin="round" />
      <path d="M42 26 H62 L66 32 H40 Z" fill="#16212e" />
      <path d="M108 54 L100 22 L112 16" fill="none" stroke="#16212e" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M106 12 H122" stroke="#16212e" strokeWidth="4" strokeLinecap="round" />
      <path d="M62 54 H92" stroke="#46627c" strokeWidth="6" strokeLinecap="round" />
      <rect x="116" y="26" width="9" height="6" rx="2" fill="#f2b630" stroke="#16212e" strokeWidth="1.5" />
      <Roda cx={34} cy={58} r={16} />
      <Roda cx={112} cy={58} r={16} />
    </svg>
  )
}

interface Tampil {
  id: number
  jenis: JenisKendaraan
}

/** Kendaraan yang melaju dari tepi kiri ke tepi kanan layar saat sewa berhasil diajukan. */
export default function VehicleFlyby() {
  const [daftar, setDaftar] = useState<Tampil[]>([])

  useEffect(() => {
    function onEfek(e: Event) {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      const { jenis } = (e as CustomEvent<EfekSewaDetail>).detail
      const id = Date.now() + Math.random()
      setDaftar((d) => [...d, { id, jenis }])
      window.setTimeout(() => setDaftar((d) => d.filter((x) => x.id !== id)), DURASI_MELAJU_MS + 200)
    }

    window.addEventListener(EFEK_SEWA_EVENT, onEfek)
    return () => window.removeEventListener(EFEK_SEWA_EVENT, onEfek)
  }, [])

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 h-24 overflow-hidden" aria-hidden="true">
      {daftar.map((k) => (
        <div
          key={k.id}
          className="vehicle-flyby absolute bottom-3 left-0 h-16 w-36 drop-shadow-lg"
          style={{ animationDuration: `${DURASI_MELAJU_MS}ms` }}
        >
          {k.jenis === 'MOBIL' ? <Mobil /> : <Motor />}
        </div>
      ))}
      {daftar.length > 0 && <div className="absolute inset-x-0 bottom-0 h-2 bg-ink/80" />}
    </div>
  )
}