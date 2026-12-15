
import type { Request, Response, NextFunction } from "express";
import { Prisma } from "../../generated/prisma/client.js";
import { prisma } from "../config/prisma.js";
import { AppError } from "../lib/AppError.js";
import {
  deteksiEkstensiGambar,
  hapusFileGambar,
  namaFileGambar,
  prosesGambarKendaraan,
  simpanFileGambar,
  urlGambar,
} from "../lib/gambar.js";
import {
  kendaraanSchema,
  updateKendaraanSchema,
} from "../validators/kendaraan.validator.js";

// GET: Menampilkan semua kendaraan

export async function getAllKendaraan(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const q = typeof req.query.q === "string"
      ? req.query.q.trim()
      : "";

    const kategoriIdRaw = req.query.kategoriId;
    const jenisRaw = req.query.jenis;
    const pageRaw = req.query.page;
    const limitRaw = req.query.limit;
    const sortRaw = req.query.sort;
    const orderRaw = req.query.order;

    // Validasi kategoriId
    let kategoriId: number | undefined;

    if (kategoriIdRaw !== undefined) {
      kategoriId = Number(kategoriIdRaw);

      if (!Number.isInteger(kategoriId) || kategoriId <= 0) {
        return res.status(400).json({
          success: false,
          message: "kategoriId harus berupa bilangan bulat positif.",
        });
      }
    }

    // Validasi jenis kendaraan
    let jenis: "MOTOR" | "MOBIL" | undefined;

    if (jenisRaw !== undefined) {
      if (jenisRaw !== "MOTOR" && jenisRaw !== "MOBIL") {
        return res.status(400).json({
          success: false,
          message: "Jenis kendaraan harus MOTOR atau MOBIL.",
        });
      }

      jenis = jenisRaw;
    }

    // Pagination
    const page = pageRaw === undefined ? 1 : Number(pageRaw);
    const limit = limitRaw === undefined ? 10 : Number(limitRaw);

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "page harus positif dan limit harus antara 1 sampai 100.",
      });
    }

    // Sorting
    const allowedSort = [
      "nama",
      "merek",
      "hargaPerHari",
      "stokTotal",
      "stokTersedia",
    ];

    const sort = sortRaw === undefined ? "nama" : String(sortRaw);
    const order = orderRaw === undefined ? "asc" : String(orderRaw);

    if (!allowedSort.includes(sort)) {
      return res.status(400).json({
        success: false,
        message: "Kolom sort tidak valid.",
      });
    }

    if (order !== "asc" && order !== "desc") {
      return res.status(400).json({
        success: false,
        message: "order harus asc atau desc.",
      });
    }

    // Filter kendaraan
    const where: Prisma.KendaraanWhereInput = {
      ...(q
        ? {
            OR: [
              { nama: { contains: q, mode: "insensitive" } },
              { merek: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
      ...(kategoriId !== undefined ? { kategoriId } : {}),
      ...(jenis
        ? {
            kategori: {
              is: { jenis },
            },
          }
        : {}),
    };

    // Urutan data
    const orderBy: Prisma.KendaraanOrderByWithRelationInput = {
      [sort]: order,
    };

    const skip = (page - 1) * limit;

    const [kendaraan, total] = await Promise.all([
      prisma.kendaraan.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          kategori: true,
        },
      }),
      prisma.kendaraan.count({ where }),
    ]);

    return res.status(200).json({
      success: true,
      data: kendaraan,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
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

    const isAdmin = req.user?.role === "ADMIN";

    const kendaraan = await prisma.kendaraan.findUnique({
      where: { id },
      include: {
        kategori: true,
        // Riwayat penyewaan hanya untuk admin (memuat nama pelanggan lain).
        ...(isAdmin
          ? {
              detail: {
                orderBy: { penyewaan: { createdAt: "desc" as const } },
                take: 50,
                include: {
                  penyewaan: {
                    select: {
                      id: true,
                      kode: true,
                      status: true,
                      tanggalMulai: true,
                      tanggalSelesai: true,
                      pelanggan: { select: { nama: true } },
                    },
                  },
                },
              },
            }
          : {}),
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
    console.log("PUT kendaraan", req.body, validation.success ? validation.data : validation.error.issues);
    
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

    // Simpan URL gambar lama agar file-nya bisa dibersihkan setelah data terhapus.
    const existing = await prisma.kendaraan.findUnique({
      where: { id },
      select: { gambarUrl: true },
    });

    await prisma.kendaraan.delete({
      where: { id },
    });

    // Best effort: kegagalan menghapus file tidak menggagalkan penghapusan data.
    await hapusFileGambar(existing?.gambarUrl);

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

// POST: Unggah / ganti gambar kendaraan (multipart, field "gambar")
export async function uploadGambarKendaraan(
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

    const file = req.file;

    if (!file) {
      throw new AppError("File gambar wajib diunggah.", 400, {
        gambar: "File gambar wajib diunggah.",
      });
    }

    // Periksa isi file sebenarnya, bukan hanya MIME/ekstensi dari klien.
    if (!deteksiEkstensiGambar(file.buffer)) {
      throw new AppError(
        "File bukan gambar JPEG, PNG, atau WEBP yang valid.",
        400,
        { gambar: "File bukan gambar JPEG, PNG, atau WEBP yang valid." }
      );
    }

    const existing = await prisma.kendaraan.findUnique({
      where: { id },
      select: { id: true, gambarUrl: true },
    });

    if (!existing) {
      throw new AppError("Kendaraan tidak ditemukan.", 404);
    }

    // Seragamkan ke WebP 800x600; file asli tidak pernah disimpan.
    const hasilGambar = await prosesGambarKendaraan(file.buffer);
    const namaFile = namaFileGambar(id, "webp");
    const gambarUrlBaru = urlGambar(namaFile);

    try {
      await simpanFileGambar(namaFile, hasilGambar);

      const kendaraan = await prisma.kendaraan.update({
        where: { id },
        data: { gambarUrl: gambarUrlBaru },
        include: { kategori: true },
      });

      // Ganti gambar: file lama dihapus setelah data baru tersimpan.
      await hapusFileGambar(existing.gambarUrl);

      return res.status(200).json({
        success: true,
        message: "Gambar kendaraan berhasil disimpan.",
        data: kendaraan,
      });
    } catch (error) {
      // Bila penyimpanan database gagal, hapus file yang sudah ditulis.
      await hapusFileGambar(gambarUrlBaru);
      throw error;
    }
  } catch (error) {
    next(error);
  }
}

// DELETE: Hapus gambar kendaraan
export async function deleteGambarKendaraan(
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

    const existing = await prisma.kendaraan.findUnique({
      where: { id },
      select: { id: true, gambarUrl: true },
    });

    if (!existing) {
      throw new AppError("Kendaraan tidak ditemukan.", 404);
    }

    const kendaraan = await prisma.kendaraan.update({
      where: { id },
      data: { gambarUrl: null },
      include: { kategori: true },
    });

    // Best effort: file lama boleh saja sudah tidak ada.
    await hapusFileGambar(existing.gambarUrl);

    return res.status(200).json({
      success: true,
      message: "Gambar kendaraan berhasil dihapus.",
      data: kendaraan,
    });
  } catch (error) {
    next(error);
  }
}
