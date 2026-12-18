/* ============================================================
   BayarKita - Data Simulasi (Dummy)
   Project UAS Pemrograman Web 2
   Seluruh data di bawah ini adalah data karangan untuk keperluan
   simulasi frontend. Tidak terhubung ke server atau database nyata.
   ============================================================ */

const BILL_DATA = {
  pln: {
    label: "Listrik PLN",
    short: "PLN",
    inputLabel: "Nomor Pelanggan / ID Pelanggan",
    placeholder: "Contoh: 512345678901",
    hint: "Masukkan 12 digit ID pelanggan PLN.",
    items: {
      "512345678901": { name: "Muhammad Ridho Irfani", address: "Pademangan Barat, Jakarta Utara", tariff: "R1 / 900 VA", period: "Desember 2026", usage: "148 kWh", amount: 232400, fine: 0, due: "20 Desember 2026" },
      "512345678902": { name: "Siti Rahmawati", address: "Cengkareng, Jakarta Barat", tariff: "R1 / 1300 VA", period: "Desember 2026", usage: "211 kWh", amount: 318750, fine: 3000, due: "20 Desember 2026" },
      "512345678903": { name: "Budi Santoso", address: "Bekasi Timur, Kota Bekasi", tariff: "R2 / 2200 VA", period: "Desember 2026", usage: "342 kWh", amount: 512900, fine: 0, due: "20 Desember 2026" },
      "512345678904": { name: "Dewi Lestari", address: "Depok, Jawa Barat", tariff: "R1 / 900 VA", period: "Desember 2026", usage: "96 kWh", amount: 145600, fine: 0, due: "20 Desember 2026" },
      "512345678905": { name: "Agus Wijaya", address: "Tangerang Selatan, Banten", tariff: "B1 / 5500 VA", period: "Desember 2026", usage: "689 kWh", amount: 1048300, fine: 25000, due: "20 Desember 2026" }
    }
  },
  pdam: {
    label: "Air PDAM",
    short: "PDAM",
    inputLabel: "Nomor Pelanggan PDAM",
    placeholder: "Contoh: 8801234567",
    hint: "Masukkan 10 digit nomor pelanggan PDAM.",
    items: {
      "8801234567": { name: "Muhammad Ridho Irfani", address: "Pademangan Barat, Jakarta Utara", tariff: "Rumah Tangga A", period: "November 2026", usage: "14 m3", amount: 86400, fine: 0, due: "25 Desember 2026" },
      "8801234568": { name: "Rina Amelia", address: "Kelapa Gading, Jakarta Utara", tariff: "Rumah Tangga B", period: "November 2026", usage: "21 m3", amount: 132750, fine: 5000, due: "25 Desember 2026" },
      "8801234569": { name: "Joko Prasetyo", address: "Cikarang, Kabupaten Bekasi", tariff: "Rumah Tangga A", period: "November 2026", usage: "11 m3", amount: 67900, fine: 0, due: "25 Desember 2026" }
    }
  },
  internet: {
    label: "Internet & TV Kabel",
    short: "Internet",
    inputLabel: "ID Pelanggan Internet",
    placeholder: "Contoh: 1209876543",
    hint: "Masukkan 10 digit ID pelanggan internet.",
    items: {
      "1209876543": { name: "Muhammad Ridho Irfani", address: "Pademangan Barat, Jakarta Utara", tariff: "Paket Fiber 50 Mbps", period: "Desember 2026", usage: "Unlimited", amount: 299000, fine: 0, due: "15 Desember 2026" },
      "1209876544": { name: "Putri Maharani", address: "Tebet, Jakarta Selatan", tariff: "Paket Fiber 100 Mbps", period: "Desember 2026", usage: "Unlimited", amount: 449000, fine: 10000, due: "15 Desember 2026" },
      "1209876545": { name: "Rudi Hartono", address: "Bogor, Jawa Barat", tariff: "Paket Fiber 30 Mbps", period: "Desember 2026", usage: "Unlimited", amount: 219000, fine: 0, due: "15 Desember 2026" }
    }
  },
  seminar: {
    label: "Seminar / Event",
    short: "Seminar",
    inputLabel: "Kode Referensi Pendaftaran",
    placeholder: "Contoh: SEM2026001",
    hint: "Kode referensi 8 sampai 12 karakter huruf dan angka.",
    items: {
      "SEM2026001": { name: "Muhammad Ridho Irfani", address: "Seminar Nasional Teknologi Informasi 2026", tariff: "Tiket Mahasiswa", period: "28 Desember 2026", usage: "1 peserta", amount: 75000, fine: 0, due: "24 Desember 2026" },
      "SEM2026002": { name: "Nadia Prameswari", address: "Workshop UI/UX Design 2026", tariff: "Tiket Umum", period: "10 Januari 2027", usage: "1 peserta", amount: 150000, fine: 0, due: "5 Januari 2027" },
      "EVT2026A01": { name: "Fajar Ramadhan", address: "Konferensi Keamanan Siber 2026", tariff: "Tiket Early Bird", period: "17 Januari 2027", usage: "1 peserta", amount: 200000, fine: 0, due: "12 Januari 2027" }
    }
  }
};

