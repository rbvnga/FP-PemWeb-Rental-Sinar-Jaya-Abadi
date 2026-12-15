import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import DatePicker from '../components/DatePicker'
import ErrorAlert from '../components/ErrorAlert'
import ItemRow from '../components/ItemRow'
import Select from '../components/Select'
import Loading from '../components/Loading'
import SewaBerhasilDialog from '../components/SewaBerhasilDialog'
import { useAuth } from '../context/AuthContext'
import { api, ApiError } from '../lib/api'
import { formatRupiah } from '../lib/format'
import { jalankanEfekSewa, siapkanSuara } from '../lib/rentalEffect'
import type { DataResponse, FieldErrors, Penyewaan, StatusSewa } from '../types'
import type {
  ItemState,
  OpsiKendaraan,
  OpsiPelanggan,
  PenyewaanInput,
  PenyewaanSaveResponse,
} from '../types/penyewaan'

function newRow(): ItemState {
  return { key: crypto.randomUUID(), kendaraanId: '', jumlah: '1' }
}

function hitungDurasi(mulai: string, selesai: string): number | null {
  if (!mulai || !selesai) return null
  const hari = (Date.parse(selesai) - Date.parse(mulai)) / 86_400_000
  return Number.isFinite(hari) && hari >= 1 ? hari : null
}

