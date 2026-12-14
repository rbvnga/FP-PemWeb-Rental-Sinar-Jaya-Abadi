
# Aplikasi Rental Sinar Jaya Abadi

**Mata Kuliah:** Pemrograman Web   
**Program Studi:** Teknologi Informasi

| Nama                          | NRP        |
| ----------------------------- | ---------- |
| Revalinda Bunga Nayla Laksono | 5027251011 |
| Dea Chrisna Butarbutar        | 5027251035 |
| Nathania Tiara Wahyudi        | 5027251089 |
| Dian Hanna Simanjuntak        | 5027251116 |


# BAB I. PENDAHULUAN

## 1.1 Latar Belakang

Usaha penyewaan kendaraan merupakan salah satu layanan yang mendukung kebutuhan mobilitas masyarakat. Berdasarkan klasifikasi BPS, aktivitas penyewaan mobil dan kendaraan sejenis termasuk dalam KBLI 77100. Namun, bisnis rental mobil juga memiliki risiko operasional, seperti kasus penggelapan kendaraan rental yang diungkap Polda Bali pada April 2023, dengan 13 laporan polisi yang terdiri atas 12 laporan dugaan penggelapan mobil rental dan satu laporan pemalsuan dokumen.

Permasalahan tersebut menunjukkan pentingnya pengelolaan data kendaraan, pelanggan, transaksi, dan riwayat penyewaan secara terstruktur. Oleh karena itu, dikembangkan aplikasi Rental Sinar Jaya Abadi melalui pengelolaan data kendaraan, pelanggan, pemesanan, pembayaran, serta status penyewaan. Dengan adanya aplikasi ini, proses administrasi diharapkan menjadi lebih terorganisasi, transparan, dan mudah dipantau oleh admin maupun pelanggan.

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
- Menambah, melihat, mengubah, dan menonaktifkan data kendaraan sesuai aturan aplikasi.
- Mengelola data pelanggan.
- Melihat seluruh pengajuan penyewaan.
- Menyetujui atau menolak pengajuan.
- Melakukan serah terima kendaraan.
- Memproses pengembalian kendaraan dan denda.
- Memantau dashboard.

### B. Pelanggan

Pelanggan menggunakan aplikasi untuk:

- Membuat akun dan login.
- Melihat daftar serta detail kendaraan.
- Mengajukan penyewaan kendaraan.
- Melihat status pengajuan miliknya.
- Membatalkan pengajuan selama status masih **DIAJUKAN**.

## 2.2 Permasalahan dan Solusi

| Permasalahan | Solusi yang disediakan aplikasi |
|---|---|
| Informasi kendaraan dan stok sulit dipantau | Data kendaraan dan stok dikelola melalui database |
| Risiko pengajuan melebihi stok | Backend memeriksa stok sebelum persetujuan |
| Risiko stok berkurang dua kali | Backend memeriksa status sebelum menjalankan aksi |
| Perubahan status tidak tercatat | Setiap perubahan status dicatat dalam log |
| Perhitungan biaya dan denda manual | Biaya dan denda dihitung berdasarkan aturan backend |
| Pemantauan operasional membutuhkan rekap manual | Dashboard menyajikan ringkasan data |

## 2.3 Alur Proses Bisnis

Alur utama penyewaan kendaraan adalah sebagai berikut:
```mermaid
flowchart TD
    A([Mulai]) --> B[Pelanggan Login]
    B --> C[Melihat Kendaraan Tersedia]
    C --> D[Memilih Tanggal Sewa,<br/>Kendaraan, dan Jumlah]
    D --> E[Sistem Validasi Pengajuan<br/>dan Hitung Total Biaya]
    E --> F[Simpan Pengajuan<br/>Status: DIAJUKAN]
    F --> G[Admin Memeriksa Pengajuan]
    G --> H{Pengajuan Disetujui?}

    H -- Tidak --> I[Status: DITOLAK<br/>Catat Alasan Penolakan]
    I --> Z([Selesai])

    H -- Ya --> J{Stok Semua<br/>Kendaraan Cukup?}
    J -- Tidak --> I
    J -- Ya --> K[Kurangi Stok Kendaraan]
    K --> L[Status: DISETUJUI]
    L --> M[Admin Melakukan Serah Terima]
    M --> N[Status: BERJALAN]
    N --> O[Admin Memproses Pengembalian]
    O --> P[Hitung Denda Jika Terlambat]
    P --> Q[Tambahkan Kembali Stok]
    Q --> R[Status: DIKEMBALIKAN]
    R --> Z
```

