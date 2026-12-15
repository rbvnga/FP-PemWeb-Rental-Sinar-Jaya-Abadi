
import { z } from "zod";

const TRANSMISI_DIIZINKAN = ["MATIC", "MANUAL"] as const;
const BAHAN_BAKAR_DIIZINKAN = ["BENSIN", "DIESEL", "LISTRIK", "HYBRID"] as const;
const TAHUN_MAKSIMAL = new Date().getFullYear() + 1;

export const kendaraanSchema = z.object({
  kategoriId: z
    .number()
    .int("ID kategori harus berupa bilangan bulat.")
    .positive("ID kategori harus lebih dari 0."),

  nama: z
    .string()
    .trim()
    .min(1, "Nama kendaraan wajib diisi."),

  merek: z
    .string()
    .trim()
    .min(1, "Merek kendaraan wajib diisi."),

  hargaPerHari: z
    .number()
    .int("Harga harus berupa bilangan bulat.")
    .positive("Harga per hari harus lebih dari 0."),

  stokTotal: z
    .number()
    .int("Stok harus berupa bilangan bulat.")
    .nonnegative("Stok tidak boleh negatif."),

  // Spesifikasi opsional: boleh tidak dikirim, atau null untuk mengosongkan.
  transmisi: z
    .enum(TRANSMISI_DIIZINKAN, {
      error: "Transmisi harus MATIC atau MANUAL.",
    })
    .nullable()
    .optional(),

  kapasitasMesinCc: z
    .number()
    .int("Kapasitas mesin harus berupa bilangan bulat.")
    .min(50, "Kapasitas mesin minimal 50 cc.")
    .max(8000, "Kapasitas mesin maksimal 8000 cc.")
    .nullable()
    .optional(),

  jumlahKursi: z
    .number()
    .int("Jumlah kursi harus berupa bilangan bulat.")
    .min(1, "Jumlah kursi minimal 1.")
    .max(20, "Jumlah kursi maksimal 20.")
    .nullable()
    .optional(),

  bahanBakar: z
    .enum(BAHAN_BAKAR_DIIZINKAN, {
      error: "Bahan bakar harus BENSIN, DIESEL, LISTRIK, atau HYBRID.",
    })
    .nullable()
    .optional(),

  tahunProduksi: z
    .number()
    .int("Tahun produksi harus berupa bilangan bulat.")
    .min(1990, "Tahun produksi minimal 1990.")
    .max(TAHUN_MAKSIMAL, `Tahun produksi maksimal ${TAHUN_MAKSIMAL}.`)
    .nullable()
    .optional(),
});

export const updateKendaraanSchema = kendaraanSchema.partial();
