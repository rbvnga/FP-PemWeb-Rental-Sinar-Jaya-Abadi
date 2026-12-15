import type {
  BahanBakarKendaraan,
  SpesifikasiKendaraan,
  TransmisiKendaraan,
} from '../types/kendaraan'

export const OPSI_TRANSMISI: { value: TransmisiKendaraan; label: string }[] = [
  { value: 'MATIC', label: 'Matic' },
  { value: 'MANUAL', label: 'Manual' },
]

export const OPSI_BAHAN_BAKAR: { value: BahanBakarKendaraan; label: string }[] = [
  { value: 'BENSIN', label: 'Bensin' },
  { value: 'DIESEL', label: 'Diesel' },
  { value: 'LISTRIK', label: 'Listrik' },
  { value: 'HYBRID', label: 'Hybrid' },
]

const LABEL_TRANSMISI: Record<TransmisiKendaraan, string> = {
  MATIC: 'Matic',
  MANUAL: 'Manual',
}

const LABEL_BAHAN_BAKAR: Record<BahanBakarKendaraan, string> = {
  BENSIN: 'Bensin',
  DIESEL: 'Diesel',
  LISTRIK: 'Listrik',
  HYBRID: 'Hybrid',
}

export interface ItemSpesifikasi {
  label: string
  nilai: string
}

export function labelTransmisi(nilai?: TransmisiKendaraan | null): string | null {
  return nilai ? LABEL_TRANSMISI[nilai] : null
}

export function labelBahanBakar(nilai?: BahanBakarKendaraan | null): string | null {
  return nilai ? LABEL_BAHAN_BAKAR[nilai] : null
}

export function formatKapasitasMesin(cc?: number | null): string | null {
  return cc != null ? `${cc} cc` : null
}

export function formatJumlahKursi(jumlah?: number | null): string | null {
  return jumlah != null ? `${jumlah} kursi` : null
}

export function formatTahunProduksi(tahun?: number | null): string | null {
  return tahun != null ? String(tahun) : null
}

// Hanya mengembalikan spesifikasi yang terisi; field null tidak ditampilkan.
export function daftarSpesifikasi(kendaraan: SpesifikasiKendaraan): ItemSpesifikasi[] {
  const items: ItemSpesifikasi[] = []

  const transmisi = labelTransmisi(kendaraan.transmisi)
  if (transmisi) items.push({ label: 'Transmisi', nilai: transmisi })

  const kapasitas = formatKapasitasMesin(kendaraan.kapasitasMesinCc)
  if (kapasitas) items.push({ label: 'Kapasitas mesin', nilai: kapasitas })

  const kursi = formatJumlahKursi(kendaraan.jumlahKursi)
  if (kursi) items.push({ label: 'Jumlah kursi', nilai: kursi })

  const bahanBakar = labelBahanBakar(kendaraan.bahanBakar)
  if (bahanBakar) items.push({ label: 'Bahan bakar', nilai: bahanBakar })

  const tahun = formatTahunProduksi(kendaraan.tahunProduksi)
  if (tahun) items.push({ label: 'Tahun produksi', nilai: tahun })

  return items
}

// Chip ringkas untuk daftar: maksimal 3 nilai yang terisi (mis. "Matic", "155 cc").
export function chipSpesifikasi(kendaraan: SpesifikasiKendaraan, maksimal = 3): string[] {
  return daftarSpesifikasi(kendaraan)
    .slice(0, maksimal)
    .map((item) => item.nilai)
}
