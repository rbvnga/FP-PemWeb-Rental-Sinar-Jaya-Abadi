
import type { Request, Response, NextFunction } from "express";
import { Prisma } from "../../generated/prisma/client.js";
import { prisma } from "../config/prisma.js";
import {
  kategoriSchema,
  updateKategoriSchema,
} from "../validators/kategori.validator.js";

// GET: Menampilkan semua kategori
export async function getAllKategori(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const kategori = await prisma.kategori.findMany({
      orderBy: { nama: "asc" },
      include: {
        _count: {
          select: { kendaraan: true },
        },
      },
    });

    return res.status(200).json({
      success: true,
      data: kategori,
    });
  } catch (error) {
    next(error);
  }
}

// GET: Menampilkan detail kategori
export async function getKategoriById(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "ID kategori tidak valid.",
      });
    }

    const kategori = await prisma.kategori.findUnique({
      where: { id },
      include: { kendaraan: true },
    });

    if (!kategori) {
      return res.status(404).json({
        success: false,
        message: "Kategori tidak ditemukan.",
      });
    }

    return res.status(200).json({
      success: true,
      data: kategori,
    });
  } catch (error) {
    next(error);
  }
}

// POST: Menambahkan kategori
export async function createKategori(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const validation = kategoriSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Data kategori tidak valid.",
        errors: validation.error.issues,
      });
    }

    const kategori = await prisma.kategori.create({
      data: validation.data,
    });

    return res.status(201).json({
      success: true,
      message: "Kategori berhasil ditambahkan.",
      data: kategori,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        success: false,
        message: "Nama kategori sudah digunakan.",
      });
    }

    next(error);
  }
}

// PUT: Mengubah kategori
export async function updateKategori(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "ID kategori tidak valid.",
      });
    }

    const validation = updateKategoriSchema.safeParse(req.body);

    if (
      !validation.success ||
      Object.keys(validation.data ?? {}).length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Data perubahan kategori tidak valid atau kosong.",
        errors: validation.success ? undefined : validation.error.issues,
      });
    }

    const kategori = await prisma.kategori.update({
      where: { id },
      data: validation.data,
    });

    return res.status(200).json({
      success: true,
      message: "Kategori berhasil diperbarui.",
      data: kategori,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return res.status(404).json({
        success: false,
        message: "Kategori tidak ditemukan.",
      });
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        success: false,
        message: "Nama kategori sudah digunakan.",
      });
    }

    next(error);
  }
}

// DELETE: Menghapus kategori
export async function deleteKategori(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "ID kategori tidak valid.",
      });
    }

    await prisma.kategori.delete({
      where: { id },
    });

    return res.status(200).json({
      success: true,
      message: "Kategori berhasil dihapus.",
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return res.status(404).json({
        success: false,
        message: "Kategori tidak ditemukan.",
      });
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2003"
    ) {
      return res.status(409).json({
        success: false,
        message: "Kategori tidak dapat dihapus karena masih digunakan kendaraan.",
      });
    }

    next(error);
  }
}
