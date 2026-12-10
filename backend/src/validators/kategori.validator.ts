
import { z } from "zod";

export const kategoriSchema = z.object({
  nama: z
    .string()
    .trim()
    .min(1, "Nama kategori wajib diisi."),

  jenis: z.enum(["MOTOR", "MOBIL"]),
});

export const updateKategoriSchema = kategoriSchema.partial();
