import { DAFTAR_FAQ } from '../../lib/faq'

export default function Faq() {
  return (
    <section id="faq" className="scroll-mt-24 bg-cream py-12">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="font-display text-5xl tracking-wide">
          Pertanyaan umum
        </h2>
        <div className="mt-1 h-1.5 w-24 bg-mustard" />

        {/* Dua kolom yang mengalir: membuka satu pertanyaan hanya menggeser kolomnya sendiri */}
        <div className="mt-6 lg:columns-2 lg:gap-4">
          {DAFTAR_FAQ.map((item) => (
            <details
              key={item.tanya}
              className="group mb-3 break-inside-avoid border-2 border-ink bg-paper"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-semibold focus:outline-none focus-visible:ring-4 focus-visible:ring-mustard">
                {item.tanya}
                <span
                  aria-hidden="true"
                  className="font-display text-2xl transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="border-t-2 border-dashed border-ink/30 px-4 py-3 text-sm text-steel">
                {item.jawab}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
