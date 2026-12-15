
import { useCallback, useEffect, useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import DataTable from '../components/DataTable'
import type { Column } from '../components/DataTable'
import EmptyState from '../components/EmptyState'
import FilterBar, { filterInputClass } from '../components/FilterBar'
import FormModal from '../components/FormModal'
import Loading from '../components/Loading'
import Pagination from '../components/Pagination'
import Select from '../components/Select'
import { ApiError, api } from '../lib/api'
import type { DataResponse, FieldErrors, JenisKendaraan, Kategori } from '../types'

const LIMIT = 10

export default function KategoriPage() {
  const [kategori, setKategori] = useState<Kategori[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [jenisFilter, setJenisFilter] = useState<JenisKendaraan | ''>('')

  // Tambah / ubah (modal)
  const [formTarget, setFormTarget] = useState<Kategori | 'baru' | null>(null)
  const [flash, setFlash] = useState('')
  const [nama, setNama] = useState('')
  const [jenis, setJenis] = useState<JenisKendaraan>('MOTOR')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [modalError, setModalError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Hapus (dialog konfirmasi)
  const [target, setTarget] = useState<Kategori | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  const loadKategori = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get<DataResponse<Kategori[]>>('/kategori')
      setKategori(response.data)
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Gagal mengambil data kategori.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadKategori()
  }, [loadKategori])

  function openCreate() {
    setFormTarget('baru')
    setNama('')
    setJenis('MOTOR')
    setFieldErrors({})
    setModalError('')
  }

  function openEdit(item: Kategori) {
    setFormTarget(item)
    setNama(item.nama)
    setJenis(item.jenis)
    setFieldErrors({})
    setModalError('')
  }

  function closeForm() {
    if (submitting) return
    setFormTarget(null)
  }

  async function handleSubmit() {
    if (!formTarget) return
    const isCreate = formTarget === 'baru'
    setModalError('')
    setFieldErrors({})

    const trimmed = nama.trim()
    if (!trimmed) {
      setFieldErrors({ nama: 'Nama kategori wajib diisi.' })
      return
    }

    setSubmitting(true)
    try {
      if (formTarget === 'baru') {
        await api.post('/kategori', { nama: trimmed, jenis })
      } else {
        await api.put(`/kategori/${formTarget.id}`, { nama: trimmed, jenis })
      }
      setFormTarget(null)
      setFlash(isCreate ? 'Kategori berhasil ditambahkan.' : 'Kategori berhasil diperbarui.')
      await loadKategori()
    } catch (err) {
      if (err instanceof ApiError) {
        setModalError(err.message)
        setFieldErrors(err.errors ?? {})
      } else {
        setModalError('Terjadi kesalahan. Silakan coba lagi.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  function openDelete(item: Kategori) {
    setTarget(item)
    setDeleteError('')
  }

  async function handleDelete() {
    if (!target) return
    setDeleting(true)
    setDeleteError('')

    try {
      await api.delete(`/kategori/${target.id}`)
      setTarget(null)
      await loadKategori()
    } catch (err) {
      setDeleteError(err instanceof ApiError ? err.message : 'Gagal menghapus kategori.')
    } finally {
      setDeleting(false)
    }
  }

  // Pencarian & filter diproses di browser karena seluruh kategori sudah dimuat
  const kata = q.trim().toLowerCase()
  const filtered = kategori.filter(
    (k) => (!jenisFilter || k.jenis === jenisFilter) && (!kata || k.nama.toLowerCase().includes(kata)),
  )

  function resetFilter() {
    setQ('')
    setJenisFilter('')
    setPage(1)
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / LIMIT))
  const currentPage = Math.min(page, totalPages)
  const pageRows = filtered.slice((currentPage - 1) * LIMIT, currentPage * LIMIT)

  const columns: Column<Kategori>[] = [
    {
      header: 'No.',
      render: (item) => filtered.indexOf(item) + 1,
    },
    {
      header: 'Nama Kategori',
      render: (item) => <span className="font-semibold">{item.nama}</span>,
    },
    {
      header: 'Jenis',
      render: (item) => (
        <span className="text-xs font-semibold uppercase">
          {item.jenis}
        </span>
      ),
    },
    {
      header: 'Jumlah Kendaraan',
      render: (item) => `${item._count?.kendaraan ?? 0} kendaraan`,
    },
    {
      header: 'Aksi',
      render: (item) => (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => openEdit(item)}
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
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-5xl tracking-wide">
            Kategori Kendaraan
          </h1>
          <div className="mt-1 h-1.5 w-24 bg-mustard" />
        </div>

        <div className="flex flex-col items-end gap-3">
          <p className="font-display text-lg tracking-widest text-racing">
            TOTAL: {kategori.length} KATEGORI
          </p>

          <button
            type="button"
            onClick={openCreate}
            className="border-2 border-ink bg-racing px-4 py-2 font-display text-xl tracking-wide text-cream shadow-[4px_4px_0_0_var(--color-ink)] hover:bg-flame"
          >
            + Tambah kategori
          </button>
        </div>
      </div>

      {flash && (
        <p
          role="status"
          className="mb-4 border-2 border-emerald-700 bg-emerald-100 px-3 py-2 text-sm font-semibold text-emerald-800"
        >
          {flash}
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="mb-4 border-2 border-racing bg-racing/10 px-4 py-3 text-sm text-racing"
        >
          {error}
        </p>
      )}

      {loading ? (
        <Loading />
      ) : kategori.length === 0 ? (
        <EmptyState
          title="Kategori tidak ditemukan"
          message="Belum ada kategori kendaraan yang tersedia."
        />
      ) : (
        <>
          <FilterBar onReset={resetFilter}>
            <label className="flex min-w-48 flex-1 flex-col text-xs font-semibold uppercase">
              Cari nama kategori
              <input
                value={q}
                onChange={(e) => {
                  setQ(e.target.value)
                  setPage(1)
                }}
                placeholder="contoh: MPV, Motor Sport"
                className={`${filterInputClass} mt-1 font-normal normal-case`}
              />
            </label>
            <label className="flex flex-col text-xs font-semibold uppercase">
              Jenis
              <Select
                className="mt-1 min-w-40"
                value={jenisFilter}
                onChange={(v) => {
                  setJenisFilter(v as JenisKendaraan | '')
                  setPage(1)
                }}
                options={[
                  { value: '', label: 'Semua jenis' },
                  { value: 'MOTOR', label: 'Motor' },
                  { value: 'MOBIL', label: 'Mobil' },
                ]}
              />
            </label>
          </FilterBar>

          {filtered.length === 0 ? (
            <EmptyState
              title="Kategori tidak ditemukan"
              message="Tidak ada kategori yang cocok dengan pencarian atau filter. Coba ubah kata kunci atau reset filter."
            />
          ) : (
            <>
              <DataTable columns={columns} rows={pageRows} rowKey={(item) => item.id} />
              <Pagination page={currentPage} totalPages={totalPages} showTotal={false} onChange={setPage} />
            </>
          )}
        </>
      )}

      {formTarget && (
        <FormModal
          title={formTarget === 'baru' ? 'Tambah Kategori' : 'Edit Kategori'}
          error={modalError}
          submitLabel={formTarget === 'baru' ? 'Tambah Kategori' : 'Simpan Perubahan'}
          submitting={submitting}
          onSubmit={handleSubmit}
          onClose={closeForm}
        >
          <label className="block text-sm">
            <span className="mb-1 block font-semibold uppercase tracking-wide">Nama Kategori</span>
            <input
              name="nama"
              value={nama}
              onChange={(e) => {
                setNama(e.target.value)
                setFieldErrors((cur) => ({ ...cur, nama: '' }))
              }}
              className={`w-full border-2 bg-white px-3 py-2 focus:outline-none focus:ring-4 focus:ring-mustard ${
                fieldErrors.nama ? 'border-racing' : 'border-ink'
              }`}
            />
            {fieldErrors.nama && <span className="mt-1 block text-sm text-racing">{fieldErrors.nama}</span>}
          </label>

          <label className="block text-sm">
            <span className="mb-1 block font-semibold uppercase tracking-wide">Jenis Kendaraan</span>
            <Select
              value={jenis}
              onChange={(v) => setJenis(v as JenisKendaraan)}
              options={[
                { value: 'MOTOR', label: 'Motor' },
                { value: 'MOBIL', label: 'Mobil' },
              ]}
            />
          </label>
        </FormModal>
      )}

      <ConfirmDialog
        open={target !== null}
        title="Hapus kategori?"
        message={
          <>
            Kategori <strong>{target?.nama}</strong> akan dihapus permanen. Tindakan ini tidak dapat diurungkan.
          </>
        }
        confirmLabel="Hapus"
        danger
        loading={deleting}
        error={deleteError}
        onConfirm={handleDelete}
        onCancel={() => setTarget(null)}
      />
    </div>
  )
}
