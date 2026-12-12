import { useEffect, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ErrorAlert from '../components/ErrorAlert'
import Field from '../components/Field'
import Loading from '../components/Loading'
import { api, ApiError } from '../lib/api'
import type { DataResponse, FieldErrors, Kendaraan } from '../types'
import type { OpsiKategori } from '../types/kendaraan'

interface FormState {
  kategoriId: string
  nama: string
  merek: string
  hargaPerHari: string
  stokTotal: string
  aktif: boolean
}

const EMPTY_FORM: FormState = {
  kategoriId: '',
  nama: '',
  merek: '',
  hargaPerHari: '',
  stokTotal: '',
  aktif: true,
}

function isBulatTidakNegatif(value: string): boolean {
  return value.trim() !== '' && Number.isInteger(Number(value)) && Number(value) >= 0
}

export default function KendaraanForm() {
  const { id } = useParams()
  const isEdit = id !== undefined
  const navigate = useNavigate()

  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [awal, setAwal] = useState<Kendaraan | null>(null)
  const [kategoriOpsi, setKategoriOpsi] = useState<OpsiKategori[]>([])
  const [errors, setErrors] = useState<FieldErrors>({})
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  // Ambil opsi kategori dan (saat edit) data kendaraan lama
  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setLoadError('')
      try {
        const opsi = await api.get<{ data: OpsiKategori[] }>('/opsi/kategori')
        if (cancelled) return
        setKategoriOpsi(opsi.data)

        if (isEdit) {
          const res = await api.get<DataResponse<Kendaraan>>(`/kendaraan/${id}`)
          if (cancelled) return
          const k = res.data
          setAwal(k)
          setForm({
            kategoriId: String(k.kategoriId),
            nama: k.nama,
            merek: k.merek,
            hargaPerHari: String(k.hargaPerHari),
            stokTotal: String(k.stokTotal),
            aktif: k.aktif,
          })
        }
      } catch (err) {
        if (!cancelled) setLoadError(err instanceof ApiError ? err.message : 'Gagal memuat data form.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [id, isEdit, reloadKey])

  function handleChange(e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  // Validasi ringan di browser supaya pesan langsung muncul; aturan resmi tetap di backend
  function validasiLokal(): FieldErrors {
    const err: FieldErrors = {}
    if (!form.kategoriId) err.kategoriId = 'Kategori wajib dipilih.'
    if (!form.nama.trim()) err.nama = 'Nama kendaraan wajib diisi.'
    if (!form.merek.trim()) err.merek = 'Merek kendaraan wajib diisi.'
    if (!isBulatTidakNegatif(form.hargaPerHari) || Number(form.hargaPerHari) === 0)
      err.hargaPerHari = 'Harga per hari harus bilangan bulat lebih dari 0.'
    if (!isBulatTidakNegatif(form.stokTotal)) err.stokTotal = 'Stok total harus bilangan bulat, minimal 0.'
    return err
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setMessage('')

    const lokal = validasiLokal()
    setErrors(lokal)
    if (Object.keys(lokal).length > 0) return

    // stokTersedia tidak dikirim: backend yang menyesuaikannya dari stokTotal
    const body = {
      kategoriId: Number(form.kategoriId),
      nama: form.nama.trim(),
      merek: form.merek.trim(),
      hargaPerHari: Number(form.hargaPerHari),
      stokTotal: Number(form.stokTotal),
      ...(isEdit ? { aktif: form.aktif } : {}),
    }

    setSubmitting(true)
    try {
      const res = isEdit
        ? await api.put<DataResponse<Kendaraan>>(`/kendaraan/${id}`, body)
        : await api.post<DataResponse<Kendaraan>>('/kendaraan', body)
      navigate(`/kendaraan/${res.data.id}`, {
        replace: true,
        state: { flash: isEdit ? 'Kendaraan berhasil diperbarui.' : 'Kendaraan berhasil ditambahkan.' },
      })
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.errors)
        setMessage(err.message)
      } else {
        setMessage('Terjadi kesalahan saat menyimpan.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <Loading />
  if (loadError) return <ErrorAlert message={loadError} onRetry={() => setReloadKey((k) => k + 1)} />

  const stokDisewa = awal ? awal.stokTotal - awal.stokTersedia : 0
  const stokBaru = Number(form.stokTotal)
  const perkiraanTersedia = isBulatTidakNegatif(form.stokTotal) ? stokBaru - stokDisewa : null

  return (
    <div className="mx-auto max-w-xl">
      <Link to={isEdit ? `/kendaraan/${id}` : '/kendaraan'} className="text-sm font-semibold text-steel hover:underline">
        ‹ Kembali
      </Link>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-2 space-y-4 border-4 border-ink bg-paper p-6 shadow-[8px_8px_0_0_var(--color-racing)]"
      >
        <div>
          <h1 className="font-display text-5xl tracking-wide">{isEdit ? 'Ubah kendaraan' : 'Tambah kendaraan'}</h1>
          <div className="mt-1 h-1.5 bg-mustard" />
        </div>

        {message && (
          <p role="alert" className="border-2 border-racing bg-racing/10 px-3 py-2 text-sm text-racing">
            {message}
          </p>
        )}

        <label className="block text-sm">
          <span className="mb-1 block font-semibold uppercase tracking-wide">Kategori</span>
          <select
            name="kategoriId"
            value={form.kategoriId}
            onChange={handleChange}
            aria-invalid={errors.kategoriId ? true : undefined}
            className={`w-full border-2 bg-white px-3 py-2 focus:outline-none focus:ring-4 focus:ring-mustard ${
              errors.kategoriId ? 'border-racing' : 'border-ink'
            }`}
          >
            <option value="">-- Pilih kategori --</option>
            {kategoriOpsi.map((k) => (
              <option key={k.id} value={k.id}>
                {k.nama} ({k.jenis})
              </option>
            ))}
          </select>
          {errors.kategoriId && <span className="mt-1 block text-sm text-racing">{errors.kategoriId}</span>}
        </label>

        <Field label="Nama kendaraan" name="nama" value={form.nama} onChange={handleChange} error={errors.nama} />
        <Field label="Merek" name="merek" value={form.merek} onChange={handleChange} error={errors.merek} />
        <Field
          label="Harga per hari (Rp)"
          name="hargaPerHari"
          type="number"
          value={form.hargaPerHari}
          onChange={handleChange}
          error={errors.hargaPerHari}
        />
        <Field
          label="Stok total"
          name="stokTotal"
          type="number"
          value={form.stokTotal}
          onChange={handleChange}
          error={errors.stokTotal}
        />

        {isEdit && awal ? (
          <p className="border-2 border-dashed border-steel px-3 py-2 text-xs text-steel">
            Saat ini {awal.stokTersedia} dari {awal.stokTotal} unit tersedia ({stokDisewa} sedang disewa). Stok tersedia
            tidak diisi manual: backend menyesuaikannya dengan selisih stok total
            {perkiraanTersedia !== null && (
              <>
                {' '}
                → perkiraan tersedia menjadi{' '}
                <strong className={perkiraanTersedia < 0 ? 'text-racing' : 'text-ink'}>{perkiraanTersedia}</strong>
                {perkiraanTersedia < 0 && ' (akan ditolak karena negatif)'}
              </>
            )}
            .
          </p>
        ) : (
          <p className="text-xs text-steel">Stok tersedia otomatis sama dengan stok total saat kendaraan dibuat.</p>
        )}

        {isEdit && (
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={form.aktif}
              onChange={(e) => setForm((prev) => ({ ...prev, aktif: e.target.checked }))}
              className="h-4 w-4 accent-racing"
            />
            Kendaraan aktif (bisa dipilih di pengajuan baru)
          </label>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full border-2 border-ink bg-racing py-2 font-display text-2xl tracking-wide text-cream shadow-[4px_4px_0_0_var(--color-ink)] hover:bg-flame disabled:opacity-60"
        >
          {submitting ? 'Menyimpan...' : 'Simpan'}
        </button>
      </form>
    </div>
  )
}