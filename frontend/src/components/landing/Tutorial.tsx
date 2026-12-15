const LANGKAH: { judul: string; isi: string }[] = [
  {
    judul: 'Daftar akun',
    isi: 'Isi email, password, nama, nomor HP, dan nomor KTP. Pendaftaran selalu berperan sebagai pelanggan. Setelah itu masuk dengan akunmu.',
  },
  {
    judul: 'Pilih kendaraan',
    isi: 'Lihat katalog dan pilih motor atau mobil yang kamu mau. Hanya kendaraan aktif yang bisa disewa.',
  },
  {
    judul: 'Ajukan sewa',
    isi: 'Tentukan tanggal mulai (tidak boleh di masa lalu) dan tanggal selesai (durasi 1 sampai 30 hari). Tambahkan satu atau beberapa kendaraan beserta jumlahnya; satu kendaraan hanya satu baris per pengajuan. Total biaya = jumlah × harga per hari × jumlah hari, dihitung oleh sistem. Maksimal 3 pengajuan aktif sekaligus.',
  },
  {
    judul: 'Tunggu keputusan admin',
    isi: 'Status awal DIAJUKAN. Selama itu pengajuan masih bisa kamu edit atau batalkan sendiri. Admin akan menyetujui atau menolak, dan alasan penolakan ditampilkan.',
  },
  {
    judul: 'Disetujui lalu serah terima',
    isi: 'Saat DISETUJUI, stok kendaraan berkurang. Jika stok ternyata kurang, persetujuan dibatalkan sistem. Setelah itu admin melakukan serah terima dan status menjadi BERJALAN.',
  },
  {
    judul: 'Kembalikan kendaraan',
    isi: 'Saat dikembalikan, status menjadi DIKEMBALIKAN. Jika terlambat, denda = hari terlambat × 50% × tarif harian seluruh unit yang disewa. Tepat waktu berarti denda 0.',
  },
]

function Status({ nama, kelas }: { nama: string; kelas: string }) {
  return (
    <span
      className={`border-2 border-ink px-3 py-1 font-display text-lg tracking-wide ${kelas}`}
    >
      {nama}
    </span>
  )
}

function Panah() {
  return (
    <span aria-hidden="true" className="font-display text-2xl text-steel">
      →
    </span>
  )
}

function AlurStatus() {
  return (
    <div className="mt-10 border-4 border-ink bg-paper p-5">
      <h3 className="font-display text-3xl tracking-wide">Alur status</h3>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Status nama="DIAJUKAN" kelas="bg-mustard" />
        <Panah />
        <Status nama="DISETUJUI" kelas="bg-mustard" />
        <Panah />
        <Status nama="BERJALAN" kelas="bg-mustard" />
        <Panah />
        <Status nama="DIKEMBALIKAN" kelas="bg-ink text-cream" />
      </div>

      <div className="mt-4 space-y-2 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <Status nama="DIAJUKAN" kelas="bg-mustard" />
          <Panah />
          <Status nama="DITOLAK" kelas="bg-racing text-cream" />
          <span className="text-steel">admin menolak dan memberi alasan</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Status nama="DIAJUKAN / DISETUJUI" kelas="bg-mustard" />
          <Panah />
          <Status nama="DIBATALKAN" kelas="bg-racing text-cream" />
          <span className="text-steel">
            dibatalkan sebelum kendaraan diserahkan
          </span>
        </div>
      </div>
    </div>
  )
}

export default function Tutorial() {
  return (
    <section id="tutorial" className="scroll-mt-24 bg-paper py-12">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="font-display text-5xl tracking-wide">
          Cara menyewa
        </h2>
        <div className="mt-1 h-1.5 w-24 bg-mustard" />

        <ol className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {LANGKAH.map((l, i) => (
            <li
              key={l.judul}
              className="flex gap-3 border-2 border-ink bg-cream p-4"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-racing font-display text-2xl text-cream">
                {i + 1}
              </span>
              <div>
                <h3 className="font-display text-2xl tracking-wide">
                  {l.judul}
                </h3>
                <p className="mt-1 text-sm text-steel">{l.isi}</p>
              </div>
            </li>
          ))}
        </ol>

        <AlurStatus />
      </div>
    </section>
  )
}