import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'

import ConfirmDialog from './ConfirmDialog'
import ErrorAlert from './ErrorAlert'
import Field from './Field'
import FormModal from './FormModal'
import GambarKendaraan from './GambarKendaraan'
import Loading from './Loading'
import Select from './Select'

import { api, ApiError } from '../lib/api'
import { OPSI_BAHAN_BAKAR, OPSI_TRANSMISI } from '../lib/spesifikasi'

import type { DataResponse, FieldErrors, Kendaraan } from '../types'
import type { OpsiKategori } from '../types/kendaraan'

const TIPE_GAMBAR = ['image/jpeg', 'image/png', 'image/webp']
const BATAS_UKURAN_GAMBAR = 2 * 1024 * 1024
const RESOLUSI_MIN_GAMBAR = { lebar: 400, tinggi: 225 }

function bacaDimensiGambar(
  url: string
): Promise<{ lebar: number; tinggi: number }> {
  return new Promise((resolve, reject) => {
    const gambar = new Image()

    gambar.onload = () => {
      resolve({
        lebar: gambar.naturalWidth,
        tinggi: gambar.naturalHeight,
      })
    }

    gambar.onerror = () => reject(new Error('Gambar tidak dapat dibaca.'))
    gambar.src = url
  })
}

interface FormState {
  kategoriId: string
  nama: string
  merek: string
  hargaPerHari: string
  stokTotal: string
  aktif: boolean
  transmisi: string
  kapasitasMesinCc: string
  jumlahKursi: string
  bahanBakar: string
  tahunProduksi: string
}

const EMPTY_FORM: FormState = {
  kategoriId: '',
  nama: '',
  merek: '',
  hargaPerHari: '',
  stokTotal: '',
  aktif: true,
  transmisi: '',
  kapasitasMesinCc: '',
  jumlahKursi: '',
  bahanBakar: '',
  tahunProduksi: '',
}

function isBulatTidakNegatif(value: string): boolean {
  return (
    value.trim() !== '' &&
    Number.isInteger(Number(value)) &&
    Number(value) >= 0
  )
}

interface KendaraanFormModalProps {
  /** Kosong = tambah kendaraan baru, terisi = ubah kendaraan tersebut. */
  id?: number | string
  onClose: () => void
  onSaved: (message: string) => void
}

