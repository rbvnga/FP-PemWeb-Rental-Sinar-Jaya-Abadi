
import type { Request, Response, NextFunction } from "express";
import { prisma } from "../config/prisma.js";
import {
  pelangganSchema,
  updatePelangganSchema,
} from "../validators/pelanggan.validator.js";

function isPrismaError(error: unknown, code: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === code
  );
}

function getId(value: string | string[] | undefined): number | null {
  if (typeof value !== "string") {
    return null;
  }

  const id = Number(value);

  return Number.isInteger(id) && id > 0 ? id : null;
}

// GET semua pelanggan
export async function getAllPelanggan(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const pelanggan = await prisma.pelanggan.findMany({
      orderBy: { nama: "asc" },
      include: {
        _count: {
          select: { penyewaan: true },
        },
      },
    });

    return res.status(200).json({
      success: true,
      data: pelanggan,
    });
  } catch (error) {
    next(error);
  }
}

// GET pelanggan berdasarkan ID
export async function getPelangganById(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "ID pelanggan tidak valid.",
      });
    }

    const pelanggan = await prisma.pelanggan.findUnique({
      where: { id },
      include: {
        _count: {
          select: { penyewaan: true },
        },
      },
    });

    if (!pelanggan) {
      return res.status(404).json({
        success: false,
        message: "Pelanggan tidak ditemukan.",
      });
    }

    return res.status(200).json({
      success: true,
      data: pelanggan,
    });
  } catch (error) {
    next(error);
  }
}

// POST tambah pelanggan
export async function createPelanggan(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const validation = pelangganSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Data pelanggan tidak valid.",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const pelanggan = await prisma.pelanggan.create({
      data: validation.data,
    });

    return res.status(201).json({
      success: true,
      message: "Pelanggan berhasil ditambahkan.",
      data: pelanggan,
    });
  } catch (error) {
    if (isPrismaError(error, "P2002")) {
      return res.status(409).json({
        success: false,
        message: "Nomor KTP sudah terdaftar.",
      });
    }

    next(error);
  }
}

// PUT ubah pelanggan
export async function updatePelanggan(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "ID pelanggan tidak valid.",
      });
    }

    const validation = updatePelangganSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Data pelanggan tidak valid.",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    if (Object.keys(validation.data).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Minimal satu data harus diubah.",
      });
    }

    const existing = await prisma.pelanggan.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Pelanggan tidak ditemukan.",
      });
    }

    const pelanggan = await prisma.pelanggan.update({
      where: { id },
      data: validation.data,
    });

    return res.status(200).json({
      success: true,
      message: "Pelanggan berhasil diperbarui.",
      data: pelanggan,
    });
  } catch (error) {
    if (isPrismaError(error, "P2002")) {
      return res.status(409).json({
        success: false,
        message: "Nomor KTP sudah digunakan pelanggan lain.",
      });
    }

    next(error);
  }
}

// DELETE hapus pelanggan
export async function deletePelanggan(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = getId(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "ID pelanggan tidak valid.",
      });
    }

    await prisma.pelanggan.delete({
      where: { id },
    });

    return res.status(200).json({
      success: true,
      message: "Pelanggan berhasil dihapus.",
    });
  } catch (error) {
    if (isPrismaError(error, "P2025")) {
      return res.status(404).json({
        success: false,
        message: "Pelanggan tidak ditemukan.",
      });
    }

    if (isPrismaError(error, "P2003")) {
      return res.status(409).json({
        success: false,
        message: "Pelanggan tidak dapat dihapus karena memiliki riwayat penyewaan.",
      });
    }

    next(error);
  }
}
