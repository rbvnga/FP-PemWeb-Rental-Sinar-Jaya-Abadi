import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import Field from '../components/Field'
import { useAuth } from '../context/AuthContext'
import { api, ApiError } from '../lib/api'
import type { FieldErrors } from '../types'
import GaugePanel from '../components/GaugePanel'

interface FormState {
  nama: string
  email: string
  noHp: string
  noKtp: string
  password: string
}

const EMPTY_FORM: FormState = { nama: '', email: '', noHp: '', noKtp: '', password: '' }

export default function Daftar() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to={user.role === 'ADMIN' ? '/' : '/kendaraan'} replace />

    function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setErrors({})
    setMessage('')
    setSubmitting(true)
    try {
      await api.post('/auth/register', form)
      navigate('/login', { replace: true, state: { registered: true } })
    } catch (err) {
      if (err instanceof ApiError) {
        setMessage(err.message)
        setErrors(err.errors)
      } else {
        setMessage('Terjadi kesalahan.')
      }
    } finally {
      setSubmitting(false)
    }
  }  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <GaugePanel />
      <div className="flex items-center justify-center px-4 py-8">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-4 border-4 border-ink bg-paper p-6 shadow-[8px_8px_0_0_var(--color-racing)]"
      >
        <div>
          <p className="font-display text-xl tracking-wide text-racing">Rental Sinar Jaya Abadi</p>
          <h1 className="font-display text-5xl tracking-wide">Daftar</h1>
          <div className="mt-1 h-1.5 bg-mustard" />
        </div>

        {message && (
          <p role="alert" className="border-2 border-racing bg-racing/10 px-3 py-2 text-sm text-racing">
            {message}
          </p>
        )}

        <Field label="Nama lengkap" name="nama" value={form.nama} onChange={handleChange} error={errors.nama} />
        <Field label="Email" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} />
        <Field label="No HP" name="noHp" value={form.noHp} onChange={handleChange} error={errors.noHp} />
        <Field label="No KTP" name="noKtp" value={form.noKtp} onChange={handleChange} error={errors.noKtp} />
        <Field label="Password" name="password" type="password" value={form.password} onChange={handleChange} error={errors.password} />

        <button
          type="submit"
          disabled={submitting}
          className="w-full border-2 border-ink bg-racing py-2 font-display text-2xl tracking-wide text-cream shadow-[4px_4px_0_0_var(--color-ink)] hover:bg-flame disabled:opacity-60"
        >
          {submitting ? 'Memproses...' : 'Daftar'}
        </button>

        <p className="text-center text-sm">
          Sudah punya akun?{' '}
          <Link to="/login" className="font-semibold text-racing hover:underline">
            Masuk
          </Link>
        </p>
      </form>
      </div>
    </div>
  )
}