
import { z } from "zod";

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
});

export const updateKendaraanSchema = kendaraanSchema.partial().extend({
  aktif: z.boolean().optional(),
});
