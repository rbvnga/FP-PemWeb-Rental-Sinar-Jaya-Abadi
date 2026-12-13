
import {
  Prisma,
  StatusSewa,
} from "../../generated/prisma/client.js";

import { prisma } from "../config/prisma.js";
import { AppError } from "../lib/AppError.js";
import { cekTransisi } from "../lib/transisi.js";

import {
  hitungDurasi,
  hitungTotalBiaya,
  hitungDenda,
  validasiTanggalMulai,
} from "../lib/aturan.js";

interface UserLogin {
  id: number;
  role: "ADMIN" | "PELANGGAN";
}

interface ItemInput {
  kendaraanId: number;
  jumlah: number;
}

interface PenyewaanInput {
  pelangganId?: number;
  tanggalMulai: string;
  tanggalSelesai: string;
  items: ItemInput[];
}

const includeDetail = {
  pelanggan: true,
  detail: {
    include: {
      kendaraan: {
        include: { kategori: true },
      },
    },
  },
  logStatus: {
    include: {
      user: {
        select: {
          id: true,
          email: true,
          role: true,
        },
      },
    },
    orderBy: { createdAt: "asc" as const },
  },
};

function cekId(id: number): void {
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("ID penyewaan tidak valid.", 400);
  }
}

function cekPemilik(
  penyewaan: { pelanggan: { userId: number | null } },
  user: UserLogin
): void {
  if (
    user.role !== "ADMIN" &&
    penyewaan.pelanggan.userId !== user.id
  ) {
    throw new AppError(
      "Anda tidak memiliki akses ke penyewaan ini.",
      403
    );
  }
}

async function cariPelangganId(
  user: UserLogin,
  pelangganId?: number
): Promise<number> {
  if (user.role === "ADMIN") {
    if (!pelangganId) {
      throw new AppError("Pelanggan wajib dipilih.", 400);
    }

    const pelanggan = await prisma.pelanggan.findUnique({
      where: { id: pelangganId },
    });

    if (!pelanggan) {
      throw new AppError("Pelanggan tidak ditemukan.", 404);
    }

    return pelanggan.id;
  }

  const pelanggan = await prisma.pelanggan.findUnique({
    where: { userId: user.id },
  });

  if (!pelanggan) {
    throw new AppError(
      "Profil pelanggan tidak ditemukan.",
      404
    );
  }

  return pelanggan.id;
}

async function buatKode(
  tx: Prisma.TransactionClient
): Promise<string> {
  const sekarang = new Date();
  const tanggal = [
    sekarang.getFullYear(),
    String(sekarang.getMonth() + 1).padStart(2, "0"),
    String(sekarang.getDate()).padStart(2, "0"),
  ].join("");

  const prefix = `RNT-${tanggal}-`;

  // Ambil nomor urut terbesar dari kode hari ini, bukan sekadar jumlah data.
  // Ini mencegah kode duplikat ketika ada penyewaan yang dihapus.
  const kodeHariIni = await tx.penyewaan.findMany({
    where: {
      kode: { startsWith: prefix },
    },
    select: { kode: true },
  });

  const nomorTerakhir = kodeHariIni.reduce((maks, item) => {
    const nomor = Number(item.kode.slice(prefix.length));
    return Number.isInteger(nomor) && nomor > maks ? nomor : maks;
  }, 0);

  return `${prefix}${String(nomorTerakhir + 1).padStart(3, "0")}`;
}

async function siapkanItems(
  tx: Prisma.TransactionClient,
  items: ItemInput[],
  durasi: number
) {
  const ids = items.map((item) => item.kendaraanId);

  if (new Set(ids).size !== ids.length) {
    throw new AppError(
      "Kendaraan yang sama tidak boleh dimasukkan dua kali.",
      400
    );
  }

  const kendaraan = await tx.kendaraan.findMany({
    where: {
      id: { in: ids },
    },
  });

  if (kendaraan.length !== ids.length) {
    throw new AppError("Kendaraan tidak ditemukan.", 404);
  }

  const hasil = items.map((item) => {
    const data = kendaraan.find(
      (k) => k.id === item.kendaraanId
    );

    if (!data) {
      throw new AppError("Kendaraan tidak ditemukan.", 404);
    }

    if (!data.aktif) {
      throw new AppError(
        `Kendaraan ${data.nama} sedang tidak aktif.`,
        422
      );
    }

    return {
      kendaraanId: data.id,
      jumlah: item.jumlah,
      hargaPerHari: data.hargaPerHari,
    };
  });

  const totalBiaya = hitungTotalBiaya(hasil, durasi);

  return { items: hasil, totalBiaya };
}

export async function buatPenyewaan(
  input: PenyewaanInput,
  user: UserLogin
) {
  validasiTanggalMulai(input.tanggalMulai);

  const durasi = hitungDurasi(
    input.tanggalMulai,
    input.tanggalSelesai
  );

  const pelangganId = await cariPelangganId(
    user,
    input.pelangganId
  );

  const aktif = await prisma.penyewaan.count({
    where: {
      pelangganId,
      status: {
        in: [
          StatusSewa.DIAJUKAN,
          StatusSewa.DISETUJUI,
          StatusSewa.BERJALAN,
        ],
      },
    },
  });

  if (aktif >= 3) {
    throw new AppError(
      "Pelanggan maksimal memiliki 3 penyewaan aktif.",
      422
    );
  }

  return prisma.$transaction(async (tx) => {
    const { items, totalBiaya } = await siapkanItems(
      tx,
      input.items,
      durasi
    );

    const kode = await buatKode(tx);

    const penyewaan = await tx.penyewaan.create({
      data: {
        kode,
        pelangganId,
        tanggalMulai: new Date(`${input.tanggalMulai}T00:00:00.000Z`),
        tanggalSelesai: new Date(`${input.tanggalSelesai}T00:00:00.000Z`),
        totalBiaya,
        detail: {
          create: items,
        },
      },
    });

    await tx.logStatus.create({
      data: {
        penyewaanId: penyewaan.id,
        userId: user.id,
        dariStatus: null,
        keStatus: StatusSewa.DIAJUKAN,
        keterangan: "Pengajuan penyewaan dibuat.",
      },
    });

    return tx.penyewaan.findUnique({
      where: { id: penyewaan.id },
      include: includeDetail,
    });
  });
}

export async function daftarPenyewaan(
  user: UserLogin,
  params: {
    q?: string;
    status?: StatusSewa;
    dari?: string;
    sampai?: string;
    sort?: string;
    order?: string;
    page: number;
    limit: number;
  }
) {
  const where: Prisma.PenyewaanWhereInput = {};

  if (user.role === "PELANGGAN") {
    const pelanggan = await prisma.pelanggan.findUnique({
      where: { userId: user.id },
      select: { id: true },
    });

    if (!pelanggan) {
      throw new AppError("Profil pelanggan tidak ditemukan.", 404);
    }

    where.pelangganId = pelanggan.id;
  }

  if (params.q) {
    where.OR = [
      { kode: { contains: params.q, mode: "insensitive" } },
      {
        pelanggan: {
          nama: { contains: params.q, mode: "insensitive" },
        },
      },
    ];
  }

  if (params.status) {
    where.status = params.status;
  }

  if (params.dari || params.sampai) {
    where.tanggalMulai = {
      ...(params.dari
        ? { gte: new Date(`${params.dari}T00:00:00.000Z`) }
        : {}),
      ...(params.sampai
        ? { lte: new Date(`${params.sampai}T00:00:00.000Z`) }
        : {}),
    };
  }

  const allowedSort = [
    "createdAt",
    "tanggalMulai",
    "tanggalSelesai",
    "totalBiaya",
    "status",
    "kode",
  ];

  const sort = allowedSort.includes(params.sort ?? "")
    ? params.sort!
    : "createdAt";

  const order: Prisma.SortOrder =
    params.order === "asc" ? "asc" : "desc";

  const [data, total] = await prisma.$transaction([
    prisma.penyewaan.findMany({
      where,
      include: includeDetail,
      orderBy: { [sort]: order },
      skip: (params.page - 1) * params.limit,
      take: params.limit,
    }),
    prisma.penyewaan.count({ where }),
  ]);

  return {
    data,
    meta: {
      page: params.page,
      limit: params.limit,
      total,
      totalPages: Math.ceil(total / params.limit),
    },
  };
}

export async function detailPenyewaan(
  id: number,
  user: UserLogin
) {
  cekId(id);

  const data = await prisma.penyewaan.findUnique({
    where: { id },
    include: includeDetail,
  });

  if (!data) {
    throw new AppError("Penyewaan tidak ditemukan.", 404);
  }

  cekPemilik(data, user);

  return data;
}

