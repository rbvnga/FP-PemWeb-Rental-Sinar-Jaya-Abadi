import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ApiError } from '../lib/api'


export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const registered = (location.state as { registered?: boolean } | null)?.registered === true

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to={user.role === 'ADMIN' ? '/' : '/kendaraan'} replace />

    async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const loggedIn = await login(email, password)
      navigate(loggedIn.role === 'ADMIN' ? '/' : '/kendaraan', { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Terjadi kesalahan.')
    } finally {
      setSubmitting(false)
    }
  }
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 pb-28">
      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-sm space-y-4 border-4 border-ink bg-paper p-6 shadow-[8px_8px_0_0_var(--color-racing)]"
      >
        <div>
            <p className="font-display text-xl tracking-wide text-racing">Rental Sinar Jaya Abadi</p>
            <h1 className="font-display text-5xl tracking-wide">Masuk</h1>
          <div className="mt-1 h-1.5 bg-mustard" />
        </div>

      {registered && !error && (
          <p role="status" className="border-2 border-ink bg-mustard/30 px-3 py-2 text-sm">
            Pendaftaran berhasil. Silakan masuk.
          </p>
        )}
        
        {error && (
          <p role="alert" className="border-2 border-racing bg-racing/10 px-3 py-2 text-sm text-racing">
            {error}
          </p>
        )}

        <label className="block text-sm">
          <span className="mb-1 block font-semibold uppercase tracking-wide">Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full border-2 border-ink bg-white px-3 py-2 focus:outline-none focus:ring-4 focus:ring-mustard"
          />
        </label>

        <label className="block text-sm">
          <span className="mb-1 block font-semibold uppercase tracking-wide">Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full border-2 border-ink bg-white px-3 py-2 focus:outline-none focus:ring-4 focus:ring-mustard"
          />
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="w-full border-2 border-ink bg-racing py-2 font-display text-2xl tracking-wide text-cream shadow-[4px_4px_0_0_var(--color-ink)] hover:bg-flame disabled:opacity-60"
        >
          {submitting ? 'Memproses...' : 'Masuk'}
        </button>

        <p className="text-center text-sm">
          Belum punya akun?{' '}
          <Link to="/daftar" className="font-semibold text-racing hover:underline">
            Daftar
          </Link>
        </p>
      </form>
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-28">
        <div className="absolute inset-x-0 bottom-0 h-12 bg-ink" />
        <div className="absolute inset-x-0 bottom-5 h-1 animate-road bg-[repeating-linear-gradient(90deg,var(--color-mustard)_0_40px,transparent_40px_80px)] motion-reduce:animate-none" />
        <Car className="absolute bottom-11 left-0 w-40 animate-drive motion-reduce:animate-none" />
        <Motor className="absolute bottom-11 left-0 w-28 animate-drive-slow [animation-delay:-5s] motion-reduce:animate-none" />
      </div>
    </div>
  )
}

function Wheel({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g
      className="animate-spin motion-reduce:animate-none"
      style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
    >
      <circle cx={cx} cy={cy} r={r} className="fill-ink" />
      <circle cx={cx} cy={cy} r={r * 0.55} className="fill-cream" />
      <line x1={cx - r * 0.55} y1={cy} x2={cx + r * 0.55} y2={cy} className="stroke-ink" strokeWidth={2} />
      <line x1={cx} y1={cy - r * 0.55} x2={cx} y2={cy + r * 0.55} className="stroke-ink" strokeWidth={2} />
    </g>
  )
}

function Car({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 68" className={className} aria-hidden="true">
      <rect x={8} y={32} width={146} height={22} rx={6} className="fill-steel" />
      <path d="M26 32 L38 12 L112 12 Q124 12 132 32 Z" className="fill-steel" />
      <path d="M42 30 L50 17 L75 17 L75 30 Z" className="fill-cream" />
      <path d="M80 30 L80 17 L108 17 Q115 17 120 30 Z" className="fill-cream" />
      <line x1={78} y1={32} x2={78} y2={54} className="stroke-ink" strokeWidth={1.5} />
      <rect x={146} y={38} width={8} height={6} rx={2} className="fill-mustard" />
      <rect x={8} y={38} width={5} height={6} rx={1} className="fill-racing" />
      <circle cx={38} cy={54} r={15} className="fill-ink" />
      <circle cx={124} cy={54} r={15} className="fill-ink" />
      <Wheel cx={38} cy={54} r={12} />
      <Wheel cx={124} cy={54} r={12} />
    </svg>
  )
}

function Motor({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 70" className={className} aria-hidden="true">
      <path d="M24 52 L48 38 L72 38 L96 52" fill="none" className="stroke-ink" strokeWidth={4} strokeLinecap="round" />
      <path d="M96 52 L84 28" fill="none" className="stroke-ink" strokeWidth={4} strokeLinecap="round" />
      <path d="M40 34 L70 34 L74 41 L38 41 Z" className="fill-racing" />
      <line x1={52} y1={32} x2={60} y2={16} className="stroke-steel" strokeWidth={7} strokeLinecap="round" />
      <line x1={60} y1={18} x2={84} y2={27} className="stroke-steel" strokeWidth={4} strokeLinecap="round" />
      <circle cx={60} cy={9} r={6} className="fill-mustard" />
      <Wheel cx={24} cy={54} r={14} />
      <Wheel cx={96} cy={54} r={14} />
    </svg>
  )
}