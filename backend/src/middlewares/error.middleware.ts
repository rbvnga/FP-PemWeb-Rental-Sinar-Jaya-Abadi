
import type { Request, Response, NextFunction } from "express";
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
