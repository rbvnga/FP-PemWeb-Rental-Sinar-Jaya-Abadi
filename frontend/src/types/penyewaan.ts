import type { JenisKendaraan, Penyewaan } from './index'

export interface OpsiKendaraan {
  id: number
  nama: string
  merek: string
  hargaPerHari: number
  stokTersedia: number
  kategori?: { id: number; nama: string; jenis: JenisKendaraan }
}

export interface OpsiPelanggan {
  id: number
  nama: string
  noHp: string
}

export interface ItemState {
  key: string
  kendaraanId: string
  jumlah: string
}

export interface PenyewaanInput {
  pelangganId?: number
  tanggalMulai: string
  tanggalSelesai: string
  items: { kendaraanId: number; jumlah: number }[]
}

export interface PenyewaanSaveResponse {
  message?: string
  data: Penyewaan
}