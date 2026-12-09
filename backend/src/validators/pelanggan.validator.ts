import { z } from "zod";

export const pelangganSchema = z.object({
  nama: z.string().trim().min(1, "Nama pelanggan wajib diisi."),
  noHp: z.string().trim().min(1, "Nomor HP wajib diisi."),
  noKtp: z.string().trim().length(16, "Nomor KTP harus 16 digit.").regex(/^\d+$/, "Nomor KTP hanya boleh berisi angka."),
});

export const updatePelangganSchema = pelangganSchema.partial();