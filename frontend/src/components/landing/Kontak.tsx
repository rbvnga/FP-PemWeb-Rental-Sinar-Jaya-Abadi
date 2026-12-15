import {
  INFO_USAHA,
  LINK_PETA_BUKA,
  LINK_PETA_EMBED,
} from '../../lib/infoUsaha'

export default function Kontak() {
  return (
    <section id="kontak" className="scroll-mt-24 bg-paper py-12">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="font-display text-5xl tracking-wide">
          Alamat & kontak
        </h2>
        <div className="mt-1 h-1.5 w-24 bg-mustard" />

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="space-y-4 border-4 border-ink bg-cream p-5">
            <div>
              <h3 className="font-display text-2xl tracking-wide">Alamat</h3>
              <p className="text-sm">{INFO_USAHA.alamat}</p>
            </div>

            <div>
              <h3 className="font-display text-2xl tracking-wide">
                Jam operasional
              </h3>
              <ul className="text-sm">
                {INFO_USAHA.jamOperasional.map((j) => (
                  <li key={j.hari}>
                    {j.hari}: {j.jam}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-display text-2xl tracking-wide">Kontak</h3>
              <p className="text-sm">
                WhatsApp / telepon: {INFO_USAHA.teleponTampil}
                <br />
                Email:{' '}
                <a
                  href={`mailto:${INFO_USAHA.email}`}
                  className="underline hover:text-racing"
                >
                  {INFO_USAHA.email}
                </a>
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={INFO_USAHA.whatsappLink}
                target="_blank"
                rel="noreferrer"
                className="border-2 border-ink bg-mustard px-4 py-1.5 font-display text-lg tracking-wide hover:bg-flame"
              >
                Chat WhatsApp
              </a>
              <a
                href={LINK_PETA_BUKA}
                target="_blank"
                rel="noreferrer"
                className="border-2 border-ink bg-paper px-4 py-1.5 font-display text-lg tracking-wide hover:bg-mustard"
              >
                Buka di Google Maps
              </a>
            </div>
          </div>

          <iframe
            title="Peta lokasi Rental Sinar Jaya Abadi"
            src={LINK_PETA_EMBED}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-80 w-full border-4 border-ink md:h-full md:min-h-80"
          />
        </div>
      </div>
    </section>
  )
}