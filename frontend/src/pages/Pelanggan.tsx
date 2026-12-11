import { useCallback, useEffect, useState } from 'react'
import type { FormEvent, ChangeEvent } from 'react'
import { ApiError, api } from '../lib/api'
import type { DataResponse, FieldErrors, Pelanggan } from '../types'

interface FormData {
  nama: string
  noHp: string
  noKtp: string
}

const EMPTY_FORM: FormData = {
  nama: '',
  noHp: '',
  noKtp: '',
}

export default function PelangganPage() {
  const [pelanggan, setPelanggan] = useState<Pelanggan[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [selected, setSelected] = useState<Pelanggan | null>(null)
  const [form, setForm] = useState<FormData>(EMPTY_FORM)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const loadPelanggan = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get<DataResponse<Pelanggan[]>>('/pelanggan')
      setPelanggan(response.data)
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Gagal mengambil data pelanggan.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadPelanggan()
  }, [loadPelanggan])

  function openCreateModal() {
    setSelected(null)
    setForm(EMPTY_FORM)
    setFieldErrors({})
    setError('')
    setModalOpen(true)
  }

  function openEditModal(item: Pelanggan) {
    setSelected(item)
    setForm({
      nama: item.nama,
      noHp: item.noHp,
      noKtp: item.noKtp,
    })
    setFieldErrors({})
    setError('')
    setModalOpen(true)
  }

  function closeModal() {
    if (submitting) return
    setModalOpen(false)
    setSelected(null)
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))

    setFieldErrors((current) => ({
      ...current,
      [name]: '',
    }))
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setFieldErrors({})

    const payload = selected
    ? {
        nama: form.nama.trim(),
        noHp: form.noHp.trim(),
        }
    : {
        nama: form.nama.trim(),
        noHp: form.noHp.trim(),
        noKtp: form.noKtp.trim(),
        };

    const errors: FieldErrors = {}

    if (!payload.nama) {
      errors.nama = 'Nama pelanggan wajib diisi.'
    }

    if (!/^(\+62|62|0)8[1-9][0-9]{6,11}$/.test(payload.noHp)) {
      errors.noHp = 'Gunakan format nomor HP Indonesia yang valid.'
    }

    if (!selected && !/^\d{16}$/.test(form.noKtp)) {
      errors.noKtp = 'Nomor KTP harus terdiri dari 16 digit.'
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setSubmitting(true)

    try {
      if (selected) {
        await api.put(`/pelanggan/${selected.id}`, payload)
      } else {
        await api.post('/pelanggan', payload)
      }

      setModalOpen(false)
      setSelected(null)
      await loadPelanggan()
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

  async function handleDelete(item: Pelanggan) {
    const confirmed = window.confirm(
      `Yakin ingin menghapus pelanggan "${item.nama}"?`,
    )

    if (!confirmed) return

    setDeletingId(item.id)
    setError('')

    try {
      await api.delete(`/pelanggan/${item.id}`)
      await loadPelanggan()
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Gagal menghapus pelanggan.',
      )
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-display text-lg tracking-widest text-racing">
            MASTER DATA
          </p>
          <h1 className="font-display text-5xl tracking-wide">
            Data Pelanggan
          </h1>
          <p className="mt-1 text-sm text-steel">
            Kelola informasi pelanggan Rental Sinar Jaya Abadi.
          </p>
        </div>

        <div className="flex flex-col items-end gap-3">
        <p className="font-display text-lg tracking-widest text-racing">
            TOTAL: {pelanggan.length} PELANGGAN
        </p>

        <button
            type="button"
            onClick={openCreateModal}
            className="border-2 border-ink bg-racing px-5 py-2 font-display text-xl tracking-wide text-cream shadow-[4px_4px_0_0_var(--color-ink)] hover:bg-flame"
        >
            + Tambah Pelanggan
        </button>
        </div>
      </div>

      {error && !modalOpen && (
        <p
          role="alert"
          className="border-2 border-racing bg-racing/10 px-4 py-3 text-sm text-racing"
        >
          {error}
        </p>
      )}

      <div className="overflow-x-auto border-2 border-ink bg-white shadow-[5px_5px_0_0_var(--color-ink)]">
        <table className="w-full text-left text-sm">
          <thead className="bg-ink text-cream">
            <tr>
              <th className="px-4 py-3">No.</th>
              <th className="px-4 py-3">Nama Pelanggan</th>
              <th className="px-4 py-3">Nomor HP</th>
              <th className="px-4 py-3">Nomor KTP</th>
              <th className="px-4 py-3">Riwayat Sewa</th>
              <th className="px-4 py-3 text-center">Aksi</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center">
                  Memuat data pelanggan...
                </td>
              </tr>
            ) : pelanggan.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-steel">
                  Belum ada data pelanggan.
                </td>
              </tr>
            ) : (
              pelanggan.map((item, index) => (
                <tr
                  key={item.id}
                  className="border-t border-slate-200 hover:bg-cream/60"
                >
                  <td className="px-4 py-3">{index + 1}</td>
                  <td className="px-4 py-3 font-semibold">{item.nama}</td>
                  <td className="px-4 py-3">{item.noHp}</td>
                  <td className="px-4 py-3">{item.noKtp}</td>
                  <td className="px-4 py-3">
                    {item._count?.penyewaan ?? 0} transaksi
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="border border-ink bg-mustard px-3 py-1 font-semibold hover:bg-amber-300"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        disabled={deletingId === item.id}
                        onClick={() => void handleDelete(item)}
                        className="border border-ink bg-racing px-3 py-1 font-semibold text-white hover:bg-flame disabled:opacity-50"
                      >
                        {deletingId === item.id ? 'Menghapus...' : 'Hapus'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/60 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal()
          }}
        >
          <form
            onSubmit={handleSubmit}
            className="my-auto w-full max-w-lg space-y-5 border-4 border-ink bg-paper p-6 shadow-[8px_8px_0_0_var(--color-racing)]"
          >
            <div>
              <p className="font-display text-lg tracking-widest text-racing">
                MASTER DATA
              </p>
              <h2 className="font-display text-4xl tracking-wide">
                {selected ? 'Edit Pelanggan' : 'Tambah Pelanggan'}
              </h2>
              <div className="mt-1 h-1.5 bg-mustard" />
            </div>

            {error && (
              <p
                role="alert"
                className="border-2 border-racing bg-racing/10 px-3 py-2 text-sm text-racing"
              >
                {error}
              </p>
            )}

            <label className="block text-sm">
              <span className="mb-1 block font-semibold uppercase tracking-wide">
                Nama Pelanggan
              </span>
              <input
                name="nama"
                value={form.nama}
                onChange={handleChange}
                required
                className={`w-full border-2 bg-white px-3 py-2 focus:outline-none focus:ring-4 focus:ring-mustard ${
                  fieldErrors.nama ? 'border-racing' : 'border-ink'
                }`}
              />
              {fieldErrors.nama && (
                <span className="mt-1 block text-sm text-racing">
                  {fieldErrors.nama}
                </span>
              )}
            </label>

            <label className="block text-sm">
              <span className="mb-1 block font-semibold uppercase tracking-wide">
                Nomor HP
              </span>
              <input
                name="noHp"
                type="tel"
                value={form.noHp}
                onChange={handleChange}
                placeholder="Contoh: 081234567890"
                required
                className={`w-full border-2 bg-white px-3 py-2 focus:outline-none focus:ring-4 focus:ring-mustard ${
                  fieldErrors.noHp ? 'border-racing' : 'border-ink'
                }`}
              />
              {fieldErrors.noHp && (
                <span className="mt-1 block text-sm text-racing">
                  {fieldErrors.noHp}
                </span>
              )}
            </label>

            <label className="block text-sm">
            <span className="mb-1 block font-semibold uppercase tracking-wide">
                Nomor KTP (16 digit)
                {selected && ' - Tidak dapat diubah'}
            </span>
            <input
                name="noKtp"
                value={form.noKtp}
                onChange={handleChange}
                maxLength={16}
                inputMode="numeric"
                placeholder="Masukkan 16 digit NIK"
                required={!selected}
                readOnly={Boolean(selected)}
                className={`w-full border-2 px-3 py-2 focus:outline-none focus:ring-4 focus:ring-mustard ${
                selected
                    ? 'cursor-not-allowed border-slate-300 bg-slate-100'
                    : `bg-white ${fieldErrors.noKtp ? 'border-racing' : 'border-ink'}`
                }`}
            />
            {fieldErrors.noKtp && (
                <span className="mt-1 block text-sm text-racing">
                {fieldErrors.noKtp}
                </span>
            )}
            </label>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={closeModal}
                disabled={submitting}
                className="border-2 border-ink px-4 py-2 font-semibold hover:bg-cream disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="border-2 border-ink bg-racing px-5 py-2 font-display text-xl tracking-wide text-cream shadow-[3px_3px_0_0_var(--color-ink)] hover:bg-flame disabled:opacity-50"
              >
                {submitting
                  ? 'Menyimpan...'
                  : selected
                    ? 'Simpan Perubahan'
                    : 'Tambah Pelanggan'}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  )
}
