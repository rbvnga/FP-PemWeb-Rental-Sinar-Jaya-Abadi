import type { Kendaraan, Meta, StatusSewa } from './index'

export interface RiwayatSewaKendaraan {
  id: number
  jumlah: number
  hargaPerHari: number
  penyewaan: {
    id: number
    kode: string
    status: StatusSewa
    tanggalMulai: string
    tanggalSelesai: string
    pelanggan?: { nama: string }
  }
}

export interface KendaraanDetail extends Kendaraan {
  detail?: RiwayatSewaKendaraan[]
}

export interface OpsiKategori {
  id: number
  nama: string
  jenis: 'MOTOR' | 'MOBIL'
}

// Backend kendaraan saat ini mengirim `pagination`; spesifikasi meminta `meta`.
// Tipe ini menerima keduanya supaya halaman tetap jalan sebelum disamakan.
export interface PagedResponse<T> {
  data: T[]
  meta?: Meta
  pagination?: Meta
}