export default function KendaraanFormModal({
  id,
  onClose,
  onSaved,
}: KendaraanFormModalProps) {
  const isEdit = id !== undefined
  const title = isEdit ? 'Ubah kendaraan' : 'Tambah kendaraan'

  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [awal, setAwal] = useState<Kendaraan | null>(null)
  const [kategoriOpsi, setKategoriOpsi] = useState<OpsiKategori[]>([])
  const [errors, setErrors] = useState<FieldErrors>({})
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  // Pengelolaan gambar
  const [fileGambar, setFileGambar] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [gambarError, setGambarError] = useState('')
  const [uploadError, setUploadError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [simpanId, setSimpanId] = useState<number | null>(null)
  const [hapusGambarOpen, setHapusGambarOpen] = useState(false)
  const [hapusGambarLoading, setHapusGambarLoading] = useState(false)
  const [hapusGambarError, setHapusGambarError] = useState('')

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const pilihGambarSeq = useRef(0)

  // Bersihkan object URL pratinjau.
  useEffect(() => {
    if (!previewUrl) return

    return () => URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

  // Ambil kategori dan data kendaraan ketika mode edit.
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
          const res = await api.get<DataResponse<Kendaraan>>(
            `/kendaraan/${id}`
          )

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
            transmisi: k.transmisi ?? '',
            kapasitasMesinCc:
              k.kapasitasMesinCc != null
                ? String(k.kapasitasMesinCc)
                : '',
            jumlahKursi:
              k.jumlahKursi != null
                ? String(k.jumlahKursi)
                : '',
            bahanBakar: k.bahanBakar ?? '',
            tahunProduksi:
              k.tahunProduksi != null
                ? String(k.tahunProduksi)
                : '',
          })
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(
            err instanceof ApiError
              ? err.message
              : 'Gagal memuat data form.'
          )
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()

    return () => {
      cancelled = true
    }
  }, [id, isEdit, reloadKey])

  function handleChange(
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // Memilih dan memvalidasi gambar.
  async function handlePilihGambar(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null
    const seq = ++pilihGambarSeq.current

    setGambarError('')
    setUploadError('')

    if (!file) {
      setFileGambar(null)
      setPreviewUrl(null)
      return
    }

    if (!TIPE_GAMBAR.includes(file.type)) {
      setFileGambar(null)
      setPreviewUrl(null)
      setGambarError('Format gambar harus JPEG, PNG, atau WEBP.')
      return
    }

    if (file.size > BATAS_UKURAN_GAMBAR) {
      setFileGambar(null)
      setPreviewUrl(null)
      setGambarError('Ukuran gambar maksimal 2 MB.')
      return
    }

    const objectUrl = URL.createObjectURL(file)
    setPreviewUrl(objectUrl)

    try {
      const { lebar, tinggi } = await bacaDimensiGambar(objectUrl)

      if (seq !== pilihGambarSeq.current) return

      if (
        lebar < RESOLUSI_MIN_GAMBAR.lebar ||
        tinggi < RESOLUSI_MIN_GAMBAR.tinggi
      ) {
        setFileGambar(null)
        setPreviewUrl(null)
        setGambarError(
          `Resolusi gambar minimal ${RESOLUSI_MIN_GAMBAR.lebar} × ${RESOLUSI_MIN_GAMBAR.tinggi} piksel.`
        )

        if (fileInputRef.current) {
          fileInputRef.current.value = ''
        }

        return
      }

      setFileGambar(file)
    } catch {
      if (seq !== pilihGambarSeq.current) return

      setFileGambar(null)
      setPreviewUrl(null)
      setGambarError(
        'Gambar tidak dapat dibaca. Pastikan file gambar valid.'
      )

      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  function batalkanPilihanGambar() {
    ++pilihGambarSeq.current
    setFileGambar(null)
    setPreviewUrl(null)
    setGambarError('')

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // Upload gambar berdasarkan ID kendaraan.
  async function unggahGambar(kendaraanId: number, file: File) {
    const formData = new FormData()
    formData.append('gambar', file)

    await api.postForm<DataResponse<Kendaraan>>(
      `/kendaraan/${kendaraanId}/gambar`,
      formData
    )
  }

  // Upload ulang tanpa membuat data kendaraan baru.
  async function cobaUnggahLagi() {
    if (!fileGambar || simpanId === null) return

    setUploading(true)
    setUploadError('')

    try {
      await unggahGambar(simpanId, fileGambar)

      onSaved(
        isEdit
          ? 'Kendaraan berhasil diperbarui.'
          : 'Kendaraan berhasil ditambahkan.'
      )
    } catch (err) {
      setUploadError(
        err instanceof ApiError
          ? err.message
          : 'Gambar gagal diunggah.'
      )
    } finally {
      setUploading(false)
    }
  }

  // Menghapus gambar kendaraan yang sudah tersimpan.
  async function hapusGambar() {
    if (!isEdit) return

    setHapusGambarLoading(true)
    setHapusGambarError('')

    try {
      const res = await api.delete<DataResponse<Kendaraan>>(
        `/kendaraan/${id}/gambar`
      )

      setAwal((prev) =>
        prev
          ? { ...prev, gambarUrl: res.data.gambarUrl ?? null }
          : prev
      )

      batalkanPilihanGambar()
      setHapusGambarOpen(false)
    } catch (err) {
      setHapusGambarError(
        err instanceof ApiError
          ? err.message
          : 'Gagal menghapus gambar.'
      )
    } finally {
      setHapusGambarLoading(false)
    }
  }

  // Validasi form di browser.
  function validasiLokal(): FieldErrors {
    const err: FieldErrors = {}

    if (!form.kategoriId) {
      err.kategoriId = 'Kategori wajib dipilih.'
    }

    if (!form.nama.trim()) {
      err.nama = 'Nama kendaraan wajib diisi.'
    }

    if (!form.merek.trim()) {
      err.merek = 'Merek kendaraan wajib diisi.'
    }

    if (
      !isBulatTidakNegatif(form.hargaPerHari) ||
      Number(form.hargaPerHari) === 0
    ) {
      err.hargaPerHari =
        'Harga per hari harus bilangan bulat lebih dari 0.'
    }

    if (!isBulatTidakNegatif(form.stokTotal)) {
      err.stokTotal =
        'Stok total harus bilangan bulat, minimal 0.'
    }

    if (
      form.kapasitasMesinCc !== '' &&
      (
        !isBulatTidakNegatif(form.kapasitasMesinCc) ||
        Number(form.kapasitasMesinCc) < 50 ||
        Number(form.kapasitasMesinCc) > 8000
      )
    ) {
      err.kapasitasMesinCc = 'Kapasitas mesin harus 50–8000 cc.'
    }

    if (
      form.jumlahKursi !== '' &&
      (
        !isBulatTidakNegatif(form.jumlahKursi) ||
        Number(form.jumlahKursi) < 1 ||
        Number(form.jumlahKursi) > 20
      )
    ) {
      err.jumlahKursi = 'Jumlah kursi harus 1–20.'
    }

    if (
      form.tahunProduksi !== '' &&
      (
        !isBulatTidakNegatif(form.tahunProduksi) ||
        Number(form.tahunProduksi) < 1990 ||
        Number(form.tahunProduksi) > new Date().getFullYear() + 1
      )
    ) {
      err.tahunProduksi = 'Tahun produksi tidak valid.'
    }

    return err
  }

  // Menyimpan data kendaraan.
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setMessage('')

    // Jika data sudah tersimpan dan upload gambar gagal,
    // cukup coba upload ulang.
    if (simpanId !== null && fileGambar) {
      await cobaUnggahLagi()
      return
    }

    const lokal = validasiLokal()
    setErrors(lokal)

    if (Object.keys(lokal).length > 0) return

    const body = {
      kategoriId: Number(form.kategoriId),
      nama: form.nama.trim(),
      merek: form.merek.trim(),
      hargaPerHari: Number(form.hargaPerHari),
      stokTotal: Number(form.stokTotal),
      ...(isEdit ? { aktif: form.aktif } : {}),
      transmisi: form.transmisi === '' ? null : form.transmisi,
      kapasitasMesinCc:
        form.kapasitasMesinCc === ''
          ? null
          : Number(form.kapasitasMesinCc),
      jumlahKursi:
        form.jumlahKursi === ''
          ? null
          : Number(form.jumlahKursi),
      bahanBakar: form.bahanBakar === '' ? null : form.bahanBakar,
      tahunProduksi:
        form.tahunProduksi === ''
          ? null
          : Number(form.tahunProduksi),
    }

    setSubmitting(true)
    setUploadError('')

    try {
      const res = isEdit
        ? await api.put<DataResponse<Kendaraan>>(
            `/kendaraan/${id}`,
            body
          )
        : await api.post<DataResponse<Kendaraan>>(
            '/kendaraan',
            body
          )

      const kendaraanId = res.data.id
      setSimpanId(kendaraanId)

      // Upload gambar setelah data kendaraan tersimpan.
      if (fileGambar) {
        try {
          await unggahGambar(kendaraanId, fileGambar)
        } catch (err) {
          setUploadError(
            err instanceof ApiError
              ? err.message
              : 'Gambar gagal diunggah.'
          )

          setMessage(
            'Data kendaraan sudah tersimpan, tetapi gambar gagal diunggah.'
          )

          return
        }
      }

      onSaved(
        isEdit
          ? 'Kendaraan berhasil diperbarui.'
          : 'Kendaraan berhasil ditambahkan.'
      )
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

  if (loading) {
    return (
      <FormModal title={title} hideFooter onClose={onClose}>
        <Loading />
      </FormModal>
    )
  }

  if (loadError) {
    return (
      <FormModal title={title} cancelLabel="Tutup" onClose={onClose}>
        <ErrorAlert
          message={loadError}
          onRetry={() => setReloadKey((k) => k + 1)}
        />
      </FormModal>
    )
  }

  const stokDisewa = awal ? awal.stokTotal - awal.stokTersedia : 0
  const stokBaru = Number(form.stokTotal)

  const perkiraanTersedia = isBulatTidakNegatif(form.stokTotal)
    ? stokBaru - stokDisewa
    : null

  return (
    <>
      <FormModal
        title={title}
        error={message}
        maxWidth="max-w-5xl"
        submitLabel={isEdit ? 'Simpan Perubahan' : 'Tambah Kendaraan'}
        submitting={submitting}
        onSubmit={handleSubmit}
        onClose={onClose}
      >
        <div className="grid items-start gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <label className="block text-sm">
              <span className="mb-1 block font-semibold uppercase tracking-wide">
                Kategori
              </span>

              <Select
                value={form.kategoriId}
                onChange={(v) => {
                  setForm((prev) => ({ ...prev, kategoriId: v }))
                  setErrors((prev) => {
                    const next = { ...prev }
                    delete next.kategoriId
                    return next
                  })
                }}
                invalid={Boolean(errors.kategoriId)}
                options={[
                  { value: '', label: '-- Pilih kategori --' },
                  ...kategoriOpsi.map((k) => ({
                    value: String(k.id),
                    label: `${k.nama} (${k.jenis})`,
                  })),
                ]}
              />

              {errors.kategoriId && (
                <span className="mt-1 block text-sm text-racing">
                  {errors.kategoriId}
                </span>
              )}
            </label>

            <Field
              label="Nama kendaraan"
              name="nama"
              value={form.nama}
              onChange={handleChange}
              error={errors.nama}
            />

            <Field
              label="Merek"
              name="merek"
              value={form.merek}
              onChange={handleChange}
              error={errors.merek}
            />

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
                Saat ini {awal.stokTersedia} dari {awal.stokTotal} unit
                tersedia ({stokDisewa} sedang disewa). Stok tersedia
                tidak diisi manual: backend menyesuaikannya dengan
                selisih stok total
                {perkiraanTersedia !== null && (
                  <>
                    {' '}
                    → perkiraan tersedia menjadi{' '}
                    <strong
                      className={
                        perkiraanTersedia < 0
                          ? 'text-racing'
                          : 'text-ink'
                      }
                    >
                      {perkiraanTersedia}
                    </strong>
                    {perkiraanTersedia < 0 &&
                      ' (akan ditolak karena negatif)'}
                  </>
                )}
                .
              </p>
            ) : (
              <p className="text-xs text-steel">
                Stok tersedia otomatis sama dengan stok total saat kendaraan dibuat.
              </p>
            )}

            {isEdit && (
              <label className="flex items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={form.aktif}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      aktif: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-racing"
                />
                Kendaraan aktif (bisa dipilih di pengajuan baru)
              </label>
            )}
          </div>

          <div className="space-y-5">
            <section className="space-y-3 border-2 border-dashed border-steel/40 bg-cream/50 p-4">
              <div>
                <h3 className="font-display text-2xl tracking-wide">
                  Spesifikasi (opsional)
                </h3>
                <p className="text-xs text-steel">
                  Informasi tambahan; tidak memengaruhi harga, stok,
                  atau aturan penyewaan.
                </p>
              </div>

              <label className="block text-sm">
                <span className="mb-1 block font-semibold uppercase tracking-wide">
                  Transmisi
                </span>
                <select
                  name="transmisi"
                  value={form.transmisi}
                  onChange={handleChange}
                  className="w-full border-2 border-ink bg-white px-3 py-2"
                >
                  <option value="">-- Tidak diisi --</option>
                  {OPSI_TRANSMISI.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm">
                <span className="mb-1 block font-semibold uppercase tracking-wide">
                  Bahan bakar
                </span>
                <select
                  name="bahanBakar"
                  value={form.bahanBakar}
                  onChange={handleChange}
                  className="w-full border-2 border-ink bg-white px-3 py-2"
                >
                  <option value="">-- Tidak diisi --</option>
                  {OPSI_BAHAN_BAKAR.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              <Field
                label="Kapasitas mesin (cc)"
                name="kapasitasMesinCc"
                type="number"
                value={form.kapasitasMesinCc}
                onChange={handleChange}
                error={errors.kapasitasMesinCc}
              />

              <Field
                label="Jumlah kursi"
                name="jumlahKursi"
                type="number"
                value={form.jumlahKursi}
                onChange={handleChange}
                error={errors.jumlahKursi}
              />

              <Field
                label="Tahun produksi"
                name="tahunProduksi"
                type="number"
                value={form.tahunProduksi}
                onChange={handleChange}
                error={errors.tahunProduksi}
              />
            </section>

          </div>
        </div>
        <section className="mt-6 space-y-3 border-t-2 border-dashed border-steel/40 pt-4">
              <div>
                <h3 className="font-display text-2xl tracking-wide">
                  Gambar kendaraan
                </h3>
                <p className="text-xs text-steel">
                  Foto akan dipotong otomatis ke rasio 16:9 (800 × 450 px).
                  Format JPEG, PNG, atau WEBP, maksimal 2 MB.
                </p>
              </div>
          <div className="grid items-start gap-6 md:grid-cols-2">
            <div>
              {previewUrl ? (
                <GambarKendaraan
                  kendaraan={{
                    nama: form.nama || 'Kendaraan',
                    merek: form.merek || 'Baru',
                    gambarUrl: previewUrl,
                  }}
                  className="border-2 border-ink"
                />
              ) : isEdit && awal ? (
                <GambarKendaraan
                  kendaraan={awal}
                  className="border-2 border-ink"
                />
              ) : (
                <GambarKendaraan
                  kendaraan={{
                    nama: form.nama || 'Kendaraan',
                    merek: form.merek || 'Baru',
                    gambarUrl: null,
                  }}
                  className="border-2 border-ink"
                />
              )}
            </div>
            <div className="space-y-3">
              <label className="block text-sm">
                <span className="mb-1 block font-semibold uppercase tracking-wide">
                  {fileGambar
                    ? 'Ganti pilihan file'
                    : isEdit && awal?.gambarUrl
                      ? 'Ganti gambar'
                      : 'Pilih gambar'}
                </span>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePilihGambar}
                  className="block w-full cursor-pointer border-2 border-ink bg-white px-3 py-2 text-sm file:mr-3 file:border-0 file:bg-mustard file:px-3 file:py-1 file:font-semibold"
                />
              </label>

              {gambarError && (
                <p className="text-sm text-racing">{gambarError}</p>
              )}

              {fileGambar && (
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="text-steel">
                    Dipilih: {fileGambar.name}
                  </span>
                  <button
                    type="button"
                    onClick={batalkanPilihanGambar}
                    className="border-2 border-ink px-2 py-0.5 text-xs font-semibold hover:bg-mustard"
                  >
                    Batalkan pilihan
                  </button>
                </div>
              )}

              {isEdit && awal?.gambarUrl && !fileGambar && (
                <button
                  type="button"
                  onClick={() => {
                    setHapusGambarError('')
                    setHapusGambarOpen(true)
                  }}
                  className="border-2 border-racing px-3 py-1 text-sm font-semibold text-racing hover:bg-racing hover:text-cream"
                >
                  Hapus gambar
                </button>
              )}

              {uploadError && (
                <div
                  role="alert"
                  className="border-2 border-racing bg-racing/10 px-3 py-2 text-sm text-racing"
                >
                  <p>{uploadError}</p>

                  {simpanId !== null && (
                    <button
                      type="button"
                      onClick={cobaUnggahLagi}
                      disabled={uploading}
                      className="mt-2 border-2 border-racing px-3 py-1 font-display text-lg tracking-wide hover:bg-racing hover:text-cream disabled:opacity-60"
                    >
                      {uploading ? 'Mengunggah...' : 'Coba unggah lagi'}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      </FormModal>

      <ConfirmDialog
        open={hapusGambarOpen}
        title="Hapus gambar kendaraan?"
        message={
          <>
            Gambar kendaraan ini akan dihapus. Data kendaraan tetap
            tersimpan tanpa gambar.
          </>
        }
        confirmLabel="Hapus gambar"
        danger
        loading={hapusGambarLoading}
        error={hapusGambarError || undefined}
        onConfirm={hapusGambar}
        onCancel={() => setHapusGambarOpen(false)}
      />
    </>
  )
}