/* Data cicilan biaya kuliah per NIM.
   status awal: "paid" = Lunas, "unpaid" = Belum Lunas.
   Perubahan status setelah pembayaran disimpan di localStorage. */
const SPP_DATA = {
  "231011402243": {
    name: "Muhammad Ridho Irfani",
    major: "Teknik Informatika",
    semester: "Semester 7 - Ganjil 2026/2027",
    items: [
      { id: "spp1", code: "986248962486431", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-1", amount: 850000, status: "paid" },
      { id: "spp2", code: "986248962486432", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-2", amount: 850000, status: "paid" },
      { id: "spp3", code: "986248962486433", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-3", amount: 850000, status: "unpaid" },
      { id: "spp4", code: "986248962486434", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-4", amount: 850000, status: "unpaid" },
      { id: "uts", code: "986248962486438", desc: "Tagihan UTS Semester Ganjil 2026/2027", amount: 300000, status: "unpaid" },
      { id: "uas", code: "986248962486439", desc: "Tagihan UAS Semester Ganjil 2026/2027", amount: 300000, status: "unpaid" },
      { id: "praktikum", code: "986248962486440", desc: "Biaya Praktikum Pemrograman Web 2", amount: 250000, status: "unpaid" },
      { id: "kemahasiswaan", code: "986248962486441", desc: "Iuran Kemahasiswaan Semester Ganjil 2026/2027", amount: 100000, status: "paid" }
    ]
  },
  "231011400001": {
    name: "Andi Pratama",
    major: "Teknik Informatika",
    semester: "Semester 7 - Ganjil 2026/2027",
    items: [
      { id: "spp1", code: "986248962486501", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-1", amount: 850000, status: "paid" },
      { id: "spp2", code: "986248962486502", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-2", amount: 850000, status: "unpaid" },
      { id: "spp3", code: "986248962486503", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-3", amount: 850000, status: "unpaid" },
      { id: "spp4", code: "986248962486504", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-4", amount: 850000, status: "unpaid" },
      { id: "uts", code: "986248962486508", desc: "Tagihan UTS Semester Ganjil 2026/2027", amount: 300000, status: "paid" },
      { id: "uas", code: "986248962486509", desc: "Tagihan UAS Semester Ganjil 2026/2027", amount: 300000, status: "unpaid" },
      { id: "praktikum", code: "986248962486510", desc: "Biaya Praktikum Pemrograman Web 2", amount: 250000, status: "unpaid" },
      { id: "kemahasiswaan", code: "986248962486511", desc: "Iuran Kemahasiswaan Semester Ganjil 2026/2027", amount: 100000, status: "unpaid" }
    ]
  },
  "231011400002": {
    name: "Sari Wulandari",
    major: "Sistem Informasi",
    semester: "Semester 5 - Ganjil 2026/2027",
    items: [
      { id: "spp1", code: "986248962486601", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-1", amount: 800000, status: "paid" },
      { id: "spp2", code: "986248962486602", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-2", amount: 800000, status: "paid" },
      { id: "spp3", code: "986248962486603", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-3", amount: 800000, status: "paid" },
      { id: "spp4", code: "986248962486604", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-4", amount: 800000, status: "unpaid" },
      { id: "uts", code: "986248962486608", desc: "Tagihan UTS Semester Ganjil 2026/2027", amount: 300000, status: "paid" },
      { id: "uas", code: "986248962486609", desc: "Tagihan UAS Semester Ganjil 2026/2027", amount: 300000, status: "unpaid" },
      { id: "praktikum", code: "986248962486610", desc: "Biaya Praktikum Basis Data", amount: 250000, status: "unpaid" },
      { id: "kemahasiswaan", code: "986248962486611", desc: "Iuran Kemahasiswaan Semester Ganjil 2026/2027", amount: 100000, status: "paid" }
    ]
  }
};

/* Provider pulsa dan pemetaan prefix nomor HP.
   Prefix dicek dari 4 digit pertama nomor tujuan. */
const PROVIDERS = [
  { id: "telkomsel", name: "Telkomsel", color: "#e4002b", prefixes: ["0811", "0812", "0813", "0821", "0822", "0823", "0851", "0852", "0853"] },
  { id: "xl", name: "XL Axiata", color: "#003da5", prefixes: ["0817", "0818", "0819", "0859", "0877", "0878"] },
  { id: "indosat", name: "Indosat Ooredoo", color: "#f2a900", prefixes: ["0814", "0815", "0816", "0855", "0856", "0857", "0858"] },
  { id: "tri", name: "Tri (3)", color: "#5b2d8e", prefixes: ["0895", "0896", "0897", "0898", "0899"] },
  { id: "smartfren", name: "Smartfren", color: "#d22630", prefixes: ["0881", "0882", "0883", "0884", "0885", "0886", "0887", "0888", "0889"] },
  { id: "axis", name: "Axis", color: "#6c1d8f", prefixes: ["0831", "0832", "0833", "0838"] }
];

const PULSA_NOMINALS = [10000, 25000, 50000, 100000, 200000];
const PULSA_ADMIN_FEE = 1500;

const DATA_PACKAGES = [
  { id: "pkg1", name: "Kuota Utama 5 GB", detail: "Berlaku 30 hari, semua jaringan", price: 35000 },
  { id: "pkg2", name: "Kuota Utama 12 GB", detail: "Berlaku 30 hari, semua jaringan", price: 65000 },
  { id: "pkg3", name: "Kuota Utama 25 GB", detail: "Berlaku 30 hari + bonus malam 10 GB", price: 110000 },
  { id: "pkg4", name: "Kuota Utama 50 GB", detail: "Berlaku 30 hari + bonus malam 20 GB", price: 175000 }
];

const BANKS = [
  { id: "bca", name: "BCA", code: "3901" },
  { id: "bni", name: "BNI", code: "8808" },
  { id: "mandiri", name: "Mandiri", code: "89508" },
  { id: "bri", name: "BRI", code: "26215" }
];

const TELLER_LOCATIONS = [
  { name: "Kantor BayarKita Jakarta Utara", address: "Jl. Danau Sunter Utara No. 12, Sunter Agung, Jakarta Utara", hours: "Senin - Sabtu, 08.00 - 17.00 WIB" },
  { name: "Kantor BayarKita Jakarta Pusat", address: "Jl. Kramat Raya No. 88, Senen, Jakarta Pusat", hours: "Senin - Sabtu, 08.00 - 17.00 WIB" },
  { name: "Loket Kampus Universitas Pamulang", address: "Jl. Surya Kencana No. 1, Pamulang, Tangerang Selatan", hours: "Senin - Jumat, 09.00 - 15.00 WIB" }
];
