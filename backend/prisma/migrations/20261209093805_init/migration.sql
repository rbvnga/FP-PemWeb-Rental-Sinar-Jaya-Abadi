-- CreateEnum
CREATE TYPE "role" AS ENUM ('ADMIN', 'PELANGGAN');

-- CreateEnum
CREATE TYPE "jenis_kendaraan" AS ENUM ('MOTOR', 'MOBIL');

-- CreateEnum
CREATE TYPE "status_sewa" AS ENUM ('DIAJUKAN', 'DISETUJUI', 'BERJALAN', 'DIKEMBALIKAN', 'DITOLAK', 'DIBATALKAN');

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" "role" NOT NULL,
    "aktif" BOOLEAN NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pelanggan" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER,
    "nama" TEXT NOT NULL,
    "no_hp" TEXT NOT NULL,
    "no_ktp" TEXT NOT NULL,

    CONSTRAINT "pelanggan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kategori" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "jenis" "jenis_kendaraan" NOT NULL,

    CONSTRAINT "kategori_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kendaraan" (
    "id" SERIAL NOT NULL,
    "kategori_id" INTEGER NOT NULL,
    "nama" TEXT NOT NULL,
    "merek" TEXT NOT NULL,
    "harga_per_hari" INTEGER NOT NULL,
    "stok_total" INTEGER NOT NULL,
    "stok_tersedia" INTEGER NOT NULL,
    "aktif" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "kendaraan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "penyewaan" (
    "id" SERIAL NOT NULL,
    "kode" TEXT NOT NULL,
    "pelanggan_id" INTEGER NOT NULL,
    "tanggal_mulai" DATE NOT NULL,
    "tanggal_selesai" DATE NOT NULL,
    "tanggal_kembali" DATE,
    "status" "status_sewa" NOT NULL DEFAULT 'DIAJUKAN',
    "total_biaya" INTEGER NOT NULL,
    "denda" INTEGER NOT NULL DEFAULT 0,
    "alasan_tolak" TEXT,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "penyewaan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "detail_penyewaan" (
    "id" SERIAL NOT NULL,
    "penyewaan_id" INTEGER NOT NULL,
    "kendaraan_id" INTEGER NOT NULL,
    "jumlah" INTEGER NOT NULL,
    "harga_per_hari" INTEGER NOT NULL,

    CONSTRAINT "detail_penyewaan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "log_status" (
    "id" SERIAL NOT NULL,
    "penyewaan_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "dari_status" "status_sewa",
    "ke_status" "status_sewa" NOT NULL,
    "keterangan" TEXT,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "log_status_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "pelanggan_user_id_key" ON "pelanggan"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "pelanggan_no_ktp_key" ON "pelanggan"("no_ktp");

-- CreateIndex
CREATE UNIQUE INDEX "kategori_nama_key" ON "kategori"("nama");

-- CreateIndex
CREATE UNIQUE INDEX "penyewaan_kode_key" ON "penyewaan"("kode");

-- CreateIndex
CREATE UNIQUE INDEX "detail_penyewaan_penyewaan_id_kendaraan_id_key" ON "detail_penyewaan"("penyewaan_id", "kendaraan_id");

-- AddForeignKey
ALTER TABLE "pelanggan" ADD CONSTRAINT "pelanggan_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kendaraan" ADD CONSTRAINT "kendaraan_kategori_id_fkey" FOREIGN KEY ("kategori_id") REFERENCES "kategori"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "penyewaan" ADD CONSTRAINT "penyewaan_pelanggan_id_fkey" FOREIGN KEY ("pelanggan_id") REFERENCES "pelanggan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "detail_penyewaan" ADD CONSTRAINT "detail_penyewaan_penyewaan_id_fkey" FOREIGN KEY ("penyewaan_id") REFERENCES "penyewaan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "detail_penyewaan" ADD CONSTRAINT "detail_penyewaan_kendaraan_id_fkey" FOREIGN KEY ("kendaraan_id") REFERENCES "kendaraan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "log_status" ADD CONSTRAINT "log_status_penyewaan_id_fkey" FOREIGN KEY ("penyewaan_id") REFERENCES "penyewaan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "log_status" ADD CONSTRAINT "log_status_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
