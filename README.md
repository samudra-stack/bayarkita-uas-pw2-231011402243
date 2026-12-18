# BayarKita - Aplikasi Web Pembayaran Tagihan Multi-Layanan & Pengisian Pulsa

Project UAS Mata Kuliah Pemrograman Web 2 (Frontend Development / View Layer)

| Keterangan | Detail |
| --- | --- |
| Nama mahasiswa | Muhammad Ridho Irfani |
| NIM | 231011402243 |
| Fokus tampilan | Desktop (NIM ganjil), tetap responsif di tablet dan mobile |
| Jenis aplikasi | Simulasi frontend, tanpa backend dan tanpa uang sungguhan |

BayarKita adalah aplikasi web yang mensimulasikan proses pembayaran tagihan rutin masyarakat Indonesia dan pengisian pulsa/paket data, mirip alur pada Tokopedia, DANA, dan PLN Mobile. Seluruh data tagihan adalah data dummy yang di-hardcode di JavaScript, sedangkan riwayat transaksi, status lunas, saldo, profil, dan tema disimpan di `localStorage` browser.

## Cara Menjalankan

Tidak perlu instalasi dan tidak perlu server.

1. Ekstrak folder project ini.
2. Buka file `index.html` dengan browser (Chrome, Edge, atau Firefox).
3. Aplikasi langsung bisa digunakan sepenuhnya offline, tanpa koneksi internet dan tanpa CDN.

Alternatif untuk pengembangan: jalankan Live Server di VS Code pada file `index.html`.

## Fitur yang Diimplementasikan

### Halaman utama (SPA, pindah menu tanpa reload)

1. **Dashboard / Beranda** - saldo simulasi yang bisa diisi (top up), statistik pengeluaran bulan ini, sisa tagihan SPP, banner promo, tombol layanan cepat, transaksi terakhir, dan grafik pengeluaran per kategori.
2. **Bayar Tagihan** - kategori Listrik PLN, Air PDAM, Internet & TV Kabel, dan Seminar/Event. Input nomor pelanggan, validasi format, loading saat cek tagihan, lalu tampil nama pelanggan, alamat, tarif, periode, pemakaian, jatuh tempo, tagihan pokok, denda, dan total bayar.
3. **Biaya Kuliah / SPP** - input NIM 12 digit untuk melihat daftar 8 cicilan satu semester (deskripsi, jumlah, status Lunas/Belum Lunas, checkbox). Beberapa cicilan bisa dipilih sekaligus dan totalnya terhitung otomatis. Ada juga pencarian detail per kode tagihan 15 digit, contoh `986248962486438` untuk tagihan UTS.
4. **Isi Pulsa & Paket Data** - 6 provider (Telkomsel, XL Axiata, Indosat Ooredoo, Tri, Smartfren, Axis) dengan deteksi provider otomatis dari prefix nomor HP, nominal pulsa Rp10.000 sampai Rp200.000 plus nominal custom, pilihan paket data, dan ringkasan pembelian sebelum bayar.
5. **Riwayat Transaksi** - tabel histori dari `localStorage` lengkap dengan pencarian, filter kategori, tombol lihat struk, dan tombol hapus riwayat.
6. **Profil & Bantuan** - profil pengguna simulasi (fake login) dan halaman FAQ.

### Metode pembayaran (wajib 3 metode, tersedia di semua layanan)

- **Virtual Account** - pilihan bank BCA, BNI, Mandiri, BRI, nomor VA unik hasil generate, tombol salin, dan instruksi transfer.
- **QRIS** - kode QR simulasi dengan countdown timer 5 menit dan tombol buat kode baru setelah kedaluwarsa.
- **Bayar di Teller / Kasir** - kode pembayaran unik, tombol salin, dan daftar lokasi kantor beserta jam layanan.

### Alur dan pengalaman pengguna