export async function ubahPenyewaan(
  id: number,
  input: PenyewaanInput,
  user: UserLogin
) {
  cekId(id);

  const lama = await prisma.penyewaan.findUnique({
    where: { id },
    include: { pelanggan: true },
  });

  if (!lama) {
    throw new AppError("Penyewaan tidak ditemukan.", 404);
  }

  cekPemilik(lama, user);

  if (lama.status !== StatusSewa.DIAJUKAN) {
    throw new AppError(
      "Penyewaan hanya bisa diubah saat berstatus DIAJUKAN.",
      409
    );
  }

  validasiTanggalMulai(input.tanggalMulai);

  const durasi = hitungDurasi(
    input.tanggalMulai,
    input.tanggalSelesai
  );

  const pelangganId =
    user.role === "ADMIN"
      ? await cariPelangganId(user, input.pelangganId)
      : lama.pelangganId;

  return prisma.$transaction(async (tx) => {
    const { items, totalBiaya } = await siapkanItems(
      tx,
      input.items,
      durasi
    );

    const guard = await tx.penyewaan.updateMany({
      where: {
        id,
        status: StatusSewa.DIAJUKAN,
      },
      data: {
        pelangganId,
        tanggalMulai: new Date(`${input.tanggalMulai}T00:00:00.000Z`),
        tanggalSelesai: new Date(`${input.tanggalSelesai}T00:00:00.000Z`),
        totalBiaya,
      },
    });

    if (guard.count === 0) {
      throw new AppError(
        "Penyewaan sudah berubah dan tidak dapat diedit.",
        409
      );
    }

    await tx.detailPenyewaan.deleteMany({
      where: { penyewaanId: id },
    });

    await tx.detailPenyewaan.createMany({
      data: items.map((item) => ({
        ...item,
        penyewaanId: id,
      })),
    });

    return tx.penyewaan.findUnique({
      where: { id },
      include: includeDetail,
    });
  });
}

export async function hapusPenyewaan(id: number) {
  cekId(id);

  return prisma.$transaction(async (tx) => {
    const data = await tx.penyewaan.findUnique({
      where: { id },
    });

    if (!data) {
      throw new AppError("Penyewaan tidak ditemukan.", 404);
    }

    if (
      data.status !== StatusSewa.DITOLAK &&
      data.status !== StatusSewa.DIBATALKAN
    ) {
      throw new AppError(
        "Hanya penyewaan DITOLAK atau DIBATALKAN yang dapat dihapus.",
        409
      );
    }

    await tx.penyewaan.delete({ where: { id } });
  });
}

async function ubahStatus(
  tx: Prisma.TransactionClient,
  id: number,
  dari: StatusSewa,
  ke: StatusSewa,
  userId: number,
  keterangan?: string,
  tambahan: Prisma.PenyewaanUpdateManyMutationInput = {}
) {
  cekTransisi(dari, ke);

  const result = await tx.penyewaan.updateMany({
    where: { id, status: dari },
    data: {
      status: ke,
      ...tambahan,
    },
  });

  if (result.count === 0) {
    throw new AppError(
      "Status penyewaan sudah berubah. Silakan muat ulang.",
      409
    );
  }

  await tx.logStatus.create({
    data: {
      penyewaanId: id,
      userId,
      dariStatus: dari,
      keStatus: ke,
      keterangan,
    },
  });
}

export async function setujuiPenyewaan(
  id: number,
  user: UserLogin
) {
  cekId(id);

  return prisma.$transaction(async (tx) => {
    const data = await tx.penyewaan.findUnique({
      where: { id },
      include: { detail: { include: { kendaraan: true } } },
    });

    if (!data) {
      throw new AppError("Penyewaan tidak ditemukan.", 404);
    }

    if (data.status !== StatusSewa.DIAJUKAN) {
      throw new AppError("Penyewaan bukan berstatus DIAJUKAN.", 409);
    }

    for (const item of data.detail) {
      const stok = await tx.kendaraan.updateMany({
        where: {
          id: item.kendaraanId,
          aktif: true,
          stokTersedia: { gte: item.jumlah },
        },
        data: {
          stokTersedia: { decrement: item.jumlah },
        },
      });

      if (stok.count === 0) {
        throw new AppError(
          `Stok ${item.kendaraan.nama} tidak mencukupi.`,
          422
        );
      }
    }

    await ubahStatus(
      tx,
      id,
      StatusSewa.DIAJUKAN,
      StatusSewa.DISETUJUI,
      user.id,
      "Pengajuan disetujui."
    );

    return tx.penyewaan.findUnique({
      where: { id },
      include: includeDetail,
    });
  });
}

