import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ApiError } from '../lib/api'

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()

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
    <div className="flex min-h-screen items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-4 border-4 border-ink bg-paper p-6 shadow-[8px_8px_0_0_var(--color-racing)]"
      >
        <div>
            <p className="font-display text-xl tracking-wide text-racing">Rental Sinar Jaya Abadi</p>
            <h1 className="font-display text-5xl tracking-wide">Masuk</h1>
          <div className="mt-1 h-1.5 bg-mustard" />
        </div>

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
    </div>
  )
}