export default function PenyewaanForm() {
  const { id } = useParams()
  const isEdit = id !== undefined
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'
  const navigate = useNavigate()

  // Isi form
  const [pelangganId, setPelangganId] = useState('')
  const [tanggalMulai, setTanggalMulai] = useState('')
  const [tanggalSelesai, setTanggalSelesai] = useState('')
  const [items, setItems] = useState<ItemState[]>(() => [newRow()])

  // Data pendukung
  const [kendaraanOpsi, setKendaraanOpsi] = useState<OpsiKendaraan[]>([])
  const [pelangganOpsi, setPelangganOpsi] = useState<OpsiPelanggan[]>([])
  const [statusAwal, setStatusAwal] = useState<StatusSewa | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  // Pengiriman
  const [errors, setErrors] = useState<FieldErrors>({})
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sukses, setSukses] = useState<{ id: number; kode: string; tanggalMulai: string } | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setLoadError('')
      try {
        const [kendaraan, pelanggan, detail] = await Promise.all([
          api.get<{ data: OpsiKendaraan[] }>('/opsi/kendaraan'),
          isAdmin ? api.get<{ data: OpsiPelanggan[] }>('/opsi/pelanggan') : Promise.resolve(null),
          isEdit ? api.get<DataResponse<Penyewaan>>(`/penyewaan/${id}`) : Promise.resolve(null),
        ])
        if (cancelled) return

        let opsi = kendaraan.data
        if (detail) {
          const lama = detail.data
          const detailItems = lama.detail ?? []
          setStatusAwal(lama.status)
          setPelangganId(String(lama.pelangganId))
          setTanggalMulai(lama.tanggalMulai.slice(0, 10))
          setTanggalSelesai(lama.tanggalSelesai.slice(0, 10))
          setItems(
            detailItems.length > 0
              ? detailItems.map((d) => ({
                  key: crypto.randomUUID(),
                  kendaraanId: String(d.kendaraanId),
                  jumlah: String(d.jumlah),
                }))
              : [newRow()],
          )
          const hilang: OpsiKendaraan[] = detailItems.flatMap((d) =>
            d.kendaraan && !opsi.some((o) => o.id === d.kendaraanId)
              ? [
                  {
                    id: d.kendaraanId,
                    nama: d.kendaraan.nama,
                    merek: d.kendaraan.merek,
                    hargaPerHari: d.kendaraan.hargaPerHari,
                    stokTersedia: d.kendaraan.stokTersedia,
                  },
                ]
              : [],
          )
          opsi = [...opsi, ...hilang]
        }

        setKendaraanOpsi(opsi)
        if (pelanggan) setPelangganOpsi(pelanggan.data)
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
  }, [id, isAdmin, isEdit, reloadKey])

  function updateItem(key: string, patch: Partial<Omit<ItemState, 'key'>>) {
    setItems((prev) => prev.map((it) => (it.key === key ? { ...it, ...patch } : it)))
  }
  function addItem() {
    setItems((prev) => [...prev, newRow()])
  }
  function removeItem(key: string) {
    setItems((prev) => prev.filter((it) => it.key !== key))
  }

  const durasi = hitungDurasi(tanggalMulai, tanggalSelesai)
  const perkiraanTotal =
    durasi === null
      ? null
      : items.reduce((sum, it) => {
          const kendaraan = kendaraanOpsi.find((o) => String(o.id) === it.kendaraanId)
          const jumlah = Number(it.jumlah)
          if (!kendaraan || !Number.isInteger(jumlah) || jumlah < 1) return sum
          return sum + jumlah * kendaraan.hargaPerHari * durasi
        }, 0)

  function validateLocal(): FieldErrors {
    const e: FieldErrors = {}
    if (isAdmin && !pelangganId) e.pelangganId = 'Pelanggan wajib dipilih.'

    // Backend membandingkan dengan tanggal UTC hari ini, jadi form memakai acuan yang sama.
    const hariIni = new Date().toISOString().slice(0, 10)

    if (!tanggalMulai) {
      e.tanggalMulai = 'Tanggal mulai wajib diisi.'
    } else if (tanggalMulai < hariIni) {
      e.tanggalMulai = 'Tanggal mulai tidak boleh di masa lalu.'
    }

    if (!tanggalSelesai) {
      e.tanggalSelesai = 'Tanggal selesai wajib diisi.'
    } else if (tanggalMulai && tanggalSelesai <= tanggalMulai) {
      e.tanggalSelesai = 'Tanggal selesai harus setelah tanggal mulai.'
    } else if (tanggalMulai) {
      const hari = (Date.parse(tanggalSelesai) - Date.parse(tanggalMulai)) / 86_400_000
      if (hari > 30) e.tanggalSelesai = 'Durasi penyewaan maksimal 30 hari.'
    }

    items.forEach((it, i) => {
      if (!it.kendaraanId) e[`items.${i}.kendaraanId`] = 'Pilih kendaraan.'

      const jumlah = Number(it.jumlah)
      if (!Number.isInteger(jumlah) || jumlah < 1) {
        e[`items.${i}.jumlah`] = 'Jumlah minimal 1.'
        return
      }

      const kendaraan = kendaraanOpsi.find((o) => String(o.id) === it.kendaraanId)
      if (kendaraan && jumlah > kendaraan.stokTersedia) {
        e[`items.${i}.jumlah`] = `Stok ${kendaraan.nama} hanya tersedia ${kendaraan.stokTersedia} unit.`
      }
    })
    return e
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setMessage('')
    const local = validateLocal()
    setErrors(local)
    if (Object.keys(local).length > 0) return

    const payload: PenyewaanInput = {
      ...(isAdmin ? { pelangganId: Number(pelangganId) } : {}),
      tanggalMulai,
      tanggalSelesai,
      items: items.map((it) => ({ kendaraanId: Number(it.kendaraanId), jumlah: Number(it.jumlah) })),
    }

    siapkanSuara() // izinkan suara selagi masih di dalam klik user
    setSubmitting(true)
    try {
      const res = isEdit
        ? await api.put<PenyewaanSaveResponse>(`/penyewaan/${id}`, payload)
        : await api.post<PenyewaanSaveResponse>('/penyewaan', payload)

      if (isEdit) {
        navigate(`/penyewaan/${res.data.id}`, {
          state: { success: res.message ?? 'Penyewaan berhasil disimpan.' },
        })
        return
      }

      // Pengajuan baru: efek + dialog dulu, baru ke halaman detail saat dialog ditutup.
      const pertama = kendaraanOpsi.find((o) => String(o.id) === items[0].kendaraanId)
      jalankanEfekSewa(pertama?.kategori?.jenis ?? 'MOBIL')
      setSukses({ id: res.data.id, kode: res.data.kode, tanggalMulai })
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
  }

  const title = isEdit ? 'Ubah Pengajuan' : 'Ajukan Sewa'

  if (loading) return <Loading text="Memuat form..." />
  if (loadError) return <ErrorAlert message={loadError} onRetry={() => setReloadKey((k) => k + 1)} />
  if (isEdit && statusAwal && statusAwal !== 'DIAJUKAN') {
    return (
      <div className="space-y-3">
        <ErrorAlert message={`Pengajuan berstatus ${statusAwal} tidak dapat diubah. Hanya status DIAJUKAN yang bisa diedit.`} />
        <Link to="/penyewaan" className="font-semibold text-racing hover:underline">
          ← Kembali ke daftar penyewaan
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4">
        <h1 className="font-display text-5xl tracking-wide">{title}</h1>
        <div className="mt-1 h-1.5 w-24 bg-mustard" />
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 border-4 border-ink bg-paper p-6 shadow-[8px_8px_0_0_var(--color-racing)]"
      >
        {message && (
          <p role="alert" className="border-2 border-racing bg-racing/10 px-3 py-2 text-sm text-racing">
            {message}
          </p>
        )}

        {isAdmin && (
          <label className="block text-sm">
            <span className="mb-1 block font-semibold uppercase tracking-wide">Pelanggan</span>
            <Select
              value={pelangganId}
              onChange={setPelangganId}
              invalid={Boolean(errors.pelangganId)}
              options={[
                { value: '', label: 'Pilih pelanggan...' },
                ...pelangganOpsi.map((p) => ({ value: String(p.id), label: `${p.nama} (${p.noHp})` })),
              ]}
            />
            {errors.pelangganId && <span className="mt-1 block text-sm text-racing">{errors.pelangganId}</span>}
          </label>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1 block font-semibold uppercase tracking-wide">Tanggal mulai</span>
            <DatePicker value={tanggalMulai} onChange={setTanggalMulai} invalid={Boolean(errors.tanggalMulai)} />
            {errors.tanggalMulai && <span className="mt-1 block text-sm text-racing">{errors.tanggalMulai}</span>}
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-semibold uppercase tracking-wide">Tanggal selesai</span>
            <DatePicker value={tanggalSelesai} onChange={setTanggalSelesai} invalid={Boolean(errors.tanggalSelesai)} />
            {errors.tanggalSelesai && <span className="mt-1 block text-sm text-racing">{errors.tanggalSelesai}</span>}
          </label>
        </div>

        <div>
          <p className="mb-2 text-sm font-semibold uppercase tracking-wide">Kendaraan yang disewa</p>
          <div className="space-y-3">
            {items.map((it, index) => (
              <ItemRow
                key={it.key}
                item={it}
                options={kendaraanOpsi}
                takenIds={items.filter((other) => other.key !== it.key).map((other) => other.kendaraanId)}
                errors={{
                  kendaraanId: errors[`items.${index}.kendaraanId`],
                  jumlah: errors[`items.${index}.jumlah`],
                }}
                canRemove={items.length > 1}
                onChange={updateItem}
                onRemove={removeItem}
              />
            ))}
          </div>
          {errors.items && <p className="mt-2 text-sm text-racing">{errors.items}</p>}
          <button
            type="button"
            onClick={addItem}
            className="mt-3 border-2 border-ink px-3 py-1 font-display text-lg tracking-wide hover:bg-mustard"
          >
            + Tambah kendaraan
          </button>
        </div>

        <div className="border-2 border-dashed border-ink/40 bg-cream/60 p-3 text-sm">
          <p>
            Durasi: <strong>{durasi === null ? '-' : `${durasi} hari`}</strong>
          </p>
          <p>
            Perkiraan total: <strong>{perkiraanTotal === null ? '-' : formatRupiah(perkiraanTotal)}</strong>
          </p>
          <p className="mt-1 text-xs text-steel">Nilai resmi dihitung oleh server saat pengajuan dikirim.</p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="border-2 border-ink bg-racing px-5 py-2 font-display text-2xl tracking-wide text-cream shadow-[4px_4px_0_0_var(--color-ink)] hover:bg-flame disabled:opacity-60"
          >
            {submitting ? 'Memproses...' : isEdit ? 'Simpan perubahan' : 'Kirim pengajuan'}
          </button>
          <Link
            to="/penyewaan"
            className="border-2 border-ink px-5 py-2 font-display text-2xl tracking-wide hover:bg-mustard"
          >
            Batal
          </Link>
        </div>
      </form>

      {sukses && (
        <SewaBerhasilDialog
          kode={sukses.kode}
          tanggalMulai={sukses.tanggalMulai}
          olehAdmin={isAdmin}
          onLanjut={() =>
            navigate(`/penyewaan/${sukses.id}`, {
              state: { success: 'Pengajuan sewa berhasil dikirim.' },
            })
          }
        />
      )}
    </div>
  )
}