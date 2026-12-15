
import type { Request, Response, NextFunction } from "express";
import multer from "multer";
import { Prisma } from "../../generated/prisma/client.js";
import { AppError } from "../lib/AppError.js";

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      message: error.message,
      errors: error.errors,
    });
  }

  // Error dari multer (mis. file terlalu besar) memakai format error yang sama.
  if (error instanceof multer.MulterError) {
    const pesan =
      error.code === "LIMIT_FILE_SIZE"
        ? "Ukuran gambar maksimal 2 MB."
        : "File gambar tidak valid.";

    return res.status(400).json({
      message: pesan,
      errors: { gambar: pesan },
    });
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2025") {
      return res.status(404).json({
        message: "Data tidak ditemukan.",
      });
    }

    if (error.code === "P2002") {
      return res.status(409).json({
        message: "Data sudah digunakan.",
      });
    }

    if (error.code === "P2003") {
      return res.status(409).json({
        message: "Data masih digunakan oleh data lain.",
      });
    }
  }

  console.error(error);

  return res.status(500).json({
    message: "Terjadi kesalahan internal server.",
  });
}
