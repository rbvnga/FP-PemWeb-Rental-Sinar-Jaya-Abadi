export interface PublikKendaraan {
  id: number
  nama: string
  merek: string
  hargaPerHari: number
  stokTersedia: number
  gambarUrl: string | null
  transmisi: 'MATIC' | 'MANUAL' | null
  kapasitasMesinCc: number | null
  jumlahKursi: number | null
  bahanBakar: 'BENSIN' | 'DIESEL' | 'LISTRIK' | 'HYBRID' | null
  tahunProduksi: number | null
  kategori: {
    nama: string
    jenis: 'MOTOR' | 'MOBIL'
  }
}