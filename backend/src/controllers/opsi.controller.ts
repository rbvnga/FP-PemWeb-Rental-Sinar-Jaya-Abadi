
import type { Request, Response, NextFunction } from "express";
import { prisma } from "../config/prisma.js";

// GET opsi kategori
export async function getOpsiKategori(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const kategori = await prisma.kategori.findMany({
      select: {
        id: true,
        nama: true,
        jenis: true,
      },
      orderBy: { nama: "asc" },
    });

    return res.status(200).json({
      success: true,
      data: kategori,
    });
  } catch (error) {
    next(error);
  }
}

// GET opsi kendaraan
export async function getOpsiKendaraan(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const kendaraan = await prisma.kendaraan.findMany({
      where: {
        aktif: true,
        stokTersedia: { gt: 0 },
      },
      select: {
        id: true,
        nama: true,
        merek: true,
        hargaPerHari: true,
        stokTersedia: true,
        kategori: {
          select: {
            id: true,
            nama: true,
            jenis: true,
          },
        },
      },
      orderBy: { nama: "asc" },
    });

    return res.status(200).json({
      success: true,
      data: kendaraan,
    });
  } catch (error) {
    next(error);
  }
}

// GET opsi pelanggan
export async function getOpsiPelanggan(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const pelanggan = await prisma.pelanggan.findMany({
      select: {
        id: true,
        nama: true,
        noHp: true,
      },
      orderBy: { nama: "asc" },
    });

    return res.status(200).json({
      success: true,
      data: pelanggan,
    });
  } catch (error) {
    next(error);
  }
}
