# Sumber Spesifikasi Kendaraan Seed

Spesifikasi diisi oleh `prisma/isi-spesifikasi.ts` (`npm run db:spesifikasi`)
berdasarkan **nama kendaraan**. Skrip hanya mengubah kolom spesifikasi; tidak
membuat atau menghapus data. Nilai yang tidak dapat dipastikan dari sumber resmi
dibiarkan `null` (tidak ditebak).

Kolom `kapasitasMesinCc` bertipe bilangan bulat, sehingga kapasitas resmi
berdesimal dibulatkan ke bilangan bulat terdekat. `tahunProduksi` mengacu pada
tahun generasi/model yang diwakili sumber foto seed.

| Kendaraan | Transmisi | Kapasitas | Kursi | Bahan bakar | Tahun | Sumber |
| --- | --- | --- | --- | --- | --- | --- |
| Honda Vario 160 (`Vario 160`) | MATIC | 157 cc (156,9 cc) | 2 | BENSIN | 2022 | https://www.astra-honda.com/article/ahm-hadirkan-skutik-premium-sporti-all-new-honda-vario-160 |
| Yamaha NMAX (`NMAX`) | MATIC | 155 cc (155,09 cc) | 2 | BENSIN | 2020 | https://www.yamaha-motor.co.id/product/all-new-nmax155-connected/ |
| Honda Scoopy (`Scoopy`) | MATIC | 110 cc (109,5 cc) | 2 | BENSIN | 2020 | https://otomotif.kompas.com/read/2020/12/20/090727015/kupas-fitur-andalan-honda-scoopy-2020 |
| Honda CB150R (`CB150R`) | MANUAL | 149 cc (149,16 cc) | 2 | BENSIN | 2016 | https://www.marketing-honda.com/motor/cb150r/ |
| Yamaha Vixion (`Vixion`) | MANUAL | 150 cc (149,8 cc) | 2 | BENSIN | `null` | https://www.yamaha-megautama.com/naked/all-new-vixion/ |
| Toyota Avanza (`Avanza`) | `null` | 1496 cc | 7 | BENSIN | 2022 | https://www.asrimotor.com/product/all-new-avanza/specification |
| Daihatsu Xenia (`Xenia`) | `null` | 1329 cc | 7 | BENSIN | 2022 | https://daihatsu.co.id/product/all-new-xenia/ |
| Suzuki Ertiga (`Ertiga`) | `null` | 1373 cc | 7 | BENSIN | 2013 | https://www.suzuki.co.id/flipbook/ertiga/Brochure-Ertiga.pdf |
| Toyota Innova (`Innova`) | MATIC | 1987 cc | 7 | BENSIN | 2022 | https://otomotif.kompas.com/read/2022/11/21/152126115/innova-zenix-pakai-platform-baru-ini-spesifikasi-lengkapnya |
| Toyota Rush (`Rush`) | `null` | 1496 cc | 7 | BENSIN | 2024 | https://pressroom.toyota.astra.co.id/improvement-pada-new-rush-gr-sport-toyota-memperkuat-image-sporty-tough-dan-fun-drive-sebagai |

## Catatan nilai `null`

- **Vixion — tahunProduksi**: sumber foto tidak menyebut tahun unit; generasi
  Vixion/FZ150i yang difoto tidak dapat dipastikan, jadi dibiarkan kosong.
- **Avanza, Xenia, Ertiga, Rush — transmisi**: masing-masing tersedia dalam
  pilihan manual dan otomatis (CVT/A/T), sedangkan tipe unit seed tidak
  diketahui. Transmisi dibiarkan kosong agar tidak menebak.
- **Innova** memakai data Innova Zenix (generasi yang difoto): seluruh tipe
  memakai CVT dan mesin bensin 2.0 L (1.987 cc).
- Semua kendaraan seed berbahan bakar bensin sesuai sumber resmi masing-masing.
- Jumlah kursi motor = 2 (pengendara + penumpang); MPV/SUV = 7 penumpang.
