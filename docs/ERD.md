
# Entity Relationship Diagram (ERD)
## Rental Sinar Jaya Abadi

### Enum

- `Role`: ADMIN, PELANGGAN
- `JenisKendaraan`: MOTOR, MOBIL
- `StatusSewa`: DIAJUKAN, DISETUJUI, BERJALAN, DIKEMBALIKAN, DITOLAK, DIBATALKAN

### ERD

```mermaid
erDiagram
    USERS {
        int id PK
        varchar email UK
        varchar password_hash
        role role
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
        jenis_kendaraan jenis
    }

    KENDARAAN {
        int id PK
        int kategori_id FK
        varchar nama
        varchar merek
        int harga_per_hari
        int stok_total
        int stok_tersedia
        boolean aktif
    }

    PENYEWAAN {
        int id PK
        varchar kode UK
        int pelanggan_id FK
        date tanggal_mulai
        date tanggal_selesai
        date tanggal_kembali "NULLABLE"
        status_sewa status
        int total_biaya
        int denda
        varchar alasan_tolak "NULLABLE"
        timestamp created_at
    }

    DETAIL_PENYEWAAN {
        int id PK
        int penyewaan_id FK
        int kendaraan_id FK
        int jumlah
        int harga_per_hari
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

    USERS ||--o| PELANGGAN : memiliki
    KATEGORI ||--o{ KENDARAAN : memiliki
    PELANGGAN ||--o{ PENYEWAAN : mengajukan
    PENYEWAAN ||--|{ DETAIL_PENYEWAAN : memiliki
    KENDARAAN ||--o{ DETAIL_PENYEWAAN : disewa
    PENYEWAAN ||--o{ LOG_STATUS : memiliki
    USERS ||--o{ LOG_STATUS : mencatat
```

### Constraint Tambahan

- `DETAIL_PENYEWAAN`: kombinasi `penyewaan_id` dan `kendaraan_id` bersifat unik (`UNIQUE`), sehingga satu kendaraan tidak tercatat dua kali dalam satu penyewaan.