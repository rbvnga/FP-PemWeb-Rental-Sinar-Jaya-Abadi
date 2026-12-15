import { INFO_USAHA } from './infoUsaha'

export interface ItemFaq {
  tanya: string
  jawab: string
}

export const DAFTAR_FAQ: ItemFaq[] = [
  {
    tanya: 'Bagaimana cara mendaftar akun?',
    jawab:
      'Buka halaman Daftar lalu isi email, password, nama, nomor HP, dan nomor KTP. Akun yang dibuat lewat pendaftaran selalu berperan sebagai pelanggan. Setelah itu masuk dengan email dan password tadi.',
  },
  {
    tanya: 'Berapa lama durasi sewa yang diperbolehkan?',
    jawab:
      'Minimal 1 hari dan maksimal 30 hari. Tanggal selesai harus setelah tanggal mulai.',
  },
  {
    tanya: 'Bolehkah memilih tanggal mulai di masa lalu?',
    jawab:
      'Tidak. Tanggal mulai tidak boleh sebelum hari ini. Pilih hari ini atau tanggal setelahnya.',
  },
  {
    tanya: 'Bisakah menyewa motor dan mobil sekaligus?',
    jawab:
      'Bisa. Satu pengajuan boleh memuat beberapa jenis kendaraan, misalnya 2 motor dan 1 mobil. Satu kendaraan hanya boleh muncul pada satu baris per pengajuan; atur jumlah unitnya di baris itu.',
  },
  {
    tanya: 'Berapa banyak pengajuan yang boleh aktif bersamaan?',
    jawab:
      'Maksimal 3 pengajuan aktif sekaligus. Pengajuan aktif adalah yang berstatus DIAJUKAN, DISETUJUI, atau BERJALAN.',
  },
  {
    tanya: 'Bagaimana total biaya sewa dihitung?',
    jawab:
      'Total = jumlah unit × harga per hari × jumlah hari, untuk setiap kendaraan, lalu dijumlahkan. Perhitungan dilakukan otomatis oleh sistem. Harga per hari dikunci saat pengajuan dibuat, jadi perubahan harga setelahnya tidak memengaruhi pengajuanmu.',
  },
  {
    tanya: 'Kapan stok kendaraan berkurang dan bertambah?',
    jawab:
      'Stok berkurang saat pengajuan DISETUJUI. Stok bertambah kembali saat kendaraan DIKEMBALIKAN, atau saat pengajuan yang sudah DISETUJUI dibatalkan.',
  },
  {
    tanya: 'Bagaimana jika stok tidak cukup saat pengajuan akan disetujui?',
    jawab:
      'Persetujuan dibatalkan oleh sistem agar stok tidak pernah menjadi negatif dan tidak terjadi dobel pemesanan. Kamu bisa mengajukan ulang dengan jumlah atau kendaraan lain.',
  },
  {
    tanya: 'Kapan pengajuan bisa diedit atau dibatalkan?',
    jawab:
      'Pelanggan hanya bisa mengedit atau membatalkan pengajuan selama statusnya masih DIAJUKAN. Setelah diproses admin, pengajuan tidak bisa diubah oleh pelanggan.',
  },
  {
    tanya: 'Apa yang terjadi jika pengajuan ditolak?',
    jawab:
      'Status menjadi DITOLAK dan alasan penolakan dari admin ditampilkan di detail pengajuan. Pengajuan yang ditolak tidak lagi dihitung sebagai pengajuan aktif, jadi kamu bisa membuat pengajuan baru.',
  },
  {
    tanya: 'Bagaimana denda keterlambatan dihitung?',
    jawab:
      'Denda = jumlah hari terlambat × 50% × tarif harian seluruh unit yang disewa. Jika kendaraan dikembalikan tepat waktu, denda 0.',
  },
  {
    tanya: 'Apa arti setiap status penyewaan?',
    jawab:
      'DIAJUKAN: menunggu keputusan admin. DISETUJUI: disetujui dan stok sudah dikurangi. BERJALAN: kendaraan sudah diserahkan. DIKEMBALIKAN: sewa selesai. DITOLAK: ditolak admin beserta alasannya. DIBATALKAN: dibatalkan sebelum berjalan.',
  },
  {
    tanya: 'Apakah data saya aman?',
    jawab:
      'Pelanggan hanya dapat melihat pengajuan miliknya sendiri. Akun admin tidak dapat dibuat lewat pendaftaran, jadi tidak ada yang bisa mengangkat dirinya menjadi admin.',
  },
  {
    tanya: 'Bagaimana cara menghubungi Rental Sinar Jaya Abadi?',
    jawab: `Datang ke ${INFO_USAHA.alamat}, hubungi WhatsApp ${INFO_USAHA.teleponTampil}, atau kirim email ke ${INFO_USAHA.email}. Jam operasional: Senin – Sabtu 08.00 – 20.00 WIB, Minggu 09.00 – 17.00 WIB.`,
  },
]