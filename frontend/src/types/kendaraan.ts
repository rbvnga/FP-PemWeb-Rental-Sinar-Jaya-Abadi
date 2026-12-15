import type { Kendaraan, Meta, StatusSewa } from './index'

export type TransmisiKendaraan = 'MATIC' | 'MANUAL'
export type BahanBakarKendaraan = 'BENSIN' | 'DIESEL' | 'LISTRIK' | 'HYBRID'

// Spesifikasi opsional kendaraan; semua field boleh kosong/null.
export interface SpesifikasiKendaraan {
  transmisi?: TransmisiKendaraan | null
  kapasitasMesinCc?: number | null
  jumlahKursi?: number | null
  bahanBakar?: BahanBakarKendaraan | null
  tahunProduksi?: number | null
}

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