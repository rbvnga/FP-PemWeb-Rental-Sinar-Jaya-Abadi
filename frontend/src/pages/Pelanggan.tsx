import { useCallback, useEffect, useState } from 'react'
import type { FormEvent, ChangeEvent } from 'react'
import { ApiError, api } from '../lib/api'
import type { DataResponse, FieldErrors, Pelanggan } from '../types'
import ConfirmDialog from '../components/ConfirmDialog'
import DataTable from '../components/DataTable'
import type { Column } from '../components/DataTable'
import EmptyState from '../components/EmptyState'
import FilterBar, { filterInputClass } from '../components/FilterBar'
import Loading from '../components/Loading'
import Pagination from '../components/Pagination'

const LIMIT = 10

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
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [target, setTarget] = useState<Pelanggan | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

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

  function openDelete(item: Pelanggan) {
    setTarget(item)
    setDeleteError('')
  }

  async function handleDelete() {
    if (!target) return
    setDeleting(true)
    setDeleteError('')

    try {
      await api.delete(`/pelanggan/${target.id}`)
      setTarget(null)
      await loadPelanggan()
    } catch (err) {
      setDeleteError(
        err instanceof ApiError ? err.message : 'Gagal menghapus pelanggan.',
      )
    } finally {
      setDeleting(false)
    }
  }

  // Pencarian diproses di browser karena seluruh pelanggan sudah dimuat
  const kata = q.trim().toLowerCase()
  const filtered = pelanggan.filter(
    (p) =>
      !kata ||
      p.nama.toLowerCase().includes(kata) ||
      p.noHp.includes(kata) ||
      p.noKtp.includes(kata),
  )

  function resetFilter() {
    setQ('')
    setPage(1)
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / LIMIT))
  const currentPage = Math.min(page, totalPages)
  const pageRows = filtered.slice((currentPage - 1) * LIMIT, currentPage * LIMIT)

  const columns: Column<Pelanggan>[] = [
  {
    header: 'No.',
    render: (item) => filtered.indexOf(item) + 1,
  },
  {
    header: 'Nama Pelanggan',
    render: (item) => <span className="font-semibold">{item.nama}</span>,
  },
  {
    header: 'Nomor HP',
    render: (item) => item.noHp,
  },
  {
    header: 'Nomor KTP',
    render: (item) => item.noKtp,
  },
  {
    header: 'Riwayat Sewa',
    render: (item) => `${item._count?.penyewaan ?? 0} transaksi`,
  },
  {
    header: 'Aksi',
    render: (item) => (
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => openEditModal(item)}
          className="border-2 border-ink px-2 py-0.5 text-xs font-semibold hover:bg-mustard"
        >
          Ubah
        </button>

        <button
          type="button"
          onClick={() => openDelete(item)}
          className="border-2 border-racing px-2 py-0.5 text-xs font-semibold text-racing hover:bg-racing hover:text-cream"
        >
          Hapus
        </button>
      </div>
    ),
  },
]

  return (
    <section className="space-y-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-5xl tracking-wide">
            Data Pelanggan
          </h1>
          <div className="mt-1 h-1.5 w-24 bg-mustard" />
        </div>

        <div className="flex flex-col items-end gap-3">
          <p className="font-display text-lg tracking-widest text-racing">
            TOTAL: {pelanggan.length} PELANGGAN
          </p>

          <button
            type="button"
            onClick={openCreateModal}
            className="border-2 border-ink bg-racing px-4 py-2 font-display text-xl tracking-wide text-cream shadow-[4px_4px_0_0_var(--color-ink)] hover:bg-flame"
          >
            + Tambah pelanggan
          </button>
        </div>
      </div>

      {error && !modalOpen && (
        <p
          role="alert"
          className="mb-4 border-2 border-racing bg-racing/10 px-4 py-3 text-sm text-racing"
        >
          {error}
        </p>
      )}

      {loading ? (
        <Loading />
      ) : pelanggan.length === 0 ? (
        <EmptyState
          title="Pelanggan tidak ditemukan"
          message="Belum ada data pelanggan yang tersedia."
        />
      ) : (
        <div>
          <FilterBar onReset={resetFilter}>
            <label className="flex min-w-48 flex-1 flex-col text-xs font-semibold uppercase">
              Cari nama / nomor HP / KTP
              <input
                value={q}
                onChange={(e) => {
                  setQ(e.target.value)
                  setPage(1)
                }}
                placeholder="contoh: Budi, 0812"
                className={`${filterInputClass} mt-1 font-normal normal-case`}
              />
            </label>
          </FilterBar>

          {filtered.length === 0 ? (
            <EmptyState
              title="Pelanggan tidak ditemukan"
              message="Tidak ada pelanggan yang cocok dengan pencarian. Coba ubah kata kunci atau reset pencarian."
            />
          ) : (
            <>
              <DataTable columns={columns} rows={pageRows} rowKey={(item) => item.id} />
              <Pagination page={currentPage} totalPages={totalPages} showTotal={false} onChange={setPage} />
            </>
          )}
        </div>
      )}

      <ConfirmDialog
        open={target !== null}
        title="Hapus pelanggan?"
        message={
          <>
            Pelanggan <strong>{target?.nama}</strong> akan dihapus permanen. Tindakan ini tidak dapat diurungkan.
          </>
        }
        confirmLabel="Hapus"
        danger
        loading={deleting}
        error={deleteError}
        onConfirm={handleDelete}
        onCancel={() => setTarget(null)}
      />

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
