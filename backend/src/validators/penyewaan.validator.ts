
import { z } from "zod";

export const penyewaanSchema = z.object({
  pelangganId: z.number().int().positive().optional(),
  tanggalMulai: z.iso.date(),
  tanggalSelesai: z.iso.date(),
  items: z.array(
    z.object({
      kendaraanId: z.number().int().positive(),
      jumlah: z.number().int().min(1),
    })
  ).min(1, "Minimal satu kendaraan harus dipilih."),
});

export const updatePenyewaanSchema = penyewaanSchema;

export const tolakSchema = z.object({
  alasanTolak: z.string().min(1, "Alasan penolakan wajib diisi."),
});

export const kembalikanSchema = z.object({
  tanggalKembali: z.iso.date(),
});
