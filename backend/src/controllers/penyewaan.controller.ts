
import type { Request, Response, NextFunction } from "express";
import { StatusSewa } from "../../generated/prisma/client.js";

import {
  penyewaanSchema,
  tolakSchema,
  kembalikanSchema,
} from "../validators/penyewaan.validator.js";

import {
  buatPenyewaan,
  daftarPenyewaan,
  detailPenyewaan,
  ubahPenyewaan,
  hapusPenyewaan,
  setujuiPenyewaan as setujuiService,
  tolakPenyewaan as tolakService,
  serahTerimaPenyewaan as serahTerimaService,
  kembalikanPenyewaan as kembalikanService,
  batalPenyewaan as batalService,
} from "../services/penyewaan.service.js";

import { getPagination } from "../lib/pagination.js";
import { AppError } from "../lib/AppError.js";

function getUser(req: Request) {
  if (!req.user) {
    throw new AppError("Silakan login terlebih dahulu.", 401);
  }

  return req.user;
}

function getId(req: Request): number {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("ID penyewaan tidak valid.", 400);
  }

  return id;
}

function handleError(
  error: unknown,
  next: NextFunction
) {
  next(error);
}

export async function getAllPenyewaan(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const user = getUser(req);
    const { page, limit } = getPagination(
      req.query.page,
      req.query.limit
    );

    const statusValue = req.query.status?.toString();

    if (
      statusValue &&
      !Object.values(StatusSewa).includes(statusValue as StatusSewa)
    ) {
      throw new AppError("Filter status tidak valid.", 400);
    }

    const hasil = await daftarPenyewaan(user, {
      q: req.query.q?.toString(),
      status: statusValue as StatusSewa | undefined,
      dari: req.query.dari?.toString(),
      sampai: req.query.sampai?.toString(),
      sort: req.query.sort?.toString(),
      order: req.query.order?.toString(),
      page,
      limit,
    });

    return res.status(200).json({
      data: hasil.data,
      meta: hasil.meta,
    });
  } catch (error) {
    handleError(error, next);
  }
}

export async function getPenyewaanById(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await detailPenyewaan(
      getId(req),
      getUser(req)
    );

    return res.status(200).json({ data });
  } catch (error) {
    handleError(error, next);
  }
}

export async function createPenyewaan(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const validation = penyewaanSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(
        "Data penyewaan tidak valid.",
        400,
        Object.fromEntries(
          validation.error.issues.map((issue) => [
            issue.path.join("."),
            issue.message,
          ])
        )
      );
    }

    const data = await buatPenyewaan(
      validation.data,
      getUser(req)
    );

    return res.status(201).json({
      message: "Pengajuan penyewaan berhasil dibuat.",
      data,
    });
  } catch (error) {
    handleError(error, next);
  }
}

export async function updatePenyewaan(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const validation = penyewaanSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(
        "Data penyewaan tidak valid.",
        400,
        Object.fromEntries(
          validation.error.issues.map((issue) => [
            issue.path.join("."),
            issue.message,
          ])
        )
      );
    }

    const data = await ubahPenyewaan(
      getId(req),
      validation.data,
      getUser(req)
    );

    return res.status(200).json({
      message: "Penyewaan berhasil diperbarui.",
      data,
    });
  } catch (error) {
    handleError(error, next);
  }
}

export async function deletePenyewaan(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    await hapusPenyewaan(getId(req));

    return res.status(200).json({
      message: "Penyewaan berhasil dihapus.",
    });
  } catch (error) {
    handleError(error, next);
  }
}

export async function setujuiPenyewaan(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await setujuiService(
      getId(req),
      getUser(req)
    );

    return res.status(200).json({
      message: "Penyewaan berhasil disetujui.",
      data,
    });
  } catch (error) {
    handleError(error, next);
  }
}

export async function tolakPenyewaan(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const validation = tolakSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(
        "Alasan penolakan wajib diisi.",
        400
      );
    }

    const data = await tolakService(
      getId(req),
      validation.data.alasanTolak,
      getUser(req)
    );

    return res.status(200).json({
      message: "Pengajuan berhasil ditolak.",
      data,
    });
  } catch (error) {
    handleError(error, next);
  }
}

export async function serahTerimaPenyewaan(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await serahTerimaService(
      getId(req),
      getUser(req)
    );

    return res.status(200).json({
      message: "Kendaraan berhasil diserahterimakan.",
      data,
    });
  } catch (error) {
    handleError(error, next);
  }
}

export async function kembalikanPenyewaan(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const validation = kembalikanSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(
        "Tanggal kembali tidak valid.",
        400
      );
    }

    const data = await kembalikanService(
      getId(req),
      validation.data.tanggalKembali,
      getUser(req)
    );

    return res.status(200).json({
      message: "Kendaraan berhasil dikembalikan.",
      data,
    });
  } catch (error) {
    handleError(error, next);
  }
}

export async function batalPenyewaan(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await batalService(
      getId(req),
      getUser(req)
    );

    return res.status(200).json({
      message: "Penyewaan berhasil dibatalkan.",
      data,
    });
  } catch (error) {
    handleError(error, next);
  }
}