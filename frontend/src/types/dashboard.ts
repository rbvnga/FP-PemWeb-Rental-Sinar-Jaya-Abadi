import type { JenisKendaraan, Role, StatusSewa } from './index'

export interface RekapStatus {
  status: StatusSewa
  jumlah: number
}

export interface StokKategori {
  kategoriId: number
  nama: string
  jenis: JenisKendaraan
  jumlahKendaraan: number
  stokTotal: number
  stokTersedia: number
  stokTerpakai: number
}

export interface AktivitasLog {
  id: number
  dariStatus: StatusSewa | null
  keStatus: StatusSewa
  keterangan: string | null
  createdAt: string
  penyewaan: { id: number; kode: string }
  oleh: string
  role: Role
}

export interface RingkasanDashboard {
  kartu: {
    menunggu: number
    berjalan: number
    totalPendapatan: number
    totalDenda: number
  }
  rekapStatus: RekapStatus[]
  totalPengajuan: number
  stokPerKategori: StokKategori[]
  aktivitasTerakhir: AktivitasLog[]
  diperbaruiPada: string
}