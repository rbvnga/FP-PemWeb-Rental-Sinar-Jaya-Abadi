# FP-PemWeb-Rental-Sinar-Jaya-Abadi

| Nama                          | NRP        |
| ----------------------------- | ---------- |
| Revalinda Bunga Nayla Laksono | 5027251011 |
| Dea Chrisna Butarbutar        | 5027251035 |
| Nathania Tiara Wahyudi        | 5027251089 |
| Dian Hanna Simanjuntak        | 5027251116 |

## Teknologi

- Backend: Express 5, Prisma 7, PostgreSQL, Zod, JWT
- Frontend: React 19, Vite, Tailwind CSS, React Router

## Cara Menjalankan

### 1. Backend

```bash
cd backend
npm install
```

Salin `.env.example` menjadi `.env`, lalu isi `DATABASE_URL`, `DIRECT_URL`, dan `JWT_SECRET`.

```bash
npm run db:migrate
npm run db:seed
npm run dev
```

Server berjalan di `http://localhost:3000`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend berjalan di `http://localhost:5173` dan mem-proxy `/api` ke backend.

## Akun Demo (dari seed)

- Admin: `admin@rental.local` / lihat `SEED_ADMIN_PASSWORD` di `.env`
- Pelanggan: `budi@rental.test` / `pelanggan123`
