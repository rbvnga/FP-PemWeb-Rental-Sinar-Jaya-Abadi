import { useState } from 'react'
import { Link } from 'react-router-dom'
import Faq from '../components/landing/Faq'
import KatalogBerjalan from '../components/landing/KatalogBerjalan'
import Kontak from '../components/landing/Kontak'
import Tutorial from '../components/landing/Tutorial'
import logoSJA from '../assets/sja-logo.webp'
import { useAuth } from '../context/AuthContext'
import { INFO_USAHA } from '../lib/infoUsaha'

const LINK_ANCHOR = [
  { href: '#katalog', label: 'Katalog' },
  { href: '#tutorial', label: 'Cara sewa' },
  { href: '#faq', label: 'FAQ' },
  { href: '#kontak', label: 'Kontak' },
]

function Navbar() {
  const { user, loading, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)

  const tutup = () => setMenuOpen(false)

  const tombolAkun = (mobile: boolean) => {
    const dasar = `border-2 px-3 py-1 text-center font-display text-lg tracking-wide ${
      mobile ? 'flex-1 py-2 text-xl' : ''
    }`

    if (loading) return null

    return user ? (
      <>
        <Link
          to={user.role === 'ADMIN' ? '/' : '/penyewaan'}
          onClick={tutup}
          className={`${dasar} border-cream hover:bg-steel`}
        >
          {user.role === 'ADMIN' ? 'Ke Dashboard' : 'Penyewaan Saya'}
        </Link>
        <button
          type="button"
          onClick={logout}
          className={`${dasar} border-cream hover:bg-racing`}
        >
          Keluar
        </button>
      </>
    ) : (
      <>
        <Link
          to="/login"
          onClick={tutup}
          className={`${dasar} border-cream hover:bg-steel`}
        >
          Masuk
        </Link>
        <Link
          to="/daftar"
          onClick={tutup}
          className={`${dasar} border-mustard bg-mustard text-ink hover:bg-flame`}
        >
          Daftar
        </Link>
      </>
    )
  }

  return (
    <header className="sticky top-0 z-40 border-b-4 border-mustard bg-ink text-cream">
      <div className="mx-auto flex max-w-6xl items-center gap-x-6 px-4 py-2">
        <a
          href="#beranda"
          onClick={tutup}
          className="flex shrink-0 items-center gap-2 whitespace-nowrap font-display tracking-wide"
        >
          <img
            src={logoSJA}
            alt="Logo Sinar Jaya Abadi"
            className="h-12 w-12 shrink-0 object-contain"
          />
          <span className="leading-none">
            <span className="block text-xs text-mustard">RENTAL</span>
            <span className="block text-xl">SINAR JAYA ABADI</span>
          </span>
        </a>

        {/* Menu desktop */}
        <nav aria-label="Navigasi halaman" className="hidden flex-1 gap-1 lg:flex">
          {LINK_ANCHOR.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="whitespace-nowrap rounded px-3 py-1 font-display text-lg uppercase tracking-wide hover:bg-steel"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 text-sm lg:flex">
          {user && (
            <span className="hidden max-w-40 truncate xl:inline">
              {user.nama ?? user.email}
            </span>
          )}
          {tombolAkun(false)}
        </div>

        {/* Tombol hamburger (layar kecil) */}
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={menuOpen}
          aria-controls="menu-landing"
          className="ml-auto inline-flex h-11 w-11 shrink-0 items-center justify-center border-2 border-cream hover:bg-steel lg:hidden"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            strokeLinecap="round"
          >
            {menuOpen ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Panel menu layar kecil */}
      {menuOpen && (
        <div id="menu-landing" className="border-t border-cream/20 lg:hidden">
          <nav
            aria-label="Navigasi halaman"
            className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3"
          >
            {LINK_ANCHOR.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={tutup}
                className="rounded px-3 py-2.5 font-display text-xl uppercase tracking-wide hover:bg-steel"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="mx-auto flex max-w-6xl flex-col gap-3 border-t border-cream/20 px-4 py-3">
            {user && (
              <span className="min-w-0 break-all text-sm">
                {user.nama ?? user.email}
              </span>
            )}
            <div className="flex gap-2">{tombolAkun(true)}</div>
          </div>
        </div>
      )}
    </header>
  )
}

function Hero() {
  const { user } = useAuth()

  return (
    <section id="beranda" className="scroll-mt-24 bg-ink text-cream">
      <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <p className="font-display text-2xl tracking-widest text-mustard">
          SEWA MOTOR & MOBIL
        </p>
        <h1 className="mt-2 max-w-3xl font-display text-6xl leading-none tracking-wide md:text-8xl">
          Rental Sinar Jaya Abadi
        </h1>
        <div className="mt-3 h-2 w-32 bg-racing" />
        <p className="mt-5 max-w-2xl text-lg text-cream/90">
          Ajukan sewa motor atau mobil secara online, pantau statusnya dari
          pengajuan sampai pengembalian, dan biarkan sistem menghitung biaya
          serta stok dengan akurat.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href="#katalog"
            className="border-2 border-mustard bg-mustard px-6 py-2 font-display text-2xl tracking-wide text-ink shadow-[4px_4px_0_0_var(--color-racing)] hover:bg-flame"
          >
            Lihat Katalog
          </a>
          <Link
            to={user ? '/penyewaan/baru' : '/daftar'}
            className="border-2 border-cream px-6 py-2 font-display text-2xl tracking-wide hover:bg-steel"
          >
            {user ? 'Ajukan Sewa' : 'Daftar Sekarang'}
          </Link>
        </div>
      </div>
    </section>
  )
}

const KEUNGGULAN: { judul: string; isi: string }[] = [
  {
    judul: 'Stok akurat',
    isi: 'Stok dikurangi saat disetujui dan dikembalikan saat selesai, sehingga tidak ada dobel pemesanan.',
  },
  {
    judul: 'Motor + mobil sekali ajuan',
    isi: 'Satu pengajuan bisa memuat beberapa jenis kendaraan, misalnya 2 motor dan 1 mobil.',
  },
  {
    judul: 'Biaya otomatis',
    isi: 'Total biaya dan denda keterlambatan dihitung oleh sistem, tanpa tebak-tebakan.',
  },
  {
    judul: 'Status transparan',
    isi: 'Pantau pengajuanmu mulai dari DIAJUKAN sampai DIKEMBALIKAN.',
  },
]

function Keunggulan() {
  return (
    <section className="bg-paper py-12">
      <div className="mx-auto grid max-w-6xl gap-4 px-4 sm:grid-cols-2 lg:grid-cols-4">
        {KEUNGGULAN.map((k) => (
          <div
            key={k.judul}
            className="border-2 border-ink bg-cream p-4 shadow-[4px_4px_0_0_var(--color-mustard)]"
          >
            <h3 className="font-display text-2xl tracking-wide">{k.judul}</h3>
            <p className="mt-1 text-sm text-steel">{k.isi}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

function Footer() {
  const { user } = useAuth()

  return (
    <footer className="border-t-4 border-mustard bg-ink text-cream">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-sm">
        <div>
          <p className="font-display text-2xl tracking-wide">
            {INFO_USAHA.nama}
          </p>
          <p className="text-cream/70">
            © {new Date().getFullYear()} {INFO_USAHA.nama}
          </p>
        </div>

        <nav aria-label="Tautan footer" className="flex flex-wrap gap-4">
          {LINK_ANCHOR.map((l) => (
            <a key={l.href} href={l.href} className="hover:text-mustard">
              {l.label}
            </a>
          ))}
          {user ? (
            <Link
              to={user.role === 'ADMIN' ? '/' : '/penyewaan'}
              className="hover:text-mustard"
            >
              {user.role === 'ADMIN' ? 'Dashboard' : 'Penyewaan Saya'}
            </Link>
          ) : (
            <>
              <Link to="/login" className="hover:text-mustard">
                Masuk
              </Link>
              <Link to="/daftar" className="hover:text-mustard">
                Daftar
              </Link>
            </>
          )}
        </nav>
      </div>
    </footer>
  )
}

export default function Landing() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <Hero />
        <Keunggulan />
        <KatalogBerjalan />
        <Tutorial />
        <Faq />
        <Kontak />
      </main>
      <Footer />
    </div>
  )
}