import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ConfirmDialog from '../components/ConfirmDialog'
import ErrorAlert from '../components/ErrorAlert'
import Field from '../components/Field'
import GambarKendaraan from '../components/GambarKendaraan'
import Loading from '../components/Loading'
import { api, ApiError } from '../lib/api'
import { OPSI_BAHAN_BAKAR, OPSI_TRANSMISI } from '../lib/spesifikasi'
import type { DataResponse, FieldErrors, Kendaraan } from '../types'
import type { OpsiKategori } from '../types/kendaraan'

const TIPE_GAMBAR = ['image/jpeg', 'image/png', 'image/webp']
const BATAS_UKURAN_GAMBAR = 2 * 1024 * 1024
const RESOLUSI_MIN_GAMBAR = { lebar: 400, tinggi: 225 }

function bacaDimensiGambar(url: string): Promise<{ lebar: number; tinggi: number }> {
  return new Promise((resolve, reject) => {
    const gambar = new Image()
    gambar.onload = () => resolve({ lebar: gambar.naturalWidth, tinggi: gambar.naturalHeight })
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

  // Gambar kendaraan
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

  // Bersihkan object URL pratinjau saat berubah atau komponen dilepas.
  useEffect(() => {
    if (!previewUrl) return
    return () => URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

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
            transmisi: k.transmisi ?? '',
            kapasitasMesinCc: k.kapasitasMesinCc != null ? String(k.kapasitasMesinCc) : '',
            jumlahKursi: k.jumlahKursi != null ? String(k.jumlahKursi) : '',
            bahanBakar: k.bahanBakar ?? '',
            tahunProduksi: k.tahunProduksi != null ? String(k.tahunProduksi) : '',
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

    // Tampilkan pratinjau segera; pembungkus 4:3 + object-cover memperlihatkan
    // hasil potongan seperti yang akan disimpan backend.
    const objectUrl = URL.createObjectURL(file)
    setPreviewUrl(objectUrl)

    try {
      const { lebar, tinggi } = await bacaDimensiGambar(objectUrl)
      if (seq !== pilihGambarSeq.current) return

      if (lebar < RESOLUSI_MIN_GAMBAR.lebar || tinggi < RESOLUSI_MIN_GAMBAR.tinggi) {
        setFileGambar(null)
        setPreviewUrl(null)
        setGambarError(
          `Resolusi gambar minimal ${RESOLUSI_MIN_GAMBAR.lebar} × ${RESOLUSI_MIN_GAMBAR.tinggi} piksel.`
        )
        if (fileInputRef.current) fileInputRef.current.value = ''
        return
      }

      setFileGambar(file)
    } catch {
      if (seq !== pilihGambarSeq.current) return
      setFileGambar(null)
      setPreviewUrl(null)
      setGambarError('Gambar tidak dapat dibaca. Pastikan file gambar valid.')
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  function batalkanPilihanGambar() {
    setFileGambar(null)
    setPreviewUrl(null)
    setGambarError('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  async function unggahGambar(kendaraanId: number, file: File) {
    const formData = new FormData()
    formData.append('gambar', file)
    await api.postForm<DataResponse<Kendaraan>>(`/kendaraan/${kendaraanId}/gambar`, formData)
  }

  async function cobaUnggahLagi() {
    if (!fileGambar || simpanId === null) return
    setUploading(true)
    setUploadError('')
    try {
      await unggahGambar(simpanId, fileGambar)
      navigate(`/kendaraan/${simpanId}`, {
        replace: true,
        state: { flash: isEdit ? 'Kendaraan berhasil diperbarui.' : 'Kendaraan berhasil ditambahkan.' },
      })
    } catch (err) {
      setUploadError(err instanceof ApiError ? err.message : 'Gambar gagal diunggah.')
    } finally {
      setUploading(false)
    }
  }

  async function hapusGambar() {
    if (!isEdit) return
    setHapusGambarLoading(true)
    setHapusGambarError('')
    try {
      const res = await api.delete<DataResponse<Kendaraan>>(`/kendaraan/${id}/gambar`)
      setAwal((prev) => (prev ? { ...prev, gambarUrl: res.data.gambarUrl ?? null } : prev))
      batalkanPilihanGambar()
      setHapusGambarOpen(false)
    } catch (err) {
      setHapusGambarError(err instanceof ApiError ? err.message : 'Gagal menghapus gambar.')
    } finally {
      setHapusGambarLoading(false)
    }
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

    // Data kendaraan baru sudah tersimpan tetapi unggah gambar sempat gagal:
    // ulangi unggah saja agar tidak membuat data ganda.
    if (!isEdit && simpanId !== null) {
      await cobaUnggahLagi()
      return
    }

    const lokal = validasiLokal()
    setErrors(lokal)
    if (Object.keys(lokal).length > 0) return

    // stokTersedia tidak dikirim: backend yang menyesuaikannya dari stokTotal
    // Spesifikasi kosong dikirim sebagai null agar bisa dikosongkan lewat form.
    const body = {
      kategoriId: Number(form.kategoriId),
      nama: form.nama.trim(),
      merek: form.merek.trim(),
      hargaPerHari: Number(form.hargaPerHari),
      stokTotal: Number(form.stokTotal),
      ...(isEdit ? { aktif: form.aktif } : {}),
      transmisi: form.transmisi === '' ? null : form.transmisi,
      kapasitasMesinCc: form.kapasitasMesinCc === '' ? null : Number(form.kapasitasMesinCc),
      jumlahKursi: form.jumlahKursi === '' ? null : Number(form.jumlahKursi),
      bahanBakar: form.bahanBakar === '' ? null : form.bahanBakar,
      tahunProduksi: form.tahunProduksi === '' ? null : Number(form.tahunProduksi),
    }

    console.log('DATA YANG AKAN DIKIRIM:\n', JSON.stringify(body, null, 2))

    setSubmitting(true)
    setUploadError('')
    try {
      const res = isEdit
        ? await api.put<DataResponse<Kendaraan>>(`/kendaraan/${id}`, body)
        : await api.post<DataResponse<Kendaraan>>('/kendaraan', body)

      const kendaraanId = res.data.id
      setSimpanId(kendaraanId)

      // Simpan data dulu; unggah gambar menyusul memakai ID kendaraan.
      if (fileGambar) {
        try {
          await unggahGambar(kendaraanId, fileGambar)
        } catch (err) {
          setUploadError(err instanceof ApiError ? err.message : 'Gambar gagal diunggah.')
          setMessage('Data kendaraan sudah tersimpan, tetapi gambar gagal diunggah.')
          return
        }
      }

      navigate(`/kendaraan/${kendaraanId}`, {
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
    <div className="mx-auto max-w-5xl">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4 border-4 border-ink bg-paper p-6 shadow-[8px_8px_0_0_var(--color-racing)]"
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

        <div className="grid items-start gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <label className="block text-sm">
              <span className="mb-1 block font-semibold uppercase tracking-wide">Kategori</span>
              <select
                name="kategoriId"
                value={form.kategoriId}
                onChange={handleChange}
                aria-invalid={errors.kategoriId ? true : undefined}
                className={`w-full border-2 bg-white px-3 py-2 focus:outline-none focus:ring-4 focus:ring-mustard ${errors.kategoriId ? 'border-racing' : 'border-ink'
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

          </div>

          <section className="space-y-3 border-2 border-dashed border-steel/40 bg-cream/50 p-4">
            <div>
              <h2 className="font-display text-2xl tracking-wide">Spesifikasi (opsional)</h2>
              <p className="text-xs text-steel">
                Informasi tambahan; tidak memengaruhi harga, stok, atau aturan penyewaan.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm sm:col-span-2">
                <span className="mb-1 block font-semibold uppercase tracking-wide">Transmisi</span>
                <select
                  name="transmisi"
                  value={form.transmisi}
                  onChange={handleChange}
                  aria-invalid={errors.transmisi ? true : undefined}
                  className={`w-full border-2 bg-white px-3 py-2 focus:outline-none focus:ring-4 focus:ring-mustard ${errors.transmisi ? 'border-racing' : 'border-ink'
                    }`}
                >
                  <option value="">-- Tidak diisi --</option>
                  {OPSI_TRANSMISI.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                {errors.transmisi && <span className="mt-1 block text-sm text-racing">{errors.transmisi}</span>}
              </label>

              <label className="block text-sm sm:col-span-2">
                <span className="mb-1 block font-semibold uppercase tracking-wide">Bahan bakar</span>
                <select
                  name="bahanBakar"
                  value={form.bahanBakar}
                  onChange={handleChange}
                  aria-invalid={errors.bahanBakar ? true : undefined}
                  className={`w-full border-2 bg-white px-3 py-2 focus:outline-none focus:ring-4 focus:ring-mustard ${errors.bahanBakar ? 'border-racing' : 'border-ink'
                    }`}
                >
                  <option value="">-- Tidak diisi --</option>
                  {OPSI_BAHAN_BAKAR.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                {errors.bahanBakar && <span className="mt-1 block text-sm text-racing">{errors.bahanBakar}</span>}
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
            </div>
          </section>
        </div>

        <section className="space-y-2 border-t-2 border-dashed border-steel/40 pt-4">
          <h2 className="font-display text-2xl tracking-wide">Gambar kendaraan</h2>
          <p className="text-xs text-steel">
            Foto akan dipotong otomatis ke rasio 16:9 (800 × 450 px). Format JPEG, PNG, atau WEBP, maksimal 2 MB.
          </p>

          <div className="grid items-start gap-4 sm:grid-cols-[16rem_1fr]">
            <div className="w-full">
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
                <GambarKendaraan kendaraan={awal} className="border-2 border-ink" />
              ) : (
                <GambarKendaraan
                  kendaraan={{ nama: form.nama || 'Kendaraan', merek: form.merek || 'Baru', gambarUrl: null }}
                  className="border-2 border-ink"
                />
              )}
            </div>

            <div className="space-y-2">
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
                  className="block w-full cursor-pointer border-2 border-ink bg-white px-3 py-2 text-sm file:mr-3 file:border-0 file:bg-mustard file:px-3 file:py-1 file:font-semibold focus:outline-none focus:ring-4 focus:ring-mustard"
                />
              </label>

              {gambarError && <p className="text-sm text-racing">{gambarError}</p>}

              {fileGambar && (
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="text-steel">Dipilih: {fileGambar.name}</span>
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
                <div role="alert" className="border-2 border-racing bg-racing/10 px-3 py-2 text-sm text-racing">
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

        <div className="flex gap-3">
          <Link
            to={isEdit ? `/kendaraan/${id}` : '/kendaraan'}
            className="border-2 border-ink bg-paper px-8 py-2 text-center font-display text-2xl tracking-wide shadow-[4px_4px_0_0_var(--color-ink)] hover:bg-mustard"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 border-2 border-ink bg-racing py-2 font-display text-2xl tracking-wide text-cream shadow-[4px_4px_0_0_var(--color-ink)] hover:bg-flame disabled:opacity-60"
          >
            {submitting ? 'Menyimpan...' : 'Simpan'}
          </button>
        </div>
      </form>

      <ConfirmDialog
        open={hapusGambarOpen}
        title="Hapus gambar kendaraan?"
        message={<>Gambar kendaraan ini akan dihapus. Data kendaraan tetap tersimpan tanpa gambar.</>}
        confirmLabel="Hapus gambar"
        danger
        loading={hapusGambarLoading}
        error={hapusGambarError || undefined}
        onConfirm={hapusGambar}
        onCancel={() => setHapusGambarOpen(false)}
      />
    </div>
  )
}