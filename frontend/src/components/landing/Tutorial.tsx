import StatusBadge from '../StatusBadge'
import type { StatusSewa } from '../../types'

interface Langkah {
  judul: string
  isi: string
  // Aturan penting dipisah dari kalimat utama agar mudah dipindai
  catatan?: string[]
}

const LANGKAH: Langkah[] = [
  {
    judul: 'Daftar akun',
    isi: 'Isi email, password, nama, nomor HP, dan nomor KTP, lalu masuk dengan akunmu.',
    catatan: ['Pendaftaran selalu berperan sebagai pelanggan.'],
  },
  {
    judul: 'Pilih kendaraan',
    isi: 'Lihat katalog dan pilih motor atau mobil yang kamu mau.',
    catatan: ['Hanya kendaraan aktif yang bisa disewa.'],
  },
  {
    judul: 'Ajukan sewa',
    isi: 'Tentukan tanggal mulai dan tanggal selesai, lalu tambahkan satu atau beberapa kendaraan beserta jumlahnya.',
    catatan: [
      'Tanggal mulai tidak boleh di masa lalu.',
      'Durasi sewa 1 sampai 30 hari.',
      'Satu kendaraan hanya satu baris per pengajuan.',
      'Maksimal 3 pengajuan aktif sekaligus.',
      'Total biaya = jumlah × harga per hari × jumlah hari, dihitung oleh sistem.',
    ],
  },
  {
    judul: 'Tunggu keputusan admin',
    isi: 'Status awal DIAJUKAN. Admin akan menyetujui atau menolak, dan alasan penolakan ditampilkan.',
    catatan: ['Selama masih DIAJUKAN, pengajuan bisa kamu edit atau batalkan sendiri.'],
  },
  {
    judul: 'Disetujui lalu serah terima',
    isi: 'Saat DISETUJUI, stok kendaraan berkurang. Setelah itu admin melakukan serah terima dan status menjadi BERJALAN.',
    catatan: ['Jika stok ternyata kurang, persetujuan dibatalkan sistem.'],
  },
  {
    judul: 'Kembalikan kendaraan',
    isi: 'Saat dikembalikan, status menjadi DIKEMBALIKAN.',
    catatan: [
      'Tepat waktu berarti denda 0.',
      'Jika terlambat, denda = hari terlambat × 50% × tarif harian seluruh unit yang disewa.',
    ],
  },
]

function Langkahan() {
  return (
    <ol>
      {LANGKAH.map((l, i) => {
        const terakhir = i === LANGKAH.length - 1

        return (
          <li key={l.judul} className={`relative pl-16 ${terakhir ? '' : 'pb-8'}`}>
            {/* Rel penghubung antar-langkah */}
            {!terakhir && (
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-[22px] top-12 w-1 bg-ink/20"
              />
            )}

            <span
              aria-hidden="true"
              className="absolute left-0 top-0 flex h-12 w-12 items-center justify-center border-2 border-ink bg-racing font-display text-3xl text-cream shadow-[3px_3px_0_0_var(--color-ink)]"
            >
              {i + 1}
            </span>

            <h3 className="flex min-h-12 items-center font-display text-3xl tracking-wide">
              <span className="sr-only">Langkah {i + 1}: </span>
              {l.judul}
            </h3>

            <p className="mt-1 text-ink/80">{l.isi}</p>

            {l.catatan && (
              <ul className="mt-3 space-y-1.5 border-2 border-dashed border-ink/30 bg-cream px-4 py-3 text-sm">
                {l.catatan.map((c) => (
                  <li key={c} className="flex gap-2">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-2 w-2 shrink-0 border border-ink bg-mustard"
                    />
                    {c}
                  </li>
                ))}
              </ul>
            )}
          </li>
        )
      })}
    </ol>
  )
}

const JALUR_UTAMA: { status: StatusSewa; aksi?: string }[] = [
  { status: 'DIAJUKAN' },
  { status: 'DISETUJUI', aksi: 'Admin menyetujui' },
  { status: 'BERJALAN', aksi: 'Serah terima' },
  { status: 'DIKEMBALIKAN', aksi: 'Kendaraan kembali' },
]

function Panah() {
  return (
    <span aria-hidden="true" className="font-display text-xl text-ink/60">
      →
    </span>
  )
}

function AlurStatus() {
  return (
    <aside
      aria-labelledby="judul-alur-status"
      className="self-start border-4 border-ink bg-cream p-5 shadow-[6px_6px_0_0_var(--color-mustard)] lg:sticky lg:top-24"
    >
      <h3 id="judul-alur-status" className="font-display text-3xl tracking-wide">
        Alur status
      </h3>
      <div className="mt-1 h-1.5 w-16 bg-mustard" />

      {/* Jalur utama: kolom tegak dengan lebar badge yang sama */}
      <ol className="mt-4">
        {JALUR_UTAMA.map((s) => (
          <li key={s.status}>
            {s.aksi && (
              <p className="flex items-center justify-center gap-2 py-1.5 text-xs font-semibold uppercase tracking-wide text-steel">
                <span aria-hidden="true" className="font-display text-lg leading-none text-ink/60">
                  ↓
                </span>
                {s.aksi}
              </p>
            )}
            <StatusBadge status={s.status} size="lg" className="w-full text-center" />
          </li>
        ))}
      </ol>

      {/* Jalur lain */}
      <p className="mt-6 font-display text-xl tracking-wide">Jalur lain</p>
      <div className="mt-2 space-y-3">
        <div className="border-2 border-dashed border-ink/40 bg-paper p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-steel">Admin menolak</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusBadge status="DIAJUKAN" />
            <Panah />
            <StatusBadge status="DITOLAK" />
          </div>
        </div>

        <div className="border-2 border-dashed border-ink/40 bg-paper p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-steel">
            Batal sebelum serah terima
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusBadge status="DIAJUKAN" />
            <span aria-hidden="true" className="text-ink/60">
              /
            </span>
            <StatusBadge status="DISETUJUI" />
            <Panah />
            <StatusBadge status="DIBATALKAN" />
          </div>
        </div>
      </div>
    </aside>
  )
}

export default function Tutorial() {
  return (
    <section id="tutorial" className="scroll-mt-24 bg-paper py-12">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="font-display text-5xl tracking-wide">Cara menyewa</h2>
        <div className="mt-1 h-1.5 w-24 bg-mustard" />
        <p className="mt-3 max-w-2xl text-steel">
          Enam langkah dari daftar akun sampai kendaraan dikembalikan.
        </p>

        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-12">
          <Langkahan />
          <AlurStatus />
        </div>
      </div>
    </section>
  )
}
