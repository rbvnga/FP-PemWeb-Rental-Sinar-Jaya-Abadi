import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  PrismaClient,
  Role,
  JenisKendaraan,
  StatusSewa,
} from "../generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
const adminEmail = process.env.SEED_ADMIN_EMAIL;
const adminPassword = process.env.SEED_ADMIN_PASSWORD;
const admin2Email = process.env.SEED_ADMIN2_EMAIL;
const admin2Password = process.env.SEED_ADMIN2_PASSWORD;

if (!connectionString) {
  throw new Error("DATABASE_URL belum diatur di file .env");
}

if (!adminEmail || !adminPassword) {
  throw new Error("SEED_ADMIN_EMAIL atau SEED_ADMIN_PASSWORD belum diatur di .env");
}

if (admin2Email && admin2Email === adminEmail) {
  throw new Error("Email admin kedua harus berbeda dari admin pertama.");
}

if (Boolean(admin2Email) !== Boolean(admin2Password)) {
  throw new Error(
    "SEED_ADMIN2_EMAIL dan SEED_ADMIN2_PASSWORD harus diisi bersamaan.",
  );
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const rentalPrefix = "RNT-SEED-";

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

async function main() {
  // 1. Akun admin
  const adminPasswordHash = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
      aktif: true,
    },
    create: {
      email: adminEmail,
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
      aktif: true,
    },
  });

  console.log("Akun admin berhasil disiapkan.");

  //Akun admin kedua
  if (admin2Email && admin2Password) {
    if (admin2Email === adminEmail) {
      throw new Error("Email admin kedua harus berbeda dari admin pertama.");
    }

    const admin2PasswordHash = await bcrypt.hash(admin2Password, 10);

    await prisma.user.upsert({
      where: { email: admin2Email },
      update: {
        passwordHash: admin2PasswordHash,
        role: Role.ADMIN,
        aktif: true,
      },
      create: {
        email: admin2Email,
        passwordHash: admin2PasswordHash,
        role: Role.ADMIN,
        aktif: true,
      },
    });

    console.log("Akun admin kedua berhasil disiapkan.");
  } else if (admin2Email || admin2Password) {
    throw new Error(
      "SEED_ADMIN2_EMAIL dan SEED_ADMIN2_PASSWORD harus diisi bersamaan.",
    );
  }
  
  // 2. Akun dan data pelanggan
  const customerPasswordHash = await bcrypt.hash("pelanggan123", 10);

  const customers = [
    {
      email: "budi@rental.test",
      nama: "Budi Santoso",
      noHp: "081200000001",
      noKtp: "3174000000000001",
    },
    {
      email: "sari@rental.test",
      nama: "Sari Amelia",
      noHp: "081200000002",
      noKtp: "3174000000000002",
    },
    {
      email: "andi@rental.test",
      nama: "Andi Saputra",
      noHp: "081200000003",
      noKtp: "3174000000000003",
    },
    {
      email: "dewi@rental.test",
      nama: "Dewi Lestari",
      noHp: "081200000004",
      noKtp: "3174000000000004",
    },
    {
      email: "rizky@mail.test",
      nama: "Rizky Pratama",
      noHp: "081200000005",
      noKtp: "3174000000000005",
    },
  ];

  const customerIds = new Map<string, number>();

  for (const customer of customers) {
    const user = await prisma.user.upsert({
      where: { email: customer.email },
      update: {
        passwordHash: customerPasswordHash,
        role: Role.PELANGGAN,
        aktif: true,
      },
      create: {
        email: customer.email,
        passwordHash: customerPasswordHash,
        role: Role.PELANGGAN,
        aktif: true,
      },
    });

    const pelanggan = await prisma.pelanggan.upsert({
      where: { noKtp: customer.noKtp },
      update: {
        nama: customer.nama,
        noHp: customer.noHp,
        userId: user.id,
      },
      create: {
        nama: customer.nama,
        noHp: customer.noHp,
        noKtp: customer.noKtp,
        userId: user.id,
      },
    });

    customerIds.set(customer.email, pelanggan.id);
  }

  console.log("5 akun dan data pelanggan berhasil disiapkan.");

  // 3. Kategori kendaraan
  const categories = [
    { nama: "Motor Matic", jenis: JenisKendaraan.MOTOR },
    { nama: "Motor Sport", jenis: JenisKendaraan.MOTOR },
    { nama: "MPV", jenis: JenisKendaraan.MOBIL },
    { nama: "SUV", jenis: JenisKendaraan.MOBIL },
  ];

  const categoryIds = new Map<string, number>();

  for (const category of categories) {
    const result = await prisma.kategori.upsert({
      where: { nama: category.nama },
      update: { jenis: category.jenis },
      create: category,
    });

    categoryIds.set(category.nama, result.id);
  }

  console.log("4 kategori berhasil disiapkan.");

  // 4. Kendaraan
  const vehicles = [
    { kategori: "Motor Matic", nama: "Vario 160", merek: "Honda", harga: 100000, stok: 5 },
    { kategori: "Motor Matic", nama: "NMAX", merek: "Yamaha", harga: 120000, stok: 4 },
    { kategori: "Motor Matic", nama: "Scoopy", merek: "Honda", harga: 85000, stok: 3 },
    { kategori: "Motor Sport", nama: "CB150R", merek: "Honda", harga: 110000, stok: 2 },
    { kategori: "Motor Sport", nama: "Vixion", merek: "Yamaha", harga: 100000, stok: 2 },
    { kategori: "MPV", nama: "Avanza", merek: "Toyota", harga: 350000, stok: 3 },
    { kategori: "MPV", nama: "Xenia", merek: "Daihatsu", harga: 330000, stok: 2 },
    { kategori: "MPV", nama: "Ertiga", merek: "Suzuki", harga: 340000, stok: 2 },
    { kategori: "MPV", nama: "Innova", merek: "Toyota", harga: 450000, stok: 0 },
    { kategori: "SUV", nama: "Rush", merek: "Toyota", harga: 380000, stok: 2 },
  ];

  const vehicleIds = new Map<
    string,
    { id: number; hargaPerHari: number; stokTotal: number }
  >();

  for (const vehicle of vehicles) {
    const kategoriId = categoryIds.get(vehicle.kategori);

    if (!kategoriId) {
      throw new Error(`Kategori ${vehicle.kategori} tidak ditemukan.`);
    }

    const existing = await prisma.kendaraan.findFirst({
      where: {
        nama: vehicle.nama,
        merek: vehicle.merek,
        kategoriId,
      },
    });

    const data = {
      nama: vehicle.nama,
      merek: vehicle.merek,
      kategoriId,
      hargaPerHari: vehicle.harga,
      stokTotal: vehicle.stok,
      stokTersedia: vehicle.stok,
      aktif: true,
    };

    const result = existing
      ? await prisma.kendaraan.update({
          where: { id: existing.id },
          data,
        })
      : await prisma.kendaraan.create({ data });

    vehicleIds.set(vehicle.nama, {
      id: result.id,
      hargaPerHari: result.hargaPerHari,
      stokTotal: result.stokTotal,
    });
  }

  console.log("10 kendaraan berhasil disiapkan.");

  // 5. Bersihkan penyewaan seed sebelumnya agar tidak duplikat
  await prisma.penyewaan.deleteMany({
    where: {
      kode: {
        startsWith: rentalPrefix,
      },
    },
  });

  // 6. Data penyewaan dengan status campuran
  const now = new Date();
  const today = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );

  const rentalSeeds = [
    { email: "budi@rental.test", status: StatusSewa.DIAJUKAN, start: 2, end: 4, vehicle: "Vario 160", qty: 1 },
    { email: "sari@rental.test", status: StatusSewa.DIAJUKAN, start: 3, end: 5, vehicle: "Avanza", qty: 1 },
    { email: "andi@rental.test", status: StatusSewa.DIAJUKAN, start: 4, end: 6, vehicle: "NMAX", qty: 1 },

    { email: "dewi@rental.test", status: StatusSewa.DISETUJUI, start: 2, end: 5, vehicle: "Vario 160", qty: 1 },
    { email: "rizky@mail.test", status: StatusSewa.DISETUJUI, start: 2, end: 4, vehicle: "NMAX", qty: 1 },
    { email: "budi@rental.test", status: StatusSewa.DISETUJUI, start: 3, end: 6, vehicle: "Scoopy", qty: 1 },
    { email: "sari@rental.test", status: StatusSewa.DISETUJUI, start: 3, end: 5, vehicle: "CB150R", qty: 1 },

    { email: "andi@rental.test", status: StatusSewa.BERJALAN, start: -1, end: 2, vehicle: "Vario 160", qty: 1 },
    { email: "dewi@rental.test", status: StatusSewa.BERJALAN, start: -2, end: 2, vehicle: "NMAX", qty: 1 },
    { email: "rizky@mail.test", status: StatusSewa.BERJALAN, start: -1, end: 3, vehicle: "CB150R", qty: 1 },

    { email: "budi@rental.test", status: StatusSewa.DIKEMBALIKAN, start: -10, end: -7, returned: -6, vehicle: "Avanza", qty: 1 },
    { email: "sari@rental.test", status: StatusSewa.DIKEMBALIKAN, start: -9, end: -6, returned: -6, vehicle: "Xenia", qty: 1 },
    { email: "andi@rental.test", status: StatusSewa.DIKEMBALIKAN, start: -8, end: -5, returned: -5, vehicle: "Ertiga", qty: 1 },
    { email: "dewi@rental.test", status: StatusSewa.DIKEMBALIKAN, start: -7, end: -4, returned: -4, vehicle: "Rush", qty: 1 },

    { email: "rizky@mail.test", status: StatusSewa.DITOLAK, start: 2, end: 4, vehicle: "Vixion", qty: 1 },
    { email: "budi@rental.test", status: StatusSewa.DITOLAK, start: 3, end: 5, vehicle: "Avanza", qty: 1 },
    { email: "sari@rental.test", status: StatusSewa.DITOLAK, start: 4, end: 6, vehicle: "Rush", qty: 1 },

    { email: "andi@rental.test", status: StatusSewa.DIBATALKAN, start: 2, end: 4, vehicle: "Scoopy", qty: 1 },
    { email: "dewi@rental.test", status: StatusSewa.DIBATALKAN, start: 3, end: 5, vehicle: "Xenia", qty: 1 },
    { email: "rizky@mail.test", status: StatusSewa.DIBATALKAN, start: 4, end: 6, vehicle: "Vixion", qty: 1 },
  ];

  for (let index = 0; index < rentalSeeds.length; index++) {
    const rental = rentalSeeds[index];
    const pelangganId = customerIds.get(rental.email);
    const vehicle = vehicleIds.get(rental.vehicle);

    if (!pelangganId || !vehicle) {
      throw new Error(`Data pelanggan atau kendaraan untuk seed ${index + 1} tidak ditemukan.`);
    }

    const tanggalMulai = addDays(today, rental.start);
    const tanggalSelesai = addDays(today, rental.end);
    const tanggalKembali =
      rental.returned !== undefined
        ? addDays(today, rental.returned)
        : null;

    const durasi = rental.end - rental.start;
    const totalBiaya = rental.qty * vehicle.hargaPerHari * durasi;

    const logs: {
      dariStatus: StatusSewa | null;
      keStatus: StatusSewa;
      keterangan: string;
    }[] = [
      {
        dariStatus: null,
        keStatus: StatusSewa.DIAJUKAN,
        keterangan: "Pengajuan penyewaan dibuat.",
      },
    ];

    if (
      rental.status === StatusSewa.DISETUJUI ||
      rental.status === StatusSewa.BERJALAN ||
      rental.status === StatusSewa.DIKEMBALIKAN
    ) {
      logs.push({
        dariStatus: StatusSewa.DIAJUKAN,
        keStatus: StatusSewa.DISETUJUI,
        keterangan: "Pengajuan disetujui.",
      });
    }

    if (
      rental.status === StatusSewa.BERJALAN ||
      rental.status === StatusSewa.DIKEMBALIKAN
    ) {
      logs.push({
        dariStatus: StatusSewa.DISETUJUI,
        keStatus: StatusSewa.BERJALAN,
        keterangan: "Kendaraan diserahkan kepada pelanggan.",
      });
    }

    if (rental.status === StatusSewa.DIKEMBALIKAN) {
      logs.push({
        dariStatus: StatusSewa.BERJALAN,
        keStatus: StatusSewa.DIKEMBALIKAN,
        keterangan: "Kendaraan telah dikembalikan.",
      });
    }

    if (rental.status === StatusSewa.DITOLAK) {
      logs.push({
        dariStatus: StatusSewa.DIAJUKAN,
        keStatus: StatusSewa.DITOLAK,
        keterangan: "Pengajuan ditolak oleh admin.",
      });
    }

    if (rental.status === StatusSewa.DIBATALKAN) {
      logs.push({
        dariStatus: StatusSewa.DIAJUKAN,
        keStatus: StatusSewa.DIBATALKAN,
        keterangan: "Pengajuan dibatalkan.",
      });
    }

    await prisma.penyewaan.create({
      data: {
        kode: `${rentalPrefix}${String(index + 1).padStart(3, "0")}`,
        pelangganId,
        tanggalMulai,
        tanggalSelesai,
        tanggalKembali,
        status: rental.status,
        totalBiaya,
        denda: 0,
        alasanTolak:
          rental.status === StatusSewa.DITOLAK
            ? "Kendaraan tidak tersedia."
            : null,
        detail: {
          create: [
            {
              kendaraanId: vehicle.id,
              jumlah: rental.qty,
              hargaPerHari: vehicle.hargaPerHari,
            },
          ],
        },
        logStatus: {
          create: logs.map((log) => ({
            ...log,
            userId: admin.id,
          })),
        },
      },
    });
  }

  console.log("20 pengajuan penyewaan beserta detail dan log berhasil dibuat.");

  // 7. Hitung stok tersedia berdasarkan penyewaan aktif
  const activeRentals = await prisma.penyewaan.findMany({
    where: {
      status: {
        in: [StatusSewa.DISETUJUI, StatusSewa.BERJALAN],
      },
    },
    include: {
      detail: true,
    },
  });

  const rentedStock = new Map<number, number>();

  for (const rental of activeRentals) {
    for (const detail of rental.detail) {
      const current = rentedStock.get(detail.kendaraanId) ?? 0;
      rentedStock.set(
        detail.kendaraanId,
        current + detail.jumlah,
      );
    }
  }

  for (const vehicle of vehicleIds.values()) {
    const rented = rentedStock.get(vehicle.id) ?? 0;
    const available = vehicle.stokTotal - rented;

    if (available < 0) {
      throw new Error(
        `Stok kendaraan ID ${vehicle.id} menjadi negatif.`,
      );
    }

    await prisma.kendaraan.update({
      where: { id: vehicle.id },
      data: {
        stokTersedia: available,
      },
    });
  }

  console.log("Stok kendaraan berhasil disesuaikan.");
  console.log("Seed database selesai!");
}

main()
  .catch((error) => {
    console.error("Seed gagal:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
