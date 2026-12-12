import { prisma } from "../config/prisma.js";

// Urutan status untuk rekap (keenam status selalu muncul, walau jumlahnya 0)
const SEMUA_STATUS = [
  "DIAJUKAN",
  "DISETUJUI",
  "BERJALAN",
  "DIKEMBALIKAN",
  "DITOLAK",
  "DIBATALKAN",
] as const;

type Status = (typeof SEMUA_STATUS)[number];

// Pengajuan yang sudah disetujui dan tidak batal dianggap pendapatan
const STATUS_PENDAPATAN: Status[] = ["DISETUJUI", "BERJALAN", "DIKEMBALIKAN"];

export async function getRingkasanDashboard() {
  const [rekapStatus, keuangan, dendaTotal, stokPerKategori, daftarKategori, logTerakhir] =
    await Promise.all([
      // 1. Jumlah pengajuan per status (SELECT status, COUNT(*) ... GROUP BY status)
      prisma.penyewaan.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),

      // 2. Total pendapatan dari seluruh pengajuan yang disetujui
      prisma.penyewaan.aggregate({
        where: { status: { in: STATUS_PENDAPATAN } },
        _sum: { totalBiaya: true },
      }),

      // 3. Total denda dari seluruh data
      prisma.penyewaan.aggregate({
        _sum: { denda: true },
      }),

      // 4. Stok per kategori (SUM stok_total, SUM stok_tersedia ... GROUP BY kategori_id)
      prisma.kendaraan.groupBy({
        by: ["kategoriId"],
        _sum: { stokTotal: true, stokTersedia: true },
        _count: { _all: true },
      }),

      // Nama kategori untuk melengkapi hasil groupBy
      prisma.kategori.findMany({
        select: { id: true, nama: true, jenis: true },
        orderBy: { nama: "asc" },
      }),

      // 5. Lima log status terbaru
      prisma.logStatus.findMany({
        take: 5,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        select: {
          id: true,
          dariStatus: true,
          keStatus: true,
          keterangan: true,
          createdAt: true,
          penyewaan: { select: { id: true, kode: true } },
          user: {
            select: {
              email: true,
              role: true,
              pelanggan: { select: { nama: true } },
            },
          },
        },
      }),
    ]);

  const rekap = SEMUA_STATUS.map((status) => ({
    status,
    jumlah: rekapStatus.find((row) => row.status === status)?._count._all ?? 0,
  }));

  const jumlahStatus = (status: Status) =>
    rekap.find((row) => row.status === status)?.jumlah ?? 0;

  const stok = daftarKategori.map((kategori) => {
    const row = stokPerKategori.find((item) => item.kategoriId === kategori.id);
    const stokTotal = row?._sum.stokTotal ?? 0;
    const stokTersedia = row?._sum.stokTersedia ?? 0;

    return {
      kategoriId: kategori.id,
      nama: kategori.nama,
      jenis: kategori.jenis,
      jumlahKendaraan: row?._count._all ?? 0,
      stokTotal,
      stokTersedia,
      stokTerpakai: stokTotal - stokTersedia,
    };
  });

  return {
    kartu: {
      menunggu: jumlahStatus("DIAJUKAN"),
      berjalan: jumlahStatus("BERJALAN"),
      totalPendapatan: keuangan._sum.totalBiaya ?? 0,
      totalDenda: dendaTotal._sum.denda ?? 0,
    },
    rekapStatus: rekap,
    totalPengajuan: rekap.reduce((sum, row) => sum + row.jumlah, 0),
    stokPerKategori: stok,
    aktivitasTerakhir: logTerakhir.map((log) => ({
      id: log.id,
      dariStatus: log.dariStatus,
      keStatus: log.keStatus,
      keterangan: log.keterangan,
      createdAt: log.createdAt,
      penyewaan: log.penyewaan,
      oleh: log.user.pelanggan?.nama ?? log.user.email,
      role: log.user.role,
    })),
    diperbaruiPada: new Date().toISOString(),
  };
}