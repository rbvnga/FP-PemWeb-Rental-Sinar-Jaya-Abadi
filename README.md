# Aplikasi Rental Sinar Jaya Abadi

**Mata Kuliah:** Pemrograman Web  
**Program Studi:** Teknologi Informasi

| Nama | NRP |
|---|---|
| Revalinda Bunga Nayla Laksono | 5027251011 |
| Dea Chrisna Butarbutar | 5027251035 |
| Nathania Tiara Wahyudi | 5027251089 |
| Dian Hanna Simanjuntak | 5027251116 |

# BAB I. PENDAHULUAN

## 1.1 Latar Belakang

Usaha penyewaan kendaraan merupakan salah satu layanan yang mendukung kebutuhan mobilitas masyarakat. Berdasarkan klasifikasi BPS, aktivitas penyewaan mobil dan kendaraan sejenis termasuk dalam KBLI 77100. Namun, bisnis rental mobil juga memiliki risiko operasional, seperti kasus penggelapan kendaraan rental yang diungkap Polda Bali pada April 2023, dengan 13 laporan polisi yang terdiri atas 12 laporan dugaan penggelapan mobil rental dan satu laporan pemalsuan dokumen.

Permasalahan tersebut menunjukkan pentingnya pengelolaan data kendaraan, pelanggan, transaksi, dan riwayat penyewaan secara terstruktur. Oleh karena itu, dikembangkan aplikasi Rental Sinar Jaya Abadi untuk membantu pengelolaan data kendaraan, pelanggan, pengajuan penyewaan, serta pencatatan status dan biaya penyewaan. Dengan adanya aplikasi ini, proses administrasi diharapkan menjadi lebih terorganisasi, transparan, dan mudah dipantau oleh admin maupun pelanggan.

## 1.2 Rumusan Masalah

1. Bagaimana menyediakan informasi kendaraan dan stok yang dapat dilihat pelanggan?
2. Bagaimana mengelola pengajuan penyewaan motor dan mobil dalam satu aplikasi?
3. Bagaimana mencegah penyewaan yang melebihi stok tersedia atau menyebabkan konflik pemesanan?
4. Bagaimana mengelola perubahan status penyewaan dari pengajuan hingga pengembalian?
5. Bagaimana menghitung total biaya sewa dan denda keterlambatan secara konsisten?
6. Bagaimana menyediakan dashboard untuk memantau kondisi operasional rental?

## 1.3 Tujuan

1. Membangun aplikasi web untuk membantu pengelolaan penyewaan kendaraan Rental Sinar Jaya Abadi.
2. Memudahkan pelanggan melihat kendaraan dan mengajukan penyewaan.
3. Memudahkan admin mengelola kategori, kendaraan, pelanggan, dan transaksi penyewaan.
4. Menjaga konsistensi stok kendaraan melalui aturan bisnis dan transaksi database.
5. Menyediakan informasi status penyewaan, biaya, denda, dan ringkasan operasional.

# BAB II. ANALISIS KEBUTUHAN DAN PROSES BISNIS

## 2.1 Pengguna Aplikasi

### A. Admin

Admin bertanggung jawab mengelola operasional Rental Sinar Jaya Abadi. Admin memiliki hak untuk:

- Mengelola kategori kendaraan.
- Menambah, melihat, mengubah, menghapus, dan menonaktifkan data kendaraan sesuai aturan aplikasi.
- Mengelola data pelanggan.
- Melihat seluruh pengajuan penyewaan.
- Menyetujui atau menolak pengajuan.
- Melakukan serah terima kendaraan.
- Memproses pengembalian kendaraan dan denda.
- Membatalkan penyewaan yang masih berstatus DIAJUKAN atau DISETUJUI.
- Menghapus penyewaan yang berstatus DITOLAK atau DIBATALKAN.
- Memantau dashboard.

### B. Pelanggan

Pelanggan menggunakan aplikasi untuk:

- Membuat akun dan login.
- Melihat daftar serta detail kendaraan.
- Mengajukan penyewaan kendaraan.
- Melihat status pengajuan miliknya.
- Mengubah pengajuan selama status masih **DIAJUKAN**.
- Membatalkan pengajuan selama status masih **DIAJUKAN**.

### C. Pengunjung

Pengunjung merupakan pengguna yang belum login. Pengunjung dapat:

- Membuka halaman beranda.
- Melihat katalog kendaraan yang tersedia untuk publik.
- Melihat informasi kendaraan yang ditampilkan pada katalog.

Pengunjung tidak memiliki akses untuk membuat pengajuan penyewaan sebelum melakukan login atau mendaftar sebagai pelanggan.

## 2.2 Permasalahan dan Solusi

| Permasalahan | Solusi yang Disediakan Aplikasi |
|---|---|
| Informasi kendaraan dan stok sulit dipantau | Data kendaraan dan stok dikelola melalui database. |
| Risiko pengajuan melebihi stok | Backend memeriksa stok sebelum persetujuan. |
| Risiko stok berkurang dua kali | Backend memeriksa status sebelum menjalankan aksi. |
| Perubahan status tidak tercatat | Setiap perubahan status dicatat dalam log. |
| Perhitungan biaya dan denda manual | Biaya dan denda dihitung berdasarkan aturan backend. |
| Pelanggan dapat mengakses data penyewaan milik orang lain | Backend memeriksa kepemilikan penyewaan berdasarkan akun pelanggan. |
| Pemantauan operasional membutuhkan rekap manual | Dashboard menyajikan ringkasan data secara otomatis. |

## 2.3 Alur Proses Bisnis

Alur utama penyewaan kendaraan adalah sebagai berikut:

```mermaid
flowchart TD
    A([Mulai]) --> B[Pelanggan Login]
    B --> C[Melihat Kendaraan Tersedia]
    C --> D[Memilih Tanggal Sewa, Kendaraan, dan Jumlah]
    D --> E[Sistem Validasi Pengajuan dan Hitung Total Biaya]
    E --> F[Simpan Pengajuan dengan Status DIAJUKAN]
    F --> G[Admin Memeriksa Pengajuan]
    G --> H{Pengajuan Disetujui?}

    H -- Tidak --> I[Status DITOLAK dan Catat Alasan]
    I --> Z([Selesai])

    H -- Ya --> J{Stok Semua Kendaraan Cukup?}
    J -- Tidak --> K[Persetujuan Gagal dan Transaksi Dibatalkan]
    K --> L[Status Tetap DIAJUKAN dan Stok Tidak Berubah]
    L --> Z

    J -- Ya --> M[Kurangi Stok Kendaraan]
    M --> N[Status DISETUJUI]
    N --> O[Admin Melakukan Serah Terima]
    O --> P[Status BERJALAN]
    P --> Q[Admin Memproses Pengembalian]
    Q --> R[Hitung Denda Jika Terlambat]
    R --> S[Tambahkan Kembali Stok]
    S --> T[Status DIKEMBALIKAN]
    T --> Z
```

Langkah-langkah proses penyewaan:

1. Pelanggan login ke aplikasi.
2. Pelanggan melihat kendaraan yang tersedia.
3. Pelanggan mengisi tanggal sewa dan memilih satu atau beberapa kendaraan beserta jumlahnya.
4. Sistem memvalidasi pengajuan dan menghitung total biaya di backend.
5. Pengajuan disimpan dengan status **DIAJUKAN**.
6. Admin memeriksa pengajuan.
7. Jika disetujui, sistem memeriksa stok seluruh kendaraan. Jika stok mencukupi, status berubah menjadi **DISETUJUI** dan stok berkurang.
8. Jika stok tidak mencukupi, proses persetujuan gagal. Seluruh perubahan stok dalam transaksi dibatalkan dan status tetap **DIAJUKAN**.
9. Jika admin menolak pengajuan, status berubah menjadi **DITOLAK** dan alasan penolakan dicatat.
10. Untuk pengajuan yang disetujui, admin melakukan serah terima sehingga status menjadi **BERJALAN**.
11. Setelah kendaraan dikembalikan, admin memproses pengembalian. Sistem menghitung denda jika terlambat, menambah stok, dan mengubah status menjadi **DIKEMBALIKAN**.

## 2.4 Diagram Status Penyewaan

```mermaid
flowchart TD
    A[DIAJUKAN] -->|Setujui| B[DISETUJUI]
    A -->|Tolak| C[DITOLAK]
    A -->|Batal| D[DIBATALKAN]
    B -->|Serah Terima| E[BERJALAN]
    B -->|Batal oleh Admin, Stok Dikembalikan| D
    E -->|Kembalikan, Hitung Denda dan Tambah Stok| F[DIKEMBALIKAN]
```

Status **DIKEMBALIKAN**, **DITOLAK**, dan **DIBATALKAN** merupakan status akhir. Perpindahan status yang tidak sesuai alur harus ditolak oleh backend.

Aturan perpindahan status yang diterapkan:

| Status Awal | Status Tujuan yang Diizinkan |
|---|---|
| DIAJUKAN | DISETUJUI, DITOLAK, DIBATALKAN |
| DISETUJUI | BERJALAN, DIBATALKAN |
| BERJALAN | DIKEMBALIKAN |
| DIKEMBALIKAN | Tidak ada |
| DITOLAK | Tidak ada |
| DIBATALKAN | Tidak ada |

Pelanggan hanya dapat membatalkan penyewaan ketika status masih DIAJUKAN. Admin dapat membatalkan penyewaan dengan status DIAJUKAN atau DISETUJUI. Jika penyewaan berstatus DISETUJUI dibatalkan, stok kendaraan dikembalikan.

# BAB III. PERANCANGAN SISTEM

## 3.1 Arsitektur Aplikasi

![Arsitektur Aplikasi](assets/arsitektur-aplikasi.png)

Aplikasi Rental Sinar Jaya Abadi menggunakan arsitektur client-server yang terdiri atas frontend, backend, dan database.

1. **Frontend:** Dibangun menggunakan React, TypeScript, Vite, React Router, dan Tailwind CSS. Frontend bertanggung jawab menampilkan antarmuka serta mengirim request ke backend.
2. **Backend:** Dibangun menggunakan Node.js, Express, dan TypeScript. Backend menangani autentikasi, otorisasi, validasi input, aturan bisnis, dan pengelolaan transaksi.
3. **Database:** Menggunakan PostgreSQL untuk menyimpan data pengguna, pelanggan, kategori, kendaraan, penyewaan, detail penyewaan, dan riwayat perubahan status.
4. **ORM:** Prisma digunakan untuk menghubungkan backend dengan database serta menjalankan operasi query dan transaksi.

Komunikasi antara frontend dan backend dilakukan melalui REST API dengan format data JSON. Autentikasi menggunakan JWT, sedangkan pembatasan akses dilakukan berdasarkan role pengguna.

## 3.2 Perancangan Database

Database aplikasi menggunakan PostgreSQL dengan Prisma sebagai ORM. Perancangan database terdiri atas tujuh tabel utama, yaitu `users`, `pelanggan`, `kategori`, `kendaraan`, `penyewaan`, `detail_penyewaan`, dan `log_status`.

### A. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USERS {
        int id PK
        string email UK
        string password_hash
        Role role
        boolean aktif
        datetime created_at
    }

    PELANGGAN {
        int id PK
        int user_id FK
        string nama
        string no_hp
        string no_ktp UK
    }

    KATEGORI {
        int id PK
        string nama UK
        JenisKendaraan jenis
    }

    KENDARAAN {
        int id PK
        int kategori_id FK
        string nama
        string merek
        int harga_per_hari
        int stok_total
        int stok_tersedia
        boolean aktif
        string gambar_url
        string transmisi
        int kapasitas_mesin_cc
        int jumlah_kursi
        string bahan_bakar
        int tahun_produksi
    }

    PENYEWAAN {
        int id PK
        string kode UK
        int pelanggan_id FK
        date tanggal_mulai
        date tanggal_selesai
        date tanggal_kembali
        StatusSewa status
        int total_biaya
        int denda
        string alasan_tolak
        datetime created_at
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
        StatusSewa dari_status
        StatusSewa ke_status
        string keterangan
        datetime created_at
    }

    USERS ||--o| PELANGGAN : memiliki
    KATEGORI ||--o{ KENDARAAN : memiliki
    PELANGGAN ||--o{ PENYEWAAN : mengajukan
    PENYEWAAN ||--|{ DETAIL_PENYEWAAN : memiliki
    KENDARAAN ||--o{ DETAIL_PENYEWAAN : disewa
    PENYEWAAN ||--o{ LOG_STATUS : memiliki
    USERS ||--o{ LOG_STATUS : mencatat
```

### B. Penjelasan Tabel

| Tabel | Fungsi |
|---|---|
| `users` | Menyimpan akun pengguna, email, password yang telah di-hash, role, status aktif, dan waktu pembuatan akun. |
| `pelanggan` | Menyimpan profil pelanggan yang terhubung secara opsional dengan akun pengguna. |
| `kategori` | Menyimpan kategori kendaraan beserta jenis kendaraan, yaitu MOTOR atau MOBIL. |
| `kendaraan` | Menyimpan informasi kendaraan, kategori, harga sewa per hari, stok, status aktif, gambar, dan spesifikasi kendaraan. |
| `penyewaan` | Menyimpan data utama transaksi penyewaan, pelanggan, tanggal sewa, tanggal kembali, status, total biaya, dan denda. |
| `detail_penyewaan` | Menyimpan daftar kendaraan yang terdapat dalam suatu penyewaan, jumlah unit, dan harga per hari saat pengajuan dibuat. |
| `log_status` | Menyimpan riwayat perubahan status penyewaan beserta pengguna yang melakukan perubahan. |

### C. Relasi Antartabel

- User memiliki relasi satu-ke-satu opsional dengan Pelanggan.
- Kategori memiliki banyak Kendaraan.
- Pelanggan dapat memiliki banyak Penyewaan.
- Penyewaan memiliki satu atau lebih DetailPenyewaan.
- Kendaraan dapat muncul pada banyak DetailPenyewaan.
- Penyewaan memiliki banyak LogStatus.
- User dapat membuat banyak LogStatus.

### D. Constraint Database

Beberapa constraint yang diterapkan dalam database:

- `users.email` memiliki nilai unik.
- `pelanggan.user_id` memiliki nilai unik dan bersifat opsional.
- `pelanggan.no_ktp` memiliki nilai unik.
- `kategori.nama` memiliki nilai unik.
- `penyewaan.kode` memiliki nilai unik.
- Kombinasi `penyewaan_id` dan `kendaraan_id` pada `detail_penyewaan` harus unik.
- Harga per hari disimpan pada detail penyewaan agar harga historis tetap tercatat meskipun harga kendaraan berubah.

### E. Enum Database

**Role**

- `ADMIN`
- `PELANGGAN`

Pengunjung tidak disimpan sebagai role dalam database karena pengunjung dapat mengakses halaman publik tanpa login.

**Jenis Kendaraan**

- `MOTOR`
- `MOBIL`

**Status Penyewaan**

- `DIAJUKAN`
- `DISETUJUI`
- `BERJALAN`
- `DIKEMBALIKAN`
- `DITOLAK`
- `DIBATALKAN`

## 3.3 Aturan Bisnis dan Pengelolaan Transaksi

### A. Validasi Pengajuan

Backend menerapkan beberapa aturan ketika pelanggan membuat pengajuan penyewaan:

- Minimal terdapat satu kendaraan dalam pengajuan.
- Kendaraan yang sama tidak boleh dimasukkan dua kali dalam satu pengajuan.
- Kendaraan harus terdaftar dan berstatus aktif.
- Jumlah kendaraan harus berupa bilangan bulat positif.
- Tanggal mulai tidak boleh berada di masa lalu.
- Tanggal selesai harus setelah tanggal mulai.
- Durasi penyewaan minimal satu hari dan maksimal 30 hari.
- Pelanggan maksimal memiliki tiga penyewaan aktif dengan status DIAJUKAN, DISETUJUI, atau BERJALAN.

### B. Perhitungan Biaya

Total biaya penyewaan dihitung berdasarkan jumlah kendaraan, harga sewa per hari, dan durasi penyewaan.

**Rumus:**

`Total Biaya = Σ (Jumlah Kendaraan × Harga per Hari × Durasi Sewa)`

### C. Perhitungan Denda

Denda dikenakan apabila kendaraan dikembalikan melewati tanggal selesai penyewaan.

**Rumus:**

`Denda = Hari Keterlambatan × 50% × Total Tarif Harian Kendaraan`

Total tarif harian kendaraan dihitung berdasarkan jumlah unit dan harga per hari dari setiap kendaraan dalam pengajuan.

### D. Pengelolaan Stok

- Stok berkurang ketika admin menyetujui pengajuan.
- Stok harus mencukupi untuk seluruh kendaraan dalam satu pengajuan.
- Jika salah satu kendaraan tidak mencukupi, seluruh perubahan stok dalam transaksi dibatalkan.
- Stok dikembalikan ketika kendaraan diproses pengembaliannya.
- Stok juga dikembalikan apabila admin membatalkan penyewaan yang sudah berstatus DISETUJUI.
- Sistem mencegah stok menjadi negatif melalui pemeriksaan stok sebelum pengurangan.

### E. Transaksi Database

Operasi yang mengubah beberapa data sekaligus dijalankan menggunakan `prisma.$transaction`. Jika salah satu proses gagal, seluruh perubahan dibatalkan (*rollback*).

Contoh penerapan:

| Aksi | Perubahan Data |
|---|---|
| Membuat pengajuan | Membuat data penyewaan, detail penyewaan, dan log status. |
| Menyetujui pengajuan | Mengurangi stok kendaraan, mengubah status, dan mencatat log. |
| Menolak pengajuan | Mengubah status, menyimpan alasan penolakan, dan mencatat log. |
| Serah terima | Mengubah status menjadi BERJALAN dan mencatat log. |
| Pengembalian | Menghitung denda, menambahkan stok, mengubah status, dan mencatat log. |
| Pembatalan | Mengubah status dan mengembalikan stok jika sebelumnya DISETUJUI. |

Setiap perubahan status menggunakan pemeriksaan status sebelumnya (*compare-and-set*) untuk mencegah aksi ganda. Dengan demikian, permintaan yang dikirim berulang tidak menyebabkan stok berkurang atau bertambah dua kali.

# BAB IV. PENGUJIAN

Pengujian dilakukan melalui antarmuka aplikasi untuk memastikan fitur berjalan sesuai kebutuhan dan aturan bisnis. Pengujian dibagi menjadi tiga skenario utama, yaitu alur berhasil, positive dan negative case, serta kesesuaian data dashboard.

## 4.1 Skenario 1: Alur Berhasil

**Tujuan:** Memastikan proses penyewaan dari pengajuan hingga pengembalian berjalan dengan benar dan perubahan data tersimpan di database.

**Data pengujian:** Pelanggan mengajukan penyewaan dua unit Xenia dan satu unit NMAX selama tiga hari.

| No. | Langkah Pengujian | Hasil yang Diharapkan | Bukti |
|---|---|---|---|
| 1 | Catat stok awal Xenia dan NMAX melalui halaman kendaraan. | Stok awal kedua kendaraan dapat diketahui. | ![alt text](screenshots/uji1-01-stok-awal.png) |
| 2 | Login sebagai pelanggan dan buat pengajuan dua Xenia dan satu NMAX selama tiga hari. | Pengajuan berhasil dibuat, status DIAJUKAN, total biaya sesuai perhitungan, dan stok belum berubah. | ![alt text](screenshots/uji1-02-pengajuan-dibuat.png) |
| 3 | Login sebagai admin dan setujui pengajuan. | Status berubah menjadi DISETUJUI dan stok berkurang sesuai jumlah kendaraan. | ![uji1-03-disetujui](screenshots/uji1-03-disetujui.png), ![uji1-04-stok-berkurang](screenshots/uji1-04-stok-berkurang.png) |
| 4 | Admin melakukan serah terima kendaraan. | Status berubah menjadi BERJALAN. | ![uji1-05-berjalan](screenshots/uji1-05-berjalan.png) |
| 5 | Admin memproses pengembalian tepat waktu. | Status berubah menjadi DIKEMBALIKAN, denda bernilai nol, dan stok kendaraan kembali seperti semula. | ![uji1-06-dikembalikan](screenshots/uji1-06-dikembalikan.png) ![uji1-07-stok-kembali](screenshots/uji1-07-stok-kembali.png) |
| 6 | Ulangi proses dengan tanggal pengembalian dua hari terlambat. | Sistem menghitung denda sesuai rumus dan menampilkan nominal denda pada detail penyewaan. | [uji1-08-stok-denda](screenshots/uji1-08-denda.png)<br>  <br>[uji1-08-stok-denda1](screenshots/uji1-08-denda1.png) |

## 4.2 Skenario 2: Positive Case dan Negative Case

### A. Positive Case

| No. | Kasus Pengujian | Hasil yang Diharapkan | Bukti |
|---|---|---|---|
| P1 | Pelanggan mendaftarkan akun baru. | Akun dan profil pelanggan berhasil dibuat dan pelanggan dapat login. | ![alt text](screenshots/uji2-p1-daftar.png) |
| P2 | Admin menolak pengajuan dengan alasan penolakan. | Status berubah menjadi DITOLAK, alasan tersimpan, dan stok tidak berubah. | ![P2 - Admin Menolak Pengajuan](screenshots/uji2-p2-tolak.png) |
| P3 | Pelanggan membatalkan pengajuan berstatus DIAJUKAN. | Status berubah menjadi DIBATALKAN dan stok tidak berubah. | ![P3 - Pelanggan Membatalkan Pengajuan](screenshots/uji2-p3-batal.png) |
| P4 | Admin membatalkan pengajuan berstatus DISETUJUI. | Status berubah menjadi DIBATALKAN dan stok kendaraan dikembalikan. | ![P4 - Pembatalan Penyewaan Disetujui](screenshots/uji2-p4-batal-disetujui.png) |
| P5 | Admin menambah, mengubah, dan menghapus kategori atau kendaraan sesuai aturan. | Data berhasil berubah dan tampilan daftar menyesuaikan perubahan. | ![P5 - Pengujian CRUD](screenshots/uji2-p5-crud.png) |
| P6 | Pengguna melakukan pencarian, filter, pengurutan, dan pagination pada daftar penyewaan. | Data tampil sesuai kriteria pencarian dan filter. | ![P6](screenshots/uji2-p6-filter.png.jpeg) |

### B. Negative Case

| No. | Kasus Pengujian | Hasil yang Diharapkan | Bukti |
|---|---|---|---|
| N1 | Admin tidak menyetujui pengajuan dengan stok yang tidak mencukupi | Sistem menampilkan pesan tidak cukup stok. | ![](/screenshots/uji2-n1-stok-kurang.png) |
| N2 | Admin tidak dapat menyetujui kembali ketika status sudah DISETUJUI. | Tidak terdapat tombol SETUJUI. | ![](/screenshots/uji2-n2-setujui-ulang.png) |
| N3 | Admin tidak dapat melakukan serah terima pada status masih DIAJUKAN | Tidak terdapat tombol serah terima kendaraan. | ![](/screenshots/uji2-n3-transisi.png) |
| N4 | Admin memproses pengembalian pada penyewaan yang belum BERJALAN. | Sistem menolak proses pengembalian dengan HTTP 409. | ![text](screenshots/uji2-n4-kembalikan.png) |
| N5 | Pelanggan membuat pengajuan dengan tanggal mulai di masa lalu. | Sistem menolak pengajuan dengan HTTP 400. | ![text](screenshots/uji2-n4-kembalikan.png) |
| N6 | Pelanggan membuat pengajuan dengan durasi lebih dari 30 hari. | Sistem menolak pengajuan dengan HTTP 422. | ![alt text](screenshots/uji2-n6-durasi.png) |
| N7 | Pelanggan membuat pengajuan keempat ketika sudah memiliki tiga penyewaan aktif. | Sistem menolak pengajuan dengan HTTP 422. | ![alt text](screenshots/uji2-n7-batas-aktif.png) |
| N8 | Pelanggan mencoba membatalkan penyewaan berstatus DISETUJUI. | Pelanggan tidak bisa membatalkan. | ![N8 - Batal Pelanggan](screenshots/uji2-n8-batal-pelanggan.png) |
| N9 | Pelanggan membuka detail penyewaan milik pelanggan lain. | Pelanggan tidak bisa membuka detail penyewaan orang. | ![N9 - Akses Penyewaan Orang Lain](screenshots/uji2-n9-akses-lain.png) |
| N10 | Pelanggan membuka halaman khusus admin seperti `/kategori` atau `/pelanggan`. | Pengguna diarahkan ke halaman 403. | ![N10](screenshots/uji2-n10-403.png.jpeg) |
| N11 | Admin menghapus kategori yang masih digunakan kendaraan. | Sistem menolak penghapusan dengan HTTP 409. | ![N11 - Hapus Kategori](screenshots/uji2-n11-hapus-kategori.png) |
| N12 | Pengguna mendaftar menggunakan email atau nomor KTP yang sudah terdaftar. | Sistem menolak pendaftaran karena data duplikat. | ![N12 - Data Duplikat](screenshots/uji2-n12-duplikat.png) |
| N13 | Pengguna login menggunakan password yang salah. | Login gagal dan pesan kesalahan ditampilkan. | ![alt text](screenshots/uji2-n13-login-salah.png) |

## 4.3 Skenario 3: Kesesuaian Data Dashboard

**Tujuan:** Memastikan data pada dashboard sesuai dengan seluruh data penyewaan dan stok yang tersimpan di database, bukan hanya data yang sedang tampil pada halaman pertama.

| No. | Langkah Pengujian | Hasil yang Diharapkan | Bukti |
|---|---|---|---|
| 1 | Login sebagai admin dan buka dashboard. Catat jumlah penyewaan berdasarkan status dan total pengajuan. | Dashboard menampilkan ringkasan seluruh data penyewaan. | <img src="screenshots/uji3-01-dashboard.png.jpeg" width="300"><br><img src="screenshots/uji3-01-dashboard-2.png.jpeg" width="300"> |
| 2 | Buka halaman penyewaan, filter status DIAJUKAN, lalu catat total data. | Total data sesuai dengan jumlah DIAJUKAN pada dashboard, termasuk data di halaman lain. | <img src="screenshots/uji3-02-filter-diajukan.png.jpeg" width="300"> |
| 3 | Ulangi pemeriksaan untuk status DISETUJUI, BERJALAN, DIKEMBALIKAN, DITOLAK, dan DIBATALKAN. | Seluruh jumlah data sesuai dengan rekap dashboard. | <img src="screenshots/uji3-03-filter-lain.png.jpeg" width="300"> |
| 4 | Buka daftar penyewaan tanpa filter dan pindah ke halaman kedua atau ketiga. | Total seluruh data tetap sesuai dengan total pengajuan pada dashboard. | <img src="screenshots/uji3-04-halaman-lain.png.jpeg" width="300"> |
| 5 | Biarkan dashboard terbuka, kemudian ubah status penyewaan melalui tab lain. | Dashboard memperbarui data secara otomatis dalam interval sekitar tujuh detik. | Sebelum:<br><img src="screenshots/uji3-05-auto-refresh-sebelum.png.jpeg" width="300"><br>Sesudah:<br><img src="screenshots/uji3-06-auto-refresh-sesudah.png.jpeg" width="300"> |
| 6 | Bandingkan informasi stok per kategori pada dashboard dengan halaman kendaraan. | Stok total, stok tersedia, dan stok terpakai sesuai dengan data kendaraan. | <img src="screenshots/uji3-07-stok-kategori.png.jpeg" width="300"> |

Dashboard mengambil data agregasi dari seluruh record database melalui backend. Rekap status menggunakan pengelompokan berdasarkan status
