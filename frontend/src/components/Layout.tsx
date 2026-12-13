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

const MENU: MenuItem[] = [
  { to: '/', label: 'Dashboard', roles: ['ADMIN'] },
  { to: '/penyewaan', label: 'Penyewaan', roles: ['ADMIN', 'PELANGGAN'] },
  { to: '/kendaraan', label: 'Kendaraan', roles: ['ADMIN', 'PELANGGAN'] },
  { to: '/kategori', label: 'Kategori', roles: ['ADMIN'] },
  { to: '/pelanggan', label: 'Pelanggan', roles: ['ADMIN'] },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  const items = MENU.filter((item) => user && item.roles.includes(user.role))
    return ( 
    <div className="min-h-screen">
      <header className="border-b-4 border-mustard bg-ink text-cream">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-6 px-4 py-3">
          <span className="flex items-center gap-2 font-display tracking-wide">
            <img
              src={logoSJA}
              alt="Logo Sinar Jaya Abadi"
              className="h-14 w-14 shrink-0 object-contain"
            />
            <span className="leading-none">
              <span className="block text-sm text-mustard">RENTAL</span>
              <span className="block text-2xl">SINAR JAYA ABADI</span>
            </span>
          </span>

          <nav className="flex flex-1 flex-wrap gap-1">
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
            <div className="flex items-center gap-3 text-sm">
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
        </div>
      </header>

      
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>

      <VehicleFlyby />
    </div>
  )
  
}