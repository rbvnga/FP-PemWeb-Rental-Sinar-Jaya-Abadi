import type { Kendaraan } from '../types'

type KendaraanGambar = Pick<Kendaraan, 'nama' | 'gambarUrl'>

// Ubah nama kendaraan menjadi slug nama file, mis. "Vario 160" -> "vario-160"
export function slugNamaKendaraan(nama: string): string {
  return nama
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

// Gambar unggahan admin dipakai lebih dulu; bila tidak ada, pakai foto seed.
export function getGambarKendaraan(kendaraan: KendaraanGambar): string {
  if (kendaraan.gambarUrl) return kendaraan.gambarUrl
  return `/kendaraan/${slugNamaKendaraan(kendaraan.nama)}.webp`
}
