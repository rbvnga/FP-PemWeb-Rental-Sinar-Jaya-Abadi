import { prisma } from "../config/prisma.js";
import type { Prisma } from "../../generated/prisma/client.js";

export type JenisPublik = "MOTOR" | "MOBIL";

interface ParamKendaraanPublik {
  jenis?: JenisPublik;
  skip: number;
  take: number;
}

// Hanya field aman: tanpa data pelanggan, user, atau penyewaan.
export async function daftarKendaraanPublik({
  jenis,
  skip,
  take,
}: ParamKendaraanPublik) {
  const where: Prisma.KendaraanWhereInput = {
    aktif: true,
    ...(jenis ? { kategori: { is: { jenis } } } : {}),
  };

  const [data, total] = await Promise.all([
    prisma.kendaraan.findMany({
      where,
      orderBy: { nama: "asc" },
      skip,
      take,
      select: {
        id: true,
        nama: true,
        merek: true,
        hargaPerHari: true,
        stokTersedia: true,
        gambarUrl: true,
        transmisi: true,
        kapasitasMesinCc: true,
        jumlahKursi: true,
        bahanBakar: true,
        tahunProduksi: true,
        kategori: { select: { nama: true, jenis: true } },
      },
    }),
    prisma.kendaraan.count({ where }),
  ]);

  return { data, total };
}