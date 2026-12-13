import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50">
      <h1 className="text-5xl font-bold text-slate-800">404</h1>
      <p className="text-slate-600">Halaman tidak ditemukan.</p>
      <Link to="/" className="text-blue-600 hover:underline">
        Kembali
      </Link>
    </div>
  )
}   