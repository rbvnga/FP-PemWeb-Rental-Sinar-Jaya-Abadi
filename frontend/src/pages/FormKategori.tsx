import { useEffect, useState } from 'react'
import type { FormEvent, ChangeEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Field from '../components/Field'
import { ApiError, api } from '../lib/api'
import type {
  DataResponse,
  FieldErrors,
  Kategori,
  JenisKendaraan,
} from '../types'

export default function FormKategori() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)

  const [nama, setNama] = useState('')
  const [jenis, setJenis] = useState<JenisKendaraan>('MOTOR')
  const [loading, setLoading] = useState(isEdit)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})

  useEffect(() => {
    if (!id) return

    async function loadKategori() {
      try {
        const response = await api.get<DataResponse<Kategori>>(
          `/kategori/${id}`,
        )

        setNama(response.data.nama)
        setJenis(response.data.jenis)
      } catch (err) {
        setError(
          err instanceof ApiError
            ? err.message
            : 'Gagal mengambil data kategori.',
        )
      } finally {
        setLoading(false)
      }
    }

    void loadKategori()
  }, [id])

  function handleNamaChange(e: ChangeEvent<HTMLInputElement>) {
    setNama(e.target.value)
    setFieldErrors((current) => ({ ...current, nama: '' }))
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setFieldErrors({})

    const trimmedNama = nama.trim()

    if (!trimmedNama) {
      setFieldErrors({ nama: 'Nama kategori wajib diisi.' })
      return
    }

    setSubmitting(true)

    try {
      const payload = {
        nama: trimmedNama,
        jenis,
      }

      if (isEdit) {
        await api.put(`/kategori/${id}`, payload)
      } else {
        await api.post('/kategori', payload)
      }

      navigate('/kategori', {
        replace: true,
        state: {
          message: isEdit
            ? 'Kategori berhasil diperbarui.'
            : 'Kategori berhasil ditambahkan.',
        },
      })
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
        setFieldErrors(err.errors ?? {})
      } else {
        setError('Terjadi kesalahan. Silakan coba lagi.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <p>Memuat data kategori...</p>
  }

  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <div>
        <p className="font-display text-lg tracking-widest text-racing">
          MASTER DATA
        </p>

        <h1 className="font-display text-5xl tracking-wide">
          {isEdit ? 'Edit Kategori' : 'Tambah Kategori'}
        </h1>

        <p className="mt-1 text-sm text-steel">
          {isEdit
            ? 'Perbarui informasi kategori kendaraan.'
            : 'Masukkan informasi kategori kendaraan baru.'}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 border-2 border-ink bg-white p-6 shadow-[5px_5px_0_0_var(--color-ink)]"
      >
        {error && (
          <p
            role="alert"
            className="border-2 border-racing bg-racing/10 px-4 py-3 text-sm text-racing"
          >
            {error}
          </p>
        )}

        <Field
          label="Nama Kategori"
          name="nama"
          value={nama}
          onChange={handleNamaChange}
          error={fieldErrors.nama}
        />

        <label className="block text-sm">
          <span className="mb-1 block font-semibold uppercase tracking-wide">
            Jenis Kendaraan
          </span>

          <select
            value={jenis}
            onChange={(e) => setJenis(e.target.value as JenisKendaraan)}
            className="w-full border-2 border-ink bg-white px-3 py-2 focus:outline-none focus:ring-4 focus:ring-mustard"
          >
            <option value="MOTOR">Motor</option>
            <option value="MOBIL">Mobil</option>
          </select>
        </label>

        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <Link
            to="/kategori"
            className="border-2 border-ink px-5 py-2 font-semibold hover:bg-cream"
          >
            Batal
          </Link>

          <button
            type="submit"
            disabled={submitting}
            className="border-2 border-ink bg-racing px-5 py-2 font-display text-xl tracking-wide text-cream shadow-[3px_3px_0_0_var(--color-ink)] hover:bg-flame disabled:opacity-50"
          >
            {submitting
              ? 'Menyimpan...'
              : isEdit
                ? 'Simpan Perubahan'
                : 'Tambah Kategori'}
          </button>
        </div>
      </form>
    </section>
  )
}