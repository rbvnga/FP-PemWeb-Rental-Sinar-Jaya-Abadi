
import type { Request, Response, NextFunction } from "express";
import { Prisma } from "../../generated/prisma/client.js";
import { prisma } from "../config/prisma.js";
import {
  kendaraanSchema,
  updateKendaraanSchema,
} from "../validators/kendaraan.validator.js";

// GET: Menampilkan semua kendaraan
export async function getAllKendaraan(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const kendaraan = await prisma.kendaraan.findMany({
      orderBy: { nama: "asc" },
      include: {
        kategori: true,
      },
    });

    return res.status(200).json({
      success: true,
      data: kendaraan,
    });
  } catch (error) {
    next(error);
  }
}

// GET: Menampilkan detail kendaraan
export async function getKendaraanById(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "ID kendaraan tidak valid.",
      });
    }

    const kendaraan = await prisma.kendaraan.findUnique({
      where: { id },
      include: {
        kategori: true,
      },
    });

    if (!kendaraan) {
      return res.status(404).json({
        success: false,
        message: "Kendaraan tidak ditemukan.",
      });
    }

    return res.status(200).json({
      success: true,
      data: kendaraan,
    });
  } catch (error) {
    next(error);
  }
}

// POST: Menambahkan kendaraan
export async function createKendaraan(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const validation = kendaraanSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Data kendaraan tidak valid.",
        errors: validation.error.issues,
      });
    }

    const kendaraan = await prisma.kendaraan.create({
      data: {
        ...validation.data,
        stokTersedia: validation.data.stokTotal,
      },
      include: {
        kategori: true,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Kendaraan berhasil ditambahkan.",
      data: kendaraan,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2003"
    ) {
      return res.status(400).json({
        success: false,
        message: "Kategori kendaraan tidak ditemukan.",
      });
    }

    next(error);
  }
}

// PUT: Mengubah kendaraan
export async function updateKendaraan(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "ID kendaraan tidak valid.",
      });
    }

    const validation = updateKendaraanSchema.safeParse(req.body);

    if (
      !validation.success ||
      Object.keys(validation.data ?? {}).length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Data perubahan kendaraan tidak valid atau kosong.",
        errors: validation.success ? undefined : validation.error.issues,
      });
    }

    const existing = await prisma.kendaraan.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Kendaraan tidak ditemukan.",
      });
    }

    const data = validation.data;

    let stokTersedia = existing.stokTersedia;

    if (data.stokTotal !== undefined) {
      const stokDisewa = existing.stokTotal - existing.stokTersedia;

      if (data.stokTotal < stokDisewa) {
        return res.status(400).json({
          success: false,
          message: "Stok total tidak boleh lebih kecil dari jumlah kendaraan yang sedang disewa.",
        });
      }

      stokTersedia = data.stokTotal - stokDisewa;
    }

    const kendaraan = await prisma.kendaraan.update({
      where: { id },
      data: {
        ...data,
        stokTersedia,
      },
      include: {
        kategori: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Kendaraan berhasil diperbarui.",
      data: kendaraan,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2003"
    ) {
      return res.status(400).json({
        success: false,
        message: "Kategori kendaraan tidak ditemukan.",
      });
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return res.status(404).json({
        success: false,
        message: "Kendaraan tidak ditemukan.",
      });
    }

    next(error);
  }
}

// DELETE: Menghapus kendaraan
export async function deleteKendaraan(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "ID kendaraan tidak valid.",
      });
    }

    await prisma.kendaraan.delete({
      where: { id },
    });

    return res.status(200).json({
      success: true,
      message: "Kendaraan berhasil dihapus.",
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return res.status(404).json({
        success: false,
        message: "Kendaraan tidak ditemukan.",
      });
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2003"
    ) {
      return res.status(409).json({
        success: false,
        message: "Kendaraan tidak dapat dihapus karena masih memiliki riwayat penyewaan.",
      });
    }

    next(error);
  }
}
