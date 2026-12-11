import { z } from "zod";

const noHpSchema = z
  .string()
  .trim()
  .regex(
    /^(\+62|62|0)8[1-9][0-9]{6,11}$/,
    "Nomor HP harus menggunakan format nomor Indonesia yang valid."
  );

export const pelangganSchema = z.object({
  nama: z.string().trim().min(1, "Nama pelanggan wajib diisi."),
  noHp: noHpSchema,
  noKtp: z
    .string()
    .trim()
    .length(16, "Nomor KTP harus 16 digit.")
    .regex(/^\d+$/, "Nomor KTP hanya boleh berisi angka."),
});

export const updatePelangganSchema = z.object({
  nama: z.string().trim().min(1, "Nama pelanggan wajib diisi.").optional(),
  noHp: noHpSchema.optional(),
}).strict();