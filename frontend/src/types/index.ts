
export type Role = 'ADMIN' | 'PELANGGAN'
export type JenisKendaraan = 'MOTOR' | 'MOBIL'

export type StatusSewa =
  | 'DIAJUKAN'
  | 'DISETUJUI'
  | 'BERJALAN'
  | 'DIKEMBALIKAN'
  | 'DITOLAK'
  | 'DIBATALKAN'

export interface Meta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface ListResponse<T> {
  data: T[]
  meta: Meta
}

export interface DataResponse<T> {
  data: T
}

export interface AuthUser {
  id: number
  email: string
  role: Role
  nama: string | null
}

export interface LoginResult {
  token: string
  user: AuthUser
}

export interface Kategori {
  id: number
  nama: string
  jenis: JenisKendaraan
  _count?: {
    kendaraan: number
  }
}

export interface Kendaraan {
  id: number
  kategoriId: number
  nama: string
  merek: string
  hargaPerHari: number
  stokTotal: number
  stokTersedia: number
  aktif: boolean
  kategori?: Kategori
}

export interface Pelanggan {
  id: number
  userId: number | null
  nama: string
  noHp: string
  noKtp: string
  _count?: {
    penyewaan: number
  }
}

export interface OpsiKendaraan {
  id: number
  nama: string
  merek: string
  hargaPerHari: number
  stokTersedia: number
  kategori: {
    id: number
    nama: string
    jenis: JenisKendaraan
  }
}

export interface OpsiPelanggan {
  id: number
  nama: string
  noHp: string
}

export interface DetailPenyewaan {
  id: number
  kendaraanId: number
  jumlah: number
  hargaPerHari: number
  kendaraan?: Kendaraan
}

export interface LogStatus {
  id: number
  dariStatus: StatusSewa | null
  keStatus: StatusSewa
  keterangan: string | null
  createdAt: string
  user?: {
    id: number
    email: string
    role: Role
  } | null
}

export interface Penyewaan {
  id: number
  kode: string
  pelangganId: number
  tanggalMulai: string
  tanggalSelesai: string
  tanggalKembali: string | null
  status: StatusSewa
  totalBiaya: number
  denda: number
  alasanTolak: string | null
  createdAt: string
  pelanggan?: Pelanggan
  detail?: DetailPenyewaan[]
  logStatus?: LogStatus[]
}

export type FieldErrors = Record<string, string>
export type RentalStatus = StatusSewa
export type Rental = Penyewaan
export type RentalItem = DetailPenyewaan
export type RentalStatusLog = LogStatus