- Alur lengkap: input, validasi, preview detail, konfirmasi metode, proses bayar, struk.
- Validasi form real-time dan saat submit dengan pesan error spesifik (nomor pelanggan 8-12 digit, kode seminar alfanumerik, NIM 12 digit, kode tagihan 15 digit, nomor HP 10-13 digit diawali 08).
- Loading state berupa spinner dan skeleton screen, simulasi panggilan API memakai `setTimeout` 900-1400 ms.
- Toast notification untuk sukses, error, dan info.
- Modal pembayaran dan modal struk, struk bisa dicetak memakai `window.print()` dengan CSS print khusus struk.
- Tagihan yang sudah lunas tidak bisa dibayar lagi, statusnya persisten di `localStorage`.
- Kasus pinggiran ditangani: NIM tidak terdaftar, nomor pelanggan tidak ditemukan, nomor HP tidak valid, klik bayar tanpa memilih metode, QRIS kedaluwarsa, dan hapus riwayat dengan konfirmasi.
- Dark/light mode toggle yang tersimpan di `localStorage`.
- Aksesibilitas: HTML semantik, label form, `aria-label`, `aria-live` untuk toast, navigasi keyboard, fokus terlihat, dan skip link.
- Desain responsif dengan CSS Grid, Flexbox, dan media query. Tampilan desktop memakai sidebar dan layout multi kolom, tampilan mobile memakai navigasi bawah.

## Data Demo untuk Pengujian

Setiap halaman juga menyediakan daftar nomor demo yang bisa diklik untuk mengisi form otomatis.

### Tagihan umum

| Kategori | Nomor demo | Nama pelanggan |
| --- | --- | --- |
| PLN | `512345678901` | Muhammad Ridho Irfani |
| PLN | `512345678902` | Siti Rahmawati (ada denda Rp3.000) |
| PDAM | `8801234567` | Muhammad Ridho Irfani |
| Internet | `1209876543` | Muhammad Ridho Irfani |
| Seminar | `SEM2026001` | Muhammad Ridho Irfani |

Total data dummy: 5 nomor PLN, 3 nomor PDAM, 3 nomor Internet, 3 kode Seminar.

### Biaya kuliah / SPP

| NIM | Nama mahasiswa | Keterangan |
| --- | --- | --- |
| `231011402243` | Muhammad Ridho Irfani | 8 tagihan, 3 lunas dan 5 belum lunas |
| `231011400001` | Andi Pratama | 8 tagihan |
| `231011400002` | Sari Wulandari | 8 tagihan |

Contoh kode tagihan: `986248962486438` (tagihan UTS atas NIM 231011402243).

### Pulsa

Contoh nomor `081234567890` terdeteksi otomatis sebagai Telkomsel. Prefix lain yang dikenali antara lain 0857 (Indosat), 0878 (XL), 0896 (Tri), 0888 (Smartfren), dan 0838 (Axis).

## Teknologi

- HTML5 semantik
- CSS3 murni: Custom Properties, Flexbox, Grid, media query, animasi, dan print stylesheet
- Vanilla JavaScript ES6+: DOM manipulation, event handling, template literals, state management, dan `localStorage`
- Tanpa CDN dan tanpa library eksternal, aplikasi berjalan sepenuhnya offline
- Ikon SVG inline, tanpa library ikon eksternal

## Struktur Folder

```text
uas-pemrograman-web-2-bayarkita/
|-- index.html                  Halaman utama (semua section SPA)
|-- css/
|   `-- style.css               Seluruh styling dan responsif
|-- js/
|   |-- data.js                 Data dummy: tagihan, SPP, provider, bank
|   `-- app.js                  Logika aplikasi dan pengelolaan state
|-- screenshots/
|   |-- desktop.png             Tampilan desktop
|   `-- mobile.png              Tampilan mobile
|-- PANDUAN-DEMO-VIDEO.md       Naskah video tutorial maksimal 5 menit
`-- README.md                   Dokumentasi ini
```

## Screenshot

### Tampilan Desktop

![Tampilan desktop BayarKita](screenshots/desktop.png)

### Tampilan Mobile

![Tampilan mobile BayarKita](screenshots/mobile.png)

## Catatan

- Aplikasi ini murni simulasi untuk keperluan akademik. Nomor Virtual Account, kode QRIS, dan kode pembayaran teller adalah hasil generate acak di sisi klien dan tidak terhubung ke bank atau penyedia layanan mana pun.
- Data yang tersimpan di `localStorage` hanya ada di browser yang digunakan. Menghapus data situs di browser akan mengembalikan aplikasi ke kondisi awal.
