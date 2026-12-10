    import { Link } from 'react-router-dom'

export default function Forbidden() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50">
      <h1 className="text-5xl font-bold text-slate-800">403</h1>
      <p className="text-slate-600">Anda tidak memiliki akses ke halaman ini.</p>
      <Link to="/" className="text-blue-600 hover:underline">
        Kembali
      </Link>
    </div>
  )
}