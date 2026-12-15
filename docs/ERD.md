
# Entity Relationship Diagram (ERD)
## Rental Sinar Jaya Abadi

### Enum

- `Role`: ADMIN, PELANGGAN
- `JenisKendaraan`: MOTOR, MOBIL
- `StatusSewa`: DIAJUKAN, DISETUJUI, BERJALAN, DIKEMBALIKAN, DITOLAK, DIBATALKAN

### ERD

```mermaid
erDiagram
    USERS ||--o| PELANGGAN : "memiliki profil"
    KATEGORI ||--o{ KENDARAAN : "mengelompokkan"
    PELANGGAN ||--o{ PENYEWAAN : "mengajukan"
    PENYEWAAN ||--|{ DETAIL_PENYEWAAN : "terdiri dari"
    KENDARAAN ||--o{ DETAIL_PENYEWAAN : "disewa dalam"
    PENYEWAAN ||--o{ LOG_STATUS : "dicatat dalam"
    USERS ||--o{ LOG_STATUS : "mencatat"

    USERS {
        int id PK
        varchar email UK
        varchar password_hash
        role role "ADMIN | PELANGGAN"
        boolean aktif
        timestamp created_at
    }

    PELANGGAN {
        int id PK
        int user_id FK, UK "NULLABLE"
        varchar nama
        varchar no_hp
        varchar no_ktp UK
    }

    KATEGORI {
        int id PK
        varchar nama UK
        jenis_kendaraan jenis "MOTOR | MOBIL"
    }

    KENDARAAN {
        int id PK
        int kategori_id FK
        varchar nama
        varchar merek
        int harga_per_hari
        int stok_total
        int stok_tersedia
        boolean aktif "default true"
        varchar gambar_url "NULLABLE"
        varchar transmisi "NULLABLE"
        int kapasitas_mesin_cc "NULLABLE"
        int jumlah_kursi "NULLABLE"
        varchar bahan_bakar "NULLABLE"
        int tahun_produksi "NULLABLE"
    }

    PENYEWAAN {
        int id PK
        varchar kode UK
        int pelanggan_id FK
        date tanggal_mulai
        date tanggal_selesai
        date tanggal_kembali "NULLABLE"
        status_sewa status "default DIAJUKAN"
        int total_biaya
        int denda "default 0"
        varchar alasan_tolak "NULLABLE"
        timestamp created_at
    }

    DETAIL_PENYEWAAN {
        int id PK
        int penyewaan_id FK
        int kendaraan_id FK
        int jumlah
        int harga_per_hari "snapshot harga"
    }

    LOG_STATUS {
        int id PK
        int penyewaan_id FK
        int user_id FK
        status_sewa dari_status "NULLABLE"
        status_sewa ke_status
        varchar keterangan "NULLABLE"
        timestamp created_at
    }
```

### Constraint Tambahan

- status_sewa: DIAJUKAN, DISETUJUI, BERJALAN, DIKEMBALIKAN, DITOLAK, DIBATALKAN.
- `DETAIL_PENYEWAAN` punya UNIQUE (`penyewaan_id`, `kendaraan_id`).
- `DETAIL_PENYEWAAN` dan `LOG_STATUS` ikut terhapus (CASCADE) jika PENYEWAAN dihapus.
- `PELANGGAN.user_id` menjadi NULL jika USERS dihapus (SET NULL).