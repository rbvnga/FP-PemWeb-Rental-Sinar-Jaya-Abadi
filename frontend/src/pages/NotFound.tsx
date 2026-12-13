import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function NotFound() {
  const { user } = useAuth()
  const home = user?.role === 'ADMIN' ? '/' : '/kendaraan'

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50">
      <h1 className="text-5xl font-bold text-slate-800">404</h1>
      <p className="text-slate-600">Halaman tidak ditemukan.</p>
      <Link to={home} className="text-blue-600 hover:underline">
        Kembali
      </Link>
    </div>
  )
}