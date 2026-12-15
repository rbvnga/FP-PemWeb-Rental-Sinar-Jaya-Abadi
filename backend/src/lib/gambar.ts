import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { AppError } from "./AppError.js";

// Folder penyimpanan gambar kendaraan (didemokan lewat static /uploads)
export const UPLOADS_ROOT = path.resolve(process.cwd(), "uploads");
export const UPLOAD_DIR = path.join(UPLOADS_ROOT, "kendaraan");

const PREFIX_URL = "/uploads/kendaraan/";

// Semua gambar kendaraan diseragamkan ke 800 x 450 (rasio 16:9) dalam format WebP.
export const UKURAN_GAMBAR = { lebar: 800, tinggi: 450 } as const;
export const RESOLUSI_MINIMAL = { lebar: 400, tinggi: 225 } as const;
const KUALITAS_WEBP = 80;

export type EkstensiGambar = "jpg" | "png" | "webp";

function errorGambar(pesan: string): AppError {
  return new AppError(pesan, 400, { gambar: pesan });
}

export async function pastikanFolderUpload(): Promise<void> {
  await mkdir(UPLOAD_DIR, { recursive: true });
}

// Deteksi jenis gambar dari magic bytes file, bukan dari nama atau MIME klien.
export function deteksiEkstensiGambar(buffer: Buffer): EkstensiGambar | null {
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return "jpg";
  }

  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "png";
  }

  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "webp";
  }

  return null;
}

async function bacaMetadataGambar(buffer: Buffer) {
  try {
    return await sharp(buffer, { failOn: "warning" }).metadata();
  } catch {
    throw errorGambar("Gambar tidak dapat diproses. Pastikan file gambar valid.");
  }
}

// Seragamkan gambar: auto-rotate EXIF, crop cover tengah 800x600, WebP q80 tanpa metadata.
// Gagal memproses (file rusak) tidak menulis apa pun ke disk karena semua di memori.
export async function prosesGambarKendaraan(buffer: Buffer): Promise<Buffer> {
  const meta = await bacaMetadataGambar(buffer);

  // Orientation 5-8 berarti gambar diputar 90 derajat, jadi lebar/tinggi bertukar
  // setelah auto-rotate. Validasi resolusi memakai ukuran setelah rotasi.
  const diputar = (meta.orientation ?? 1) >= 5 && (meta.orientation ?? 1) <= 8;
  const lebar = diputar ? meta.height : meta.width;
  const tinggi = diputar ? meta.width : meta.height;

  if (!lebar || !tinggi) {
    throw errorGambar("Gambar tidak dapat diproses. Pastikan file gambar valid.");
  }

  if (lebar < RESOLUSI_MINIMAL.lebar || tinggi < RESOLUSI_MINIMAL.tinggi) {
    throw errorGambar(
      `Resolusi gambar minimal ${RESOLUSI_MINIMAL.lebar} × ${RESOLUSI_MINIMAL.tinggi} piksel.`
    );
  }

  try {
    return await sharp(buffer, { failOn: "warning" })
      .rotate()
      .resize(UKURAN_GAMBAR.lebar, UKURAN_GAMBAR.tinggi, {
        fit: "cover",
        position: "centre",
      })
      .webp({ quality: KUALITAS_WEBP })
      .toBuffer();
  } catch {
    throw errorGambar("Gambar gagal diproses. Pastikan file gambar valid.");
  }
}

// Nama file dibuat server agar tidak memakai nama asli klien dan bebas path traversal.
export function namaFileGambar(
  kendaraanId: number,
  ekstensi: EkstensiGambar
): string {
  return `kendaraan-${kendaraanId}-${randomUUID()}.${ekstensi}`;
}

export function urlGambar(namaFile: string): string {
  return `${PREFIX_URL}${namaFile}`;
}

export async function simpanFileGambar(
  namaFile: string,
  buffer: Buffer
): Promise<void> {
  await pastikanFolderUpload();
  await writeFile(path.join(UPLOAD_DIR, namaFile), buffer);
}

// Hapus file gambar lama (best effort: diam saja bila file tidak ada/tidak valid).
export async function hapusFileGambar(
  gambarUrl: string | null | undefined
): Promise<void> {
  if (!gambarUrl || !gambarUrl.startsWith(PREFIX_URL)) return;

  const namaFile = gambarUrl.slice(PREFIX_URL.length);

  // Tolak nama yang mengandung pemisah path agar tidak keluar dari folder upload.
  if (
    !namaFile ||
    namaFile === "." ||
    namaFile === ".." ||
    namaFile.includes("/") ||
    namaFile.includes("\\")
  ) {
    return;
  }

  try {
    await unlink(path.join(UPLOAD_DIR, namaFile));
  } catch {
    // File mungkin sudah tidak ada; penghapusan tetap dianggap berhasil.
  }
}
