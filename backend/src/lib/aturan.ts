
import { AppError } from "./AppError.js";

export interface ItemSewa {
  jumlah: number;
  hargaPerHari: number;
}

function parseTanggal(tanggal: string): Date {
  const hasil = new Date(`${tanggal}T00:00:00.000Z`);

  if (
    Number.isNaN(hasil.getTime()) ||
    hasil.toISOString().slice(0, 10) !== tanggal
  ) {
    throw new AppError("Format tanggal tidak valid.", 400);
  }

  return hasil;
}

export function hitungDurasi(
  tanggalMulai: string,
  tanggalSelesai: string
): number {
  const mulai = parseTanggal(tanggalMulai);
  const selesai = parseTanggal(tanggalSelesai);

  const selisih = selesai.getTime() - mulai.getTime();
  const hari = selisih / (1000 * 60 * 60 * 24);

  if (hari < 1) {
    throw new AppError(
      "Tanggal selesai harus setelah tanggal mulai.",
      400,
      { tanggalSelesai: "Tanggal selesai harus setelah tanggal mulai." }
    );
  }

  if (hari > 30) {
    throw new AppError(
      "Durasi penyewaan maksimal 30 hari.",
      422,
      { tanggalSelesai: "Durasi penyewaan maksimal 30 hari." }
    );
  }

  return hari;
}

export function validasiTanggalMulai(
  tanggalMulai: string
): void {
  const mulai = parseTanggal(tanggalMulai);

  const sekarang = new Date();
  const hariIni = new Date(
    Date.UTC(
      sekarang.getUTCFullYear(),
      sekarang.getUTCMonth(),
      sekarang.getUTCDate()
    )
  );

  if (mulai < hariIni) {
    throw new AppError(
      "Tanggal mulai tidak boleh di masa lalu.",
      400,
      { tanggalMulai: "Tanggal mulai tidak boleh di masa lalu." }
    );
  }
}

export function hitungTotalBiaya(
  items: ItemSewa[],
  durasi: number
): number {
  if (items.length === 0) {
    throw new AppError(
      "Minimal harus ada satu kendaraan.",
      400
    );
  }

  return items.reduce((total, item) => {
    if (
      !Number.isInteger(item.jumlah) ||
      item.jumlah < 1 ||
      !Number.isInteger(item.hargaPerHari) ||
      item.hargaPerHari < 0
    ) {
      throw new AppError(
        "Jumlah atau harga kendaraan tidak valid.",
        400
      );
    }

    return total + item.jumlah * item.hargaPerHari * durasi;
  }, 0);
}

export function hitungDenda(
  tanggalKembali: string,
  tanggalSelesai: string,
  items: ItemSewa[]
): number {
  const kembali = parseTanggal(tanggalKembali);
  const selesai = parseTanggal(tanggalSelesai);

  const selisih = kembali.getTime() - selesai.getTime();

  const hariTerlambat = Math.max(
    0,
    Math.ceil(selisih / (1000 * 60 * 60 * 24))
  );

  const tarifHarian = items.reduce(
    (total, item) =>
      total + item.jumlah * item.hargaPerHari,
    0
  );

  return Math.round(hariTerlambat * 0.5 * tarifHarian);
}
