import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ErrorAlert from '../components/ErrorAlert'
import Field from '../components/Field'
import Loading from '../components/Loading'
import { useAuth } from '../context/AuthContext'
import { api, ApiError } from '../lib/api'
import { formatRupiah } from '../lib/format'
import type { DataResponse, FieldErrors, OpsiKendaraan, OpsiPelanggan, Rental } from '../types'

interface ItemRow {
  kendaraanId: string
  jumlah: string
}

const inputClass = 'border-2 border-ink bg-white px-3 py-2 text-sm focus:outline-none focus:ring-4 focus:ring-mustard'

function hariIni(): string {
  return new Date().toLocaleDateString('en-CA')
}

function besok(): string {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  return date.toLocaleDateString('en-CA')
}

function hitungHari(mulai: string, selesai: string): number {
  if (!mulai || !selesai) return 0
  const a = new Date(`${mulai}T00:00:00.000Z`).getTime()
  const b = new Date(`${selesai}T00:00:00.000Z`).getTime()
  const hari = Math.round((b - a) / 86_400_000)
  return hari > 0 ? hari : 0
}

export default function PenyewaanForm() {
  const { id } = useParams()
  const isEdit = id !== undefined
  const navigate = useNavigate()
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'

  const [tanggalMulai, setTanggalMulai] = useState(isEdit ? '' : hariIni())
  const [tanggalSelesai, setTanggalSelesai] = useState(isEdit ? '' : besok())
  const [pelangganId, setPelangganId] = useState('')
  const [items, setItems] = useState<ItemRow[]>([{ kendaraanId: '', jumlah: '1' }])

  const [kendaraanOpsi, setKendaraanOpsi] = useState<OpsiKendaraan[]>([])
  const [pelangganOpsi, setPelangganOpsi] = useState<OpsiPelanggan[]>([])

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setLoadError('')

      try {
        const kendaraanRes = await api.get<DataResponse<OpsiKendaraan[]>>('/opsi/kendaraan')
        if (cancelled) return
        const opsiKendaraan = kendaraanRes.data

        if (isAdmin) {
          const pelangganRes = await api.get<DataResponse<OpsiPelanggan[]>>('/opsi/pelanggan')
          if (cancelled) return
          setPelangganOpsi(pelangganRes.data)
        }

        if (isEdit) {
          const rentalRes = await api.get<DataResponse<Rental>>(`/penyewaan/${id}`)
          if (cancelled) return
          const rental = rentalRes.data

          if (rental.status !== 'DIAJUKAN') {
            setLoadError('Hanya penyewaan berstatus DIAJUKAN yang dapat diubah.')
            return
          }

          setTanggalMulai(rental.tanggalMulai.slice(0, 10))
          setTanggalSelesai(rental.tanggalSelesai.slice(0, 10))
          setPelangganId(String(rental.pelangganId))

          const rows = (rental.detail ?? []).map((detail) => ({
            kendaraanId: String(detail.kendaraanId),
            jumlah: String(detail.jumlah),
          }))
          setItems(rows.length > 0 ? rows : [{ kendaraanId: '', jumlah: '1' }])

          // Pastikan kendaraan lama tetap muncul walau sudah tidak ada di opsi
          for (const detail of rental.detail ?? []) {
            if (!detail.kendaraan) continue
            if (opsiKendaraan.some((item) => item.id === detail.kendaraanId)) continue

            opsiKendaraan.push({
              id: detail.kendaraan.id,
              nama: detail.kendaraan.nama,
              merek: detail.kendaraan.merek,
              hargaPerHari: detail.hargaPerHari,
              stokTersedia: detail.kendaraan.stokTersedia,
              kategori: detail.kendaraan.kategori ?? { id: 0, nama: '-', jenis: 'MOTOR' },
            })
          }
        }

        setKendaraanOpsi(opsiKendaraan)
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
  }, [id, isEdit, isAdmin, reloadKey])

  const kendaraanMap = useMemo(
    () => new Map(kendaraanOpsi.map((kendaraan) => [kendaraan.id, kendaraan])),
    [kendaraanOpsi],
  )

  const durasi = hitungHari(tanggalMulai, tanggalSelesai)

  const estimasiTotal = items.reduce((total, item) => {
    const kendaraan = kendaraanMap.get(Number(item.kendaraanId))
    const jumlah = Number(item.jumlah)

    if (!kendaraan || !Number.isInteger(jumlah) || jumlah < 1) return total

    return total + kendaraan.hargaPerHari * jumlah * durasi
  }, 0)

  function updateItem(index: number, field: keyof ItemRow, value: string) {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)))
  }

  function addItem() {
    setItems((prev) => [...prev, { kendaraanId: '', jumlah: '1' }])
  }

  function removeItem(index: number) {
    setItems((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev))
  }

  function validasiLokal(): FieldErrors {
    const err: FieldErrors = {}

    if (isAdmin && !pelangganId) err.pelangganId = 'Pelanggan wajib dipilih.'
    if (!tanggalMulai) err.tanggalMulai = 'Tanggal mulai wajib diisi.'
    if (!tanggalSelesai) err.tanggalSelesai = 'Tanggal selesai wajib diisi.'
    if (tanggalMulai && tanggalSelesai && durasi < 1) {
      err.tanggalSelesai = 'Tanggal selesai harus setelah tanggal mulai.'
    }

    const dipakai = new Set<number>()

    items.forEach((item, index) => {
      const kendaraanId = Number(item.kendaraanId)
      const jumlah = Number(item.jumlah)

      if (!item.kendaraanId) {
        err[`items.${index}.kendaraanId`] = 'Pilih kendaraan.'
      } else if (dipakai.has(kendaraanId)) {
        err[`items.${index}.kendaraanId`] = 'Kendaraan tidak boleh dipilih dua kali.'
      } else {
        dipakai.add(kendaraanId)
      }

      if (!Number.isInteger(jumlah) || jumlah < 1) {
        err[`items.${index}.jumlah`] = 'Jumlah minimal 1.'
      }
    })

    return err
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setMessage('')

    const lokal = validasiLokal()
    setErrors(lokal)
    if (Object.keys(lokal).length > 0) return

    const body: {
      pelangganId?: number
      tanggalMulai: string
      tanggalSelesai: string
      items: { kendaraanId: number; jumlah: number }[]
    } = {
      tanggalMulai,
      tanggalSelesai,
      items: items.map((item) => ({
        kendaraanId: Number(item.kendaraanId),
        jumlah: Number(item.jumlah),
      })),
    }

    if (isAdmin) body.pelangganId = Number(pelangganId)

    setSubmitting(true)
    try {
      const res = isEdit
        ? await api.put<DataResponse<Rental>>(`/penyewaan/${id}`, body)
        : await api.post<DataResponse<Rental>>('/penyewaan', body)

      navigate(`/penyewaan/${res.data.id}`, { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.errors)
        setMessage(err.message)
      } else {
        setMessage('Terjadi kesalahan saat menyimpan penyewaan.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <Loading text="Memuat form penyewaan..." />

  if (loadError) {
    return (
      <div className="space-y-4">
        <ErrorAlert message={loadError} onRetry={() => setReloadKey((k) => k + 1)} />
        <Link to="/penyewaan" className="text-sm font-semibold text-steel hover:underline">
          Kembali ke daftar penyewaan
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/penyewaan" className="text-sm font-semibold text-steel hover:underline">
        {isEdit ? '← Kembali' : '← Kembali ke daftar'}
      </Link>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-2 space-y-5 border-4 border-ink bg-paper p-6 shadow-[8px_8px_0_0_var(--color-racing)]"
      >
        <div>
          <h1 className="font-display text-5xl tracking-wide">
            {isEdit ? 'Ubah penyewaan' : 'Ajukan penyewaan'}
          </h1>
          <div className="mt-1 h-1.5 bg-mustard" />
        </div>

        {message && (
          <p role="alert" className="border-2 border-racing bg-racing/10 px-3 py-2 text-sm text-racing">
            {message}
          </p>
        )}

        {isAdmin && (
          <label className="block text-sm">
            <span className="mb-1 block font-semibold uppercase tracking-wide">Pelanggan</span>
            <select
              value={pelangganId}
              onChange={(e) => {
                setPelangganId(e.target.value)
                setErrors((prev) => ({ ...prev, pelangganId: '' }))
              }}
              className={`w-full ${inputClass} ${errors.pelangganId ? 'border-racing' : 'border-ink'}`}
            >
              <option value="">-- Pilih pelanggan --</option>
              {pelangganOpsi.map((pelanggan) => (
                <option key={pelanggan.id} value={pelanggan.id}>
                  {pelanggan.nama} · {pelanggan.noHp}
                </option>
              ))}
            </select>
            {errors.pelangganId && <span className="mt-1 block text-sm text-racing">{errors.pelangganId}</span>}
          </label>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Tanggal mulai"
            name="tanggalMulai"
            type="date"
            value={tanggalMulai}
            onChange={(e) => setTanggalMulai(e.target.value)}
            error={errors.tanggalMulai}
          />
          <Field
            label="Tanggal selesai"
            name="tanggalSelesai"
            type="date"
            value={tanggalSelesai}
            onChange={(e) => setTanggalSelesai(e.target.value)}
            error={errors.tanggalSelesai}
          />
        </div>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl tracking-wide">Kendaraan</h2>
            <button
              type="button"
              onClick={addItem}
              className="border-2 border-ink px-3 py-1 text-sm font-semibold hover:bg-mustard"
            >
              + Tambah baris
            </button>
          </div>

          {items.map((item, index) => {
            const kendaraan = kendaraanMap.get(Number(item.kendaraanId))
            const jumlah = Number(item.jumlah)
            const subtotal =
              kendaraan && Number.isInteger(jumlah) && jumlah > 0 ? kendaraan.hargaPerHari * jumlah * durasi : 0

            return (
              <div key={index} className="space-y-2 border-2 border-ink/30 p-3">
                <div className="flex flex-wrap items-end gap-3">
                  <label className="flex min-w-56 flex-1 flex-col text-xs font-semibold uppercase">
                    Kendaraan
                    <select
                      value={item.kendaraanId}
                      onChange={(e) => updateItem(index, 'kendaraanId', e.target.value)}
                      className={`mt-1 font-normal normal-case ${inputClass} ${
                        errors[`items.${index}.kendaraanId`] ? 'border-racing' : 'border-ink'
                      }`}
                    >
                      <option value="">-- Pilih kendaraan --</option>
                      {kendaraanOpsi.map((opsi) => (
                        <option key={opsi.id} value={opsi.id}>
                          {opsi.nama} ({opsi.merek}) · {opsi.kategori.nama} · stok {opsi.stokTersedia}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex w-28 flex-col text-xs font-semibold uppercase">
                    Jumlah
                    <input
                      type="number"
                      min={1}
                      value={item.jumlah}
                      onChange={(e) => updateItem(index, 'jumlah', e.target.value)}
                      className={`mt-1 font-normal normal-case ${inputClass} ${
                        errors[`items.${index}.jumlah`] ? 'border-racing' : 'border-ink'
                      }`}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    disabled={items.length <= 1}
                    className="border-2 border-racing px-3 py-2 text-sm font-semibold text-racing hover:bg-racing hover:text-cream disabled:opacity-40"
                  >
                    Hapus
                  </button>
                </div>

                {errors[`items.${index}.kendaraanId`] && (
                  <p className="text-sm text-racing">{errors[`items.${index}.kendaraanId`]}</p>
                )}
                {errors[`items.${index}.jumlah`] && (
                  <p className="text-sm text-racing">{errors[`items.${index}.jumlah`]}</p>
                )}

                {kendaraan && (
                  <p className="text-xs text-steel">
                    {formatRupiah(kendaraan.hargaPerHari)} / hari × {item.jumlah} unit × {durasi} hari ={' '}
                    <strong className="text-ink">{formatRupiah(subtotal)}</strong>
                  </p>
                )}
              </div>
            )
          })}
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink pt-4">
          <div className="text-sm">
            <p className="text-steel">
              Durasi: <strong className="text-ink">{durasi} hari</strong>
            </p>
            <p className="text-lg">
              Estimasi total: <strong>{formatRupiah(estimasiTotal)}</strong>
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="border-2 border-ink bg-racing px-6 py-2 font-display text-2xl tracking-wide text-cream shadow-[4px_4px_0_0_var(--color-ink)] hover:bg-flame disabled:opacity-60"
          >
            {submitting ? 'Menyimpan...' : isEdit ? 'Simpan perubahan' : 'Ajukan'}
          </button>
        </div>
      </form>
    </div>
  )
}
