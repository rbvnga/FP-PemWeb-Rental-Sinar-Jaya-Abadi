import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

// Skrip ini hanya mengisi kolom spesifikasi kendaraan seed berdasarkan nama.
// Tidak membuat atau menghapus data apa pun dan aman dijalankan berulang.
// Sumber tiap nilai dicatat di prisma/SUMBER-SPESIFIKASI.md.

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL belum diatur di file .env");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

type Transmisi = "MATIC" | "MANUAL";
type BahanBakar = "BENSIN" | "DIESEL" | "LISTRIK" | "HYBRID";

interface SpesifikasiSeed {
  nama: string;
  transmisi: Transmisi | null;
  kapasitasMesinCc: number | null;
  jumlahKursi: number | null;
  bahanBakar: BahanBakar | null;
  tahunProduksi: number | null;
}

const spesifikasiSeed: SpesifikasiSeed[] = [
  {
    nama: "Vario 160",
    transmisi: "MATIC",
    kapasitasMesinCc: 157,
    jumlahKursi: 2,
    bahanBakar: "BENSIN",
    tahunProduksi: 2022,
  },
  {
    nama: "NMAX",
    transmisi: "MATIC",
    kapasitasMesinCc: 155,
    jumlahKursi: 2,
    bahanBakar: "BENSIN",
    tahunProduksi: 2020,
  },
  {
    nama: "Scoopy",
    transmisi: "MATIC",
    kapasitasMesinCc: 110,
    jumlahKursi: 2,
    bahanBakar: "BENSIN",
    tahunProduksi: 2020,
  },
  {
    nama: "CB150R",
    transmisi: "MANUAL",
    kapasitasMesinCc: 149,
    jumlahKursi: 2,
    bahanBakar: "BENSIN",
    tahunProduksi: 2016,
  },
  {
    nama: "Vixion",
    transmisi: "MANUAL",
    kapasitasMesinCc: 150,
    jumlahKursi: 2,
    bahanBakar: "BENSIN",
    // Tahun generasi tidak dapat dipastikan dari sumber foto; biarkan null.
    tahunProduksi: null,
  },
  {
    nama: "Avanza",
    // Varian 1.5 G tersedia M/T dan CVT; tipe unit seed tidak diketahui.
    transmisi: null,
    kapasitasMesinCc: 1496,
    jumlahKursi: 7,
    bahanBakar: "BENSIN",
    tahunProduksi: 2022,
  },
  {
    nama: "Xenia",
    // Varian 1.3 R tersedia M/T dan CVT; tipe unit seed tidak diketahui.
    transmisi: null,
    kapasitasMesinCc: 1329,
    jumlahKursi: 7,
    bahanBakar: "BENSIN",
    tahunProduksi: 2022,
  },
  {
    nama: "Ertiga",
    // Varian 1.4 GX tersedia M/T dan A/T; tipe unit seed tidak diketahui.
    transmisi: null,
    kapasitasMesinCc: 1373,
    jumlahKursi: 7,
    bahanBakar: "BENSIN",
    tahunProduksi: 2013,
  },
  {
    nama: "Innova",
    // Innova Zenix seluruh tipe memakai CVT.
    transmisi: "MATIC",
    kapasitasMesinCc: 1987,
    jumlahKursi: 7,
    bahanBakar: "BENSIN",
    tahunProduksi: 2022,
  },
  {
    nama: "Rush",
    // Varian GR Sport tersedia M/T dan A/T; tipe unit seed tidak diketahui.
    transmisi: null,
    kapasitasMesinCc: 1496,
    jumlahKursi: 7,
    bahanBakar: "BENSIN",
    tahunProduksi: 2024,
  },
];

async function main() {
  let diperbarui = 0;
  let tidakDitemukan = 0;

  for (const spesifikasi of spesifikasiSeed) {
    const { nama, ...data } = spesifikasi;
    const hasil = await prisma.kendaraan.updateMany({
      where: { nama },
      data,
    });

    if (hasil.count === 0) {
      tidakDitemukan += 1;
      console.warn(`- ${nama}: tidak ditemukan, dilewati.`);
      continue;
    }

    diperbarui += hasil.count;
    console.log(`- ${nama}: spesifikasi diperbarui (${hasil.count} data).`);
  }

  console.log(
    `Selesai: ${diperbarui} kendaraan diperbarui, ${tidakDitemukan} tidak ditemukan.`
  );
}

main()
  .catch((error) => {
    console.error("Gagal mengisi spesifikasi:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