export async function tolakPenyewaan(
  id: number,
  alasan: string,
  user: UserLogin
) {
  cekId(id);

  return prisma.$transaction(async (tx) => {
    await ubahStatus(
      tx,
      id,
      StatusSewa.DIAJUKAN,
      StatusSewa.DITOLAK,
      user.id,
      alasan,
      { alasanTolak: alasan }
    );

    return tx.penyewaan.findUnique({
      where: { id },
      include: includeDetail,
    });
  });
}

export async function serahTerimaPenyewaan(
  id: number,
  user: UserLogin
) {
  cekId(id);

  return prisma.$transaction(async (tx) => {
    await ubahStatus(
      tx,
      id,
      StatusSewa.DISETUJUI,
      StatusSewa.BERJALAN,
      user.id,
      "Kendaraan telah diserahkan kepada pelanggan."
    );

    return tx.penyewaan.findUnique({
      where: { id },
      include: includeDetail,
    });
  });
}

export async function kembalikanPenyewaan(
  id: number,
  tanggalKembali: string,
  user: UserLogin
) {
  cekId(id);

  return prisma.$transaction(async (tx) => {
    const data = await tx.penyewaan.findUnique({
      where: { id },
      include: { detail: true },
    });

    if (!data) {
      throw new AppError("Penyewaan tidak ditemukan.", 404);
    }

    if (data.status !== StatusSewa.BERJALAN) {
      throw new AppError(
        "Kendaraan hanya dapat dikembalikan saat BERJALAN.",
        409
      );
    }

    const tanggalKembaliDate = new Date(`${tanggalKembali}T00:00:00.000Z`);

    if (tanggalKembaliDate < data.tanggalMulai) {
      throw new AppError(
        "Tanggal kembali tidak boleh sebelum tanggal mulai.",
        400
      );
    }

    const denda = hitungDenda(
      tanggalKembali,
      data.tanggalSelesai.toISOString().slice(0, 10),
      data.detail
    );

    for (const item of data.detail) {
      await tx.kendaraan.update({
        where: { id: item.kendaraanId },
        data: {
          stokTersedia: { increment: item.jumlah },
        },
      });
    }

    await ubahStatus(
      tx,
      id,
      StatusSewa.BERJALAN,
      StatusSewa.DIKEMBALIKAN,
      user.id,
      `Kendaraan dikembalikan. Denda: ${denda}.`,
      {
        tanggalKembali: new Date(`${tanggalKembali}T00:00:00.000Z`),
        denda,
      }
    );

    return tx.penyewaan.findUnique({
      where: { id },
      include: includeDetail,
    });
  });
}

export async function batalPenyewaan(
  id: number,
  user: UserLogin
) {
  cekId(id);

  return prisma.$transaction(async (tx) => {
    const data = await tx.penyewaan.findUnique({
      where: { id },
      include: {
        pelanggan: true,
        detail: true,
      },
    });

    if (!data) {
      throw new AppError("Penyewaan tidak ditemukan.", 404);
    }

    cekPemilik(data, user);

    if (user.role !== "ADMIN" && data.status !== StatusSewa.DIAJUKAN) {
      throw new AppError(
        "Pelanggan hanya dapat membatalkan saat status DIAJUKAN.",
        403
      );
    }

    if (
      data.status !== StatusSewa.DIAJUKAN &&
      data.status !== StatusSewa.DISETUJUI
    ) {
      throw new AppError(
        "Penyewaan dengan status ini tidak dapat dibatalkan.",
        409
      );
    }

    if (data.status === StatusSewa.DISETUJUI) {
      for (const item of data.detail) {
        await tx.kendaraan.update({
          where: { id: item.kendaraanId },
          data: {
            stokTersedia: { increment: item.jumlah },
          },
        });
      }
    }

    await ubahStatus(
      tx,
      id,
      data.status,
      StatusSewa.DIBATALKAN,
      user.id,
      "Penyewaan dibatalkan."
    );

    return tx.penyewaan.findUnique({
      where: { id },
      include: includeDetail,
    });
  });
}
