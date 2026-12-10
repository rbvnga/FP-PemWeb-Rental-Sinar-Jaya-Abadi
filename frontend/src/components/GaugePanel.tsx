const CX = 100
const CY = 110

function polar(angle: number, radius: number) {
  const rad = (angle * Math.PI) / 180
  return { x: CX + radius * Math.sin(rad), y: CY - radius * Math.cos(rad) }
}

const TICKS = Array.from({ length: 11 }, (_, i) => ({
  angle: -120 + i * 24,
  label: i * 20,
}))

const POINTS = [
  'Pilih motor atau mobil yang tersedia',
  'Ajukan sewa dalam hitungan menit',
  'Pantau status pengajuanmu kapan saja',
]

const CHECKER =
  'h-6 bg-[length:24px_24px] bg-[conic-gradient(var(--color-ink)_25%,var(--color-cream)_0_50%,var(--color-ink)_0_75%,var(--color-cream)_0)]'

export default function GaugePanel() {
  const redStart = polar(72, 78)
  const redEnd = polar(120, 78)

  return (
    <div className="hidden flex-col bg-ink text-cream lg:flex">
      <div className={`${CHECKER} animate-checker motion-reduce:animate-none`} />

      <div className="flex flex-1 flex-col items-center justify-center gap-6 px-10 py-10">
        <svg viewBox="0 12 200 190" className="w-80" aria-hidden="true">
          <circle cx={CX} cy={CY} r={88} fill="none" className="stroke-cream" strokeWidth={3} />
          <path
            d={`M ${redStart.x} ${redStart.y} A 78 78 0 0 1 ${redEnd.x} ${redEnd.y}`}
            fill="none"
            className="stroke-racing"
            strokeWidth={6}
          />
          {TICKS.map((t) => {
            const outer = polar(t.angle, 86)
            const inner = polar(t.angle, 76)
            const text = polar(t.angle, 62)
            return (
              <g key={t.angle}>
                <line x1={outer.x} y1={outer.y} x2={inner.x} y2={inner.y} className="stroke-cream" strokeWidth={2} />
                <text x={text.x} y={text.y + 3} textAnchor="middle" fontSize={9} className="fill-mustard font-display">
                  {t.label}
                </text>
              </g>
            )
          })}
          <text x={CX} y={CY + 38} textAnchor="middle" fontSize={11} letterSpacing={2} className="fill-cream font-display">
            KM/H
          </text>
          <g className="animate-gauge motion-reduce:animate-none" style={{ transformOrigin: `${CX}px ${CY}px` }}>
            <line x1={CX} y1={CY} x2={CX} y2={CY - 70} className="stroke-racing" strokeWidth={4} strokeLinecap="round" />
          </g>
          <circle cx={CX} cy={CY} r={7} className="fill-cream" />
          <circle cx={CX} cy={CY} r={3} className="fill-ink" />
        </svg>

        <div className="max-w-sm">
          <h2 className="font-display text-5xl tracking-wide">Siap tancap gas</h2>
          <p className="mt-1 font-display text-xl tracking-wide text-mustard">Rental Sinar Jaya Abadi</p>
          <ul className="mt-5 space-y-2 text-sm">
            {POINTS.map((point) => (
              <li key={point} className="flex items-center gap-3">
                <span className="h-3 w-3 shrink-0 bg-racing" />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={`${CHECKER} animate-checker-rev motion-reduce:animate-none`} />
    </div>
  )
}