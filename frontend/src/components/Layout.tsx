import { useState } from 'react'
import logoSJA from '../assets/sja-logo.webp'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import type { Role } from '../types'
import VehicleFlyby from './VehicleFlyby'

interface MenuItem {
  to: string
  label: string
  roles: Role[]
}

// Beranda selalu menjadi menu pertama, tepat di sebelah logo
const MENU: MenuItem[] = [
  { to: '/beranda', label: 'Beranda', roles: ['ADMIN', 'PELANGGAN'] },
  { to: '/', label: 'Dashboard', roles: ['ADMIN'] },
  { to: '/penyewaan', label: 'Penyewaan', roles: ['ADMIN', 'PELANGGAN'] },
  { to: '/kendaraan', label: 'Kendaraan', roles: ['ADMIN', 'PELANGGAN'] },
  { to: '/kategori', label: 'Kategori', roles: ['ADMIN'] },
  { to: '/pelanggan', label: 'Pelanggan', roles: ['ADMIN'] },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  function handleLogout() {
    setMenuOpen(false)
    logout()
    navigate('/login', { replace: true })
  }

  const items = MENU.filter((item) => user && item.roles.includes(user.role))

  return (
    <div className="min-h-screen">
      <header className="border-b-4 border-mustard bg-ink text-cream">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 lg:gap-6">
          {/* Logo */}
          <span className="flex min-w-0 items-center gap-2 font-display tracking-wide">
            <img
              src={logoSJA}
              alt="Logo Sinar Jaya Abadi"
              className="h-11 w-11 shrink-0 object-contain sm:h-14 sm:w-14"
            />
            <span className="min-w-0 leading-none">
              <span className="block text-xs text-mustard sm:text-sm">RENTAL</span>
              <span className="block truncate text-lg min-[400px]:text-xl sm:text-2xl">
                SINAR JAYA ABADI
              </span>
            </span>
          </span>

          {/* Menu desktop (layar lebar) */}
          <nav aria-label="Menu utama" className="hidden flex-1 gap-1 lg:flex">
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `rounded px-3 py-1 font-display text-lg uppercase tracking-wide ${
                    isActive ? 'bg-mustard text-ink' : 'text-cream hover:bg-steel'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {user && (
            <div className="hidden items-center gap-3 text-sm lg:flex">
              <span>
                {user.nama ?? user.email}{' '}
                <span className="bg-racing px-1.5 py-0.5 text-xs font-semibold">{user.role}</span>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="border-2 border-cream px-3 py-1 font-display text-lg tracking-wide hover:bg-racing"
              >
                Keluar
              </button>
            </div>
          )}

          {/* Tombol hamburger (layar kecil) */}
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={menuOpen}
            aria-controls="menu-mobile"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center border-2 border-cream hover:bg-steel lg:hidden"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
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
          <div id="menu-mobile" className="border-t border-cream/20 lg:hidden">
            <nav aria-label="Menu utama" className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3">
              {items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded px-3 py-2.5 font-display text-xl uppercase tracking-wide ${
                      isActive ? 'bg-mustard text-ink' : 'text-cream hover:bg-steel'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            {user && (
              <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-cream/20 px-4 py-3 text-sm">
                <span className="min-w-0 break-all">
                  {user.nama ?? user.email}{' '}
                  <span className="bg-racing px-1.5 py-0.5 text-xs font-semibold">{user.role}</span>
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="border-2 border-cream px-4 py-1.5 font-display text-lg tracking-wide hover:bg-racing"
                >
                  Keluar
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>

      <VehicleFlyby />
    </div>
  )
}