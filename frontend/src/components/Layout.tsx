import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import type { Role } from '../types'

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
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
          <span className="text-lg font-bold text-blue-700">RentalKu</span>

          <nav className="flex flex-1 flex-wrap gap-1">
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `rounded-md px-3 py-1.5 text-sm font-medium ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {user && (
            <div className="flex items-center gap-3 text-sm">
              <span className="text-slate-600">
                {user.nama ?? user.email}{' '}
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">{user.role}</span>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-slate-100"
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
    </div>
  )
}