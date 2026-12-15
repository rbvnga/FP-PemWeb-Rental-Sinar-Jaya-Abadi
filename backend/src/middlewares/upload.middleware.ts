import multer from "multer";
import { AppError } from "../lib/AppError.js";

const MIME_DIIZINKAN = new Set(["image/jpeg", "image/png", "image/webp"]);

export const BATAS_UKURAN_GAMBAR = 2 * 1024 * 1024;

// Simpan di memori dulu supaya magic bytes bisa diperiksa sebelum ditulis ke disk.
export const uploadGambar = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: BATAS_UKURAN_GAMBAR,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!MIME_DIIZINKAN.has(file.mimetype)) {
      cb(
        new AppError("Format gambar harus JPEG, PNG, atau WEBP.", 400, {
          gambar: "Format gambar harus JPEG, PNG, atau WEBP.",
        })
      );
      return;
    }

    cb(null, true);
  },
});
