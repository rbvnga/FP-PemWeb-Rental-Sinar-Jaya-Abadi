import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { getPagination, getPaginationMeta } from "../lib/pagination.js";
import { daftarKendaraanPublik } from "../services/publik.service.js";

const querySchema = z.object({
  jenis: z.enum(["MOTOR", "MOBIL"]).optional(),
});

// GET /api/publik/kendaraan (tanpa login)
export async function getKendaraanPublik(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const parsed = querySchema.safeParse({ jenis: req.query.jenis });

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Parameter tidak valid.",
        errors: parsed.error.issues,
      });
    }

    // Katalog landing memerlukan semua kendaraan aktif: default 100 data.
    const { page, limit, skip } = getPagination(
      req.query.page,
      req.query.limit ?? 100
    );

    const { data, total } = await daftarKendaraanPublik({
      jenis: parsed.data.jenis,
      skip,
      take: limit,
    });

    return res.status(200).json({
      success: true,
      data,
      meta: getPaginationMeta(page, limit, total),
    });
  } catch (error) {
    next(error);
  }
}