1. Pelanggan login ke aplikasi.
2. Pelanggan melihat kendaraan yang tersedia.
3. Pelanggan mengisi tanggal sewa dan memilih satu atau beberapa kendaraan beserta jumlahnya.
4. Sistem memvalidasi pengajuan dan menghitung total biaya di backend.
5. Pengajuan disimpan dengan status **DIAJUKAN**.
6. Admin memeriksa pengajuan.
7. Jika disetujui, sistem memeriksa stok seluruh kendaraan. Jika stok mencukupi, status berubah menjadi **DISETUJUI** dan stok berkurang.
8. Jika ditolak, status berubah menjadi **DITOLAK** dan alasan penolakan dicatat.
9. Untuk pengajuan yang disetujui, admin melakukan serah terima sehingga status menjadi **BERJALAN**.
10. Setelah kendaraan dikembalikan, admin memproses pengembalian. Sistem menghitung denda jika terlambat, menambah stok, dan mengubah status menjadi **DIKEMBALIKAN**.

## 2.4 Diagram Status Penyewaan

```mermaid
flowchart TD
    A[DIAJUKAN] -->|Setujui| B[DISETUJUI]
    A -->|Tolak| C[DITOLAK]
    A -->|Batal| D[DIBATALKAN]
    B -->|Serah terima| E[BERJALAN]
    B -->|Batal; stok dikembalikan| D
    E -->|Kembalikan; hitung denda dan tambah stok| F[DIKEMBALIKAN]
```

Status **DIKEMBALIKAN**, **DITOLAK**, dan **DIBATALKAN** merupakan status akhir. Perpindahan status yang tidak sesuai alur harus ditolak oleh backend.

# BAB III. PERANCANGAN SISTEM
## 3.1 Arsitektur Aplikasi
![alt text](assets/arsitektur-aplikasi.png)


## 3.2 Perancangan Database

[ISI ERD FIX]

### Relasi antartabel

- User memiliki relasi satu-ke-satu opsional dengan Pelanggan.
- Kategori memiliki banyak Kendaraan.
- Pelanggan dapat memiliki banyak Penyewaan.
- Penyewaan memiliki satu atau lebih DetailPenyewaan.
- Kendaraan dapat muncul pada banyak DetailPenyewaan.
- Penyewaan memiliki banyak LogStatus.
- User dapat membuat banyak LogStatus.

# BAB IV. PENGUJIAN

# BAB V. KONTRIBUSI ANGGOTA 
## 4 Peta Fitur dan Penanggung Jawab

### 4.1 Fitur Utama

| Fitur | Backend | Frontend |
|---|---|---|
| Autentikasi: login dan `/auth/me` | Dian (116) | Reva (011) |
| Autentikasi: daftar akun | Reva (011) | Reva (011) |
| Kategori | Dian (116) | Dian (116) |
| Kendaraan | Dian (116) | Nathania (089) |
| Pelanggan | Dian (116) | Dian (116) |
| Form pengajuan sewa | Dea (035) | Reva (011) |
| Daftar penyewaan | Dea (035) | Reva (011) |
| Detail penyewaan dan aksi status | Dea (035) | Dea (035) |
| Dashboard monitoring | Nathania (089) | Nathania (089) |

## 4.2 Ringkasan Tanggung Jawab

- Dea (035)  : Aturan penyewaan, transaksi, perubahan status, dan CRUD penyewaan
- Dian (116) : Database, autentikasi backend, kategori, kendaraan, dan pelanggan
- Reva (011) : Fondasi frontend, token login, login, daftar akun, dan form penyewaan
- Nathania (089) : Dashboard monitoring, agregasi data, auto-refresh, komponen bersama, dan halaman kendaraan
