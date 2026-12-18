# Panduan Video Tutorial BayarKita (Maksimal 5 Menit)

Naskah ini disiapkan untuk video tutorial penggunaan aplikasi yang diunggah ke YouTube. Rekam layar desktop dalam keadaan aplikasi baru dibuka, lalu ikuti urutan di bawah. Total durasi target sekitar 4 menit 30 detik.

## Persiapan sebelum merekam

1. Buka `index.html` di Chrome, perbesar jendela sampai penuh.
2. Kalau riwayat sudah banyak, kosongkan dulu lewat menu Riwayat Transaksi, tombol Hapus Riwayat, supaya demo terlihat bersih.
3. Siapkan data demo ini: PLN `512345678901`, NIM `231011402243`, kode tagihan `986248962486438`, nomor HP `081234567890`.

## Naskah per bagian

### 0.00-0.30 Pembuka dan Dashboard

Tampilkan halaman Beranda.

Kalimat yang diucapkan: "Assalamualaikum, saya Muhammad Ridho Irfani, NIM 231011402243. Ini BayarKita, aplikasi web simulasi pembayaran tagihan dan isi pulsa untuk UAS Pemrograman Web 2. Karena NIM saya ganjil, fokus tampilannya di desktop. Di dashboard ada saldo simulasi, statistik pengeluaran, layanan cepat, transaksi terakhir, dan grafik pengeluaran per kategori."

Klik tombol Isi Saldo, pilih nominal, klik Isi Saldo Sekarang, tunjukkan struknya sebentar, lalu klik Selesai.

### 0.30-1.40 Bayar Tagihan PLN dengan Virtual Account

Klik menu Bayar Tagihan, kategori Listrik PLN sudah aktif. Ketik `512345678901`, klik Cek Tagihan. Tunggu loading selesai.

Kalimat yang diucapkan: "Saya cek tagihan PLN. Setelah loading, tampil nama pelanggan, alamat, tarif, periode, pemakaian, jatuh tempo, tagihan pokok, denda, dan total bayar."

Klik Lanjut ke Pembayaran. Klik Bayar Sekarang tanpa memilih metode untuk menunjukkan validasi error, lalu pilih Virtual Account, ganti bank ke Mandiri untuk menunjukkan nomor VA berubah, klik Salin.

Kalimat yang diucapkan: "Kalau metode belum dipilih, aplikasi menolak dan memberi pesan error. Ada tiga metode pembayaran: Virtual Account dengan pilihan bank dan nomor VA hasil generate, QRIS, dan bayar di teller atau kasir."

Klik Bayar Sekarang, tunggu proses, tunjukkan struk, sebutkan struk bisa dicetak, lalu klik Selesai. Tunjukkan status tagihan berubah menjadi Lunas dan tidak bisa dibayar lagi.

### 1.40-2.50 Biaya Kuliah / SPP, fitur unggulan

Klik menu Biaya Kuliah / SPP. Ketik NIM `231011402243`, klik Lihat Tagihan Semester.

Kalimat yang diucapkan: "Ini fitur unggulannya. Dari NIM tampil daftar delapan cicilan satu semester lengkap dengan status lunas dan belum lunas. Cicilan yang sudah lunas tidak bisa dipilih."

Centang Cicilan ke-3 dan Tagihan UTS, tunjukkan total berubah otomatis. Klik Lanjut ke Pembayaran, pilih QRIS, tunjukkan kode QR dan countdown lima menit.

Kalimat yang diucapkan: "Dua cicilan bisa dibayar sekaligus, totalnya terhitung otomatis. Kali ini saya bayar memakai QRIS, ada countdown lima menit dan kode baru bisa dibuat kalau kedaluwarsa."

Klik Bayar Sekarang, tunjukkan struk, klik Selesai, lalu tunjukkan status kedua cicilan berubah menjadi Lunas.

Lanjut ke kotak Cek per Kode Tagihan, ketik `986248962486438`, klik Lihat Detail Tagihan.

Kalimat yang diucapkan: "Tagihan juga bisa dicek per kode tagihan, lengkap dengan deskripsi, semester, dan statusnya."

### 2.50-3.40 Pulsa dan Paket Data

Klik menu Pulsa & Paket Data. Ketik `081234567890`, tunjukkan provider Telkomsel terdeteksi otomatis. Pilih nominal Rp50.000, tunjukkan ringkasan pembelian di kanan. Klik tab Paket Data sebentar untuk menunjukkan pilihan paket, lalu kembali ke tab Pulsa.

Kalimat yang diucapkan: "Provider terdeteksi otomatis dari awalan nomor HP. Ada pilihan nominal pulsa, nominal custom, dan paket data. Ringkasan pembelian selalu tampil sebelum membayar."

Klik Lanjut ke Pembayaran, pilih Bayar di Teller / Kasir, tunjukkan kode pembayaran dan daftar lokasi kantor. Klik Bayar Sekarang, tunjukkan struk, klik Selesai.

### 3.40-4.10 Riwayat Transaksi

Klik menu Riwayat Transaksi.

Kalimat yang diucapkan: "Semua transaksi tersimpan di localStorage, jadi tetap ada setelah halaman dimuat ulang. Riwayat bisa dicari, difilter per kategori, struknya bisa dibuka lagi, dan seluruh riwayat bisa dihapus dengan konfirmasi."

Ketik kata kunci pencarian, misalnya `SPP`, lalu hapus lagi. Klik Lihat Struk pada satu transaksi, tutup. Muat ulang halaman browser untuk membuktikan data tetap tersimpan.

### 4.10-4.40 Fitur tambahan dan penutup

Klik tombol mode gelap di kanan atas, tunjukkan dark mode, lalu kembalikan ke mode terang. Klik menu Profil & Bantuan sebentar. Kecilkan jendela browser atau tunjukkan mode responsif sebentar untuk membuktikan tampilan mobile tetap rapi dengan navigasi bawah.

Kalimat penutup: "Aplikasi ini dibangun dengan HTML, CSS, dan Vanilla JavaScript tanpa backend. Seluruh data adalah data dummy dan transaksi hanya simulasi. Terima kasih."

## Judul dan deskripsi YouTube yang disarankan

Judul: BayarKita - Aplikasi Pembayaran Tagihan & Pulsa | UAS Pemrograman Web 2 | Muhammad Ridho Irfani 231011402243

Deskripsi: Video tutorial penggunaan BayarKita, aplikasi web simulasi pembayaran tagihan multi-layanan (PLN, PDAM, Internet, Seminar), cicilan biaya kuliah/SPP berdasarkan NIM, dan pengisian pulsa/paket data. Dibangun dengan HTML, CSS, dan Vanilla JavaScript, data tersimpan di localStorage. Project UAS Pemrograman Web 2, Muhammad Ridho Irfani, NIM 231011402243, Universitas Pamulang.
