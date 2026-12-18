/* ============================================================
   BayarKita - Logika Aplikasi (Vanilla JavaScript ES6+)
   Project UAS Pemrograman Web 2

   Alur utama setiap transaksi:
   input -> validasi -> loading cek -> preview detail ->
   pilih metode pembayaran -> proses bayar -> struk ->
   tersimpan ke riwayat (localStorage)
   ============================================================ */

"use strict";

/* ---------- Helper DOM ---------- */
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const formatRupiah = (value) =>
  "Rp" + Number(value || 0).toLocaleString("id-ID");

const formatDate = (iso) =>
  new Date(iso).toLocaleString("id-ID", {
    day: "numeric", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit"
  }).replace(".", ":") + " WIB";

const escapeHtml = (text) =>
  String(text ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));

const onlyDigits = (text) => String(text || "").replace(/\D/g, "");

/* ---------- Penyimpanan localStorage ---------- */
const STORAGE_KEYS = {
  transactions: "bayarkita_transactions",
  paidBills: "bayarkita_paid_bills",
  sppPaid: "bayarkita_spp_paid",
  balance: "bayarkita_balance",
  profile: "bayarkita_profile",
  theme: "bayarkita_theme",
  seeded: "bayarkita_seeded"
};

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
const saveJSON = (key, value) => localStorage.setItem(key, JSON.stringify(value));

/* ---------- State aplikasi ---------- */
const state = {
  billCategory: "pln",
  currentBill: null,
  sppNim: null,
  sppSelected: new Set(),
  pulsaMode: "pulsa",
  providerId: null,
  pulsaNominal: null,
  packageId: null,
  checkout: null,
  selectedMethod: null,
  selectedBank: "bca",
  vaNumber: "",
  tellerCode: "",
  qrisTimer: null,
  qrisSecondsLeft: 300,
  transactions: loadJSON(STORAGE_KEYS.transactions, []),
  paidBills: new Set(loadJSON(STORAGE_KEYS.paidBills, [])),
  sppPaid: loadJSON(STORAGE_KEYS.sppPaid, {}),
  balance: loadJSON(STORAGE_KEYS.balance, 2500000),
  profile: loadJSON(STORAGE_KEYS.profile, {
    name: "Muhammad Ridho Irfani",
    email: "ridhoirfan115@gmail.com"
  })
};

/* Data riwayat contoh saat aplikasi pertama kali dibuka,
   supaya dashboard dan riwayat tidak kosong saat demo. */
function seedTransactions() {
  if (localStorage.getItem(STORAGE_KEYS.seeded)) return;
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  state.transactions = [
    {
      id: "BKSEED0003", date: new Date(now - 1 * day).toISOString(),
      category: "Pulsa & Paket", service: "Pulsa Telkomsel 50.000",
      target: "081234567890", method: "QRIS", amount: 51500, status: "Berhasil",
      details: [["Nomor Tujuan", "081234567890"], ["Provider", "Telkomsel"], ["Nominal", "Rp50.000"], ["Biaya Admin", "Rp1.500"]]
    },
    {
      id: "BKSEED0002", date: new Date(now - 3 * day).toISOString(),
      category: "Tagihan", service: "Internet & TV Kabel",
      target: "1209876543", method: "Virtual Account BCA", amount: 299000, status: "Berhasil",
      details: [["Nama Pelanggan", "Muhammad Ridho Irfani"], ["ID Pelanggan", "1209876543"], ["Periode", "Desember 2026"]]
    },
    {
      id: "BKSEED0001", date: new Date(now - 6 * day).toISOString(),
      category: "Biaya Kuliah", service: "SPP Cicilan ke-2",
      target: "231011402243", method: "Virtual Account Mandiri", amount: 850000, status: "Berhasil",
      details: [["Nama Mahasiswa", "Muhammad Ridho Irfani"], ["NIM", "231011402243"], ["Deskripsi", "SPP Semester Ganjil 2026/2027 - Cicilan ke-2"]]
    }
  ];
  saveJSON(STORAGE_KEYS.transactions, state.transactions);
  localStorage.setItem(STORAGE_KEYS.seeded, "1");
}

/* ---------- Toast notification ---------- */
function showToast(title, message, type = "success") {
  const icons = { success: "#i-check", error: "#i-x", info: "#i-shield" };
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span class="toast-icon"><svg><use href="${icons[type] || icons.info}"/></svg></span>
    <div><strong>${escapeHtml(title)}</strong><span>${escapeHtml(message)}</span></div>`;
  $("#toast-root").appendChild(toast);
  setTimeout(() => {
    toast.classList.add("is-leaving");
    setTimeout(() => toast.remove(), 320);
  }, 3800);
}

/* ---------- Navigasi SPA ---------- */
const PAGE_TITLES = {
  dashboard: ["Beranda", "Selamat datang kembali di BayarKita"],
  tagihan: ["Bayar Tagihan", "Listrik, air, internet, dan seminar dalam satu tempat"],
  spp: ["Biaya Kuliah / SPP", "Cek dan bayar cicilan semester berdasarkan NIM"],
  pulsa: ["Pulsa & Paket Data", "Pengisian cepat untuk semua provider"],
  riwayat: ["Riwayat Transaksi", "Semua pembayaran yang tersimpan di browser kamu"],
  profil: ["Profil & Bantuan", "Kelola profil simulasi dan lihat FAQ"]
};

function showSection(section) {
  $$(".page").forEach((page) => page.classList.toggle("is-active", page.id === `page-${section}`));
  $$(".nav-item, .mobile-nav-item").forEach((item) => {
    const active = item.dataset.section === section;
    item.classList.toggle("is-active", active);
    if (active) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  });
  const [title, subtitle] = PAGE_TITLES[section] || PAGE_TITLES.dashboard;
  $("#page-title").textContent = title;
  $("#page-subtitle").textContent = subtitle;
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (section === "dashboard") renderDashboard();
  if (section === "riwayat") renderHistory();
}

/* ---------- Dashboard ---------- */
const CATEGORY_ICONS = {
  "Tagihan": ["#i-receipt", "tone-amber"],
  "Biaya Kuliah": ["#i-grad", "tone-teal"],
  "Pulsa & Paket": ["#i-phone", "tone-green"],
  "Saldo": ["#i-wallet", "tone-blue"]
};

function sppRemaining(nim) {
  const student = SPP_DATA[nim];
  if (!student) return 0;
  return student.items
    .filter((item) => getSppStatus(nim, item) === "unpaid")
    .reduce((sum, item) => sum + item.amount, 0);
}

function renderDashboard() {
  $("#balance-amount").textContent = formatRupiah(state.balance);

  const now = new Date();
  const spendingThisMonth = state.transactions
    .filter((tx) => {
      const date = new Date(tx.date);
      return tx.category !== "Saldo" &&
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear();
    })
    .reduce((sum, tx) => sum + tx.amount, 0);
  $("#stat-spending").textContent = formatRupiah(spendingThisMonth);
  $("#stat-count").textContent = `${state.transactions.length} transaksi`;
  $("#stat-spp").textContent = formatRupiah(sppRemaining("231011402243"));

  const recent = state.transactions.slice(0, 5);
  $("#recent-transactions").innerHTML = recent.length
    ? recent.map((tx) => {
        const [icon, tone] = CATEGORY_ICONS[tx.category] || CATEGORY_ICONS.Tagihan;
        return `
          <button class="recent-item" data-receipt="${tx.id}">
            <span class="recent-icon ${tone}"><svg><use href="${icon}"/></svg></span>
            <span class="recent-main">
              <strong>${escapeHtml(tx.service)}</strong>
              <small>${formatDate(tx.date)} - ${escapeHtml(tx.method)}</small>
            </span>
            <span class="recent-amount">${tx.category === "Saldo" ? "+" : "-"}${formatRupiah(tx.amount)}</span>
          </button>`;
      }).join("")
    : `<div class="empty-state"><h3>Belum ada transaksi</h3><p>Transaksi pertamamu akan tampil di sini.</p></div>`;

  const totals = {};
  state.transactions
    .filter((tx) => tx.category !== "Saldo")
    .forEach((tx) => { totals[tx.category] = (totals[tx.category] || 0) + tx.amount; });
  const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  const max = entries.length ? entries[0][1] : 1;
  $("#spending-chart").innerHTML = entries.length
    ? entries.map(([category, total]) => `
        <div class="chart-row">
          <div class="chart-label"><strong>${escapeHtml(category)}</strong><span>${formatRupiah(total)}</span></div>
          <div class="chart-track"><div class="chart-bar" style="width:${Math.max(6, Math.round(total / max * 100))}%"></div></div>
        </div>`).join("")
    : `<div class="empty-state"><h3>Belum ada pengeluaran</h3><p>Grafik pengeluaran akan tampil setelah ada transaksi.</p></div>`;
}

/* ---------- Modal ---------- */
function openModal(html, label = "Dialog") {
  $("#modal-root").innerHTML = `
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal" role="dialog" aria-modal="true" aria-label="${escapeHtml(label)}">${html}</div>
    </div>`;
  $("#modal-backdrop").addEventListener("click", (event) => {
    if (event.target.id === "modal-backdrop") closeModal();
  });
  const first = $(".modal button, .modal input, .modal select");
  if (first) first.focus();
}

function closeModal() {
  clearInterval(state.qrisTimer);
  state.qrisTimer = null;
  $("#modal-root").innerHTML = "";
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && $("#modal-root").innerHTML) closeModal();
});

const modalHead = (title, subtitle) => `
  <div class="modal-head">
    <div><h3>${title}</h3><p>${subtitle}</p></div>
    <button class="modal-close" data-close-modal aria-label="Tutup dialog"><svg><use href="#i-x"/></svg></button>
  </div>`;

/* ---------- Checkout dan metode pembayaran ---------- */
function generateVaNumber(bank, target) {
  const digits = onlyDigits(target).slice(-8).padStart(8, "0");
  const random = Math.floor(1000 + Math.random() * 9000);
  return `${bank.code}${digits}${random}`.slice(0, 16);
}

function openCheckout(checkout) {
  state.checkout = checkout;
  state.selectedMethod = null;
  state.selectedBank = "bca";
  state.vaNumber = generateVaNumber(BANKS[0], checkout.target);
  state.tellerCode = "BK" + Math.floor(10000000 + Math.random() * 90000000);
  state.qrisSecondsLeft = 300;

  openModal(`
    ${modalHead("Pembayaran", "Pilih metode pembayaran yang kamu inginkan")}
    <div class="modal-body">
      <div class="checkout-grid">
        <div class="checkout-summary">
          <h4>Ringkasan</h4>
          <dl class="detail-rows">
            <div class="detail-row"><dt>Layanan</dt><dd>${escapeHtml(checkout.service)}</dd></div>
            <div class="detail-row"><dt>Nomor / Tujuan</dt><dd>${escapeHtml(checkout.target)}</dd></div>
            ${checkout.details.map(([label, value]) =>
              `<div class="detail-row"><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join("")}
            <div class="detail-row is-total"><dt>Total Bayar</dt><dd>${formatRupiah(checkout.amount)}</dd></div>
          </dl>
        </div>
        <div>
          <div class="method-list" role="radiogroup" aria-label="Metode pembayaran">
            <button class="method-card" data-method="va" role="radio" aria-checked="false">
              <span class="method-icon"><svg><use href="#i-bank"/></svg></span>
              <span><strong>Virtual Account</strong><small>Transfer bank BCA, BNI, Mandiri, BRI</small></span>
              <span class="method-radio"></span>
            </button>
            <button class="method-card" data-method="qris" role="radio" aria-checked="false">
              <span class="method-icon"><svg><use href="#i-qr"/></svg></span>
              <span><strong>QRIS</strong><small>Scan QR dari e-wallet atau m-banking</small></span>
              <span class="method-radio"></span>
            </button>
            <button class="method-card" data-method="teller" role="radio" aria-checked="false">
              <span class="method-icon"><svg><use href="#i-store"/></svg></span>
              <span><strong>Bayar di Teller / Kasir</strong><small>Tunjukkan kode pembayaran di loket</small></span>
              <span class="method-radio"></span>
            </button>
          </div>
          <div id="method-detail"></div>
          <p class="method-error" id="method-error" role="alert"></p>
        </div>
      </div>
      <div class="checkout-footer">
        <button class="btn btn-outline" data-close-modal>Batal</button>
        <button class="btn btn-primary" id="pay-now-btn">Bayar Sekarang - ${formatRupiah(checkout.amount)}</button>
      </div>
    </div>`, "Pembayaran");

  $$(".method-card").forEach((card) =>
    card.addEventListener("click", () => selectMethod(card.dataset.method)));
  $("#pay-now-btn").addEventListener("click", processPayment);
}

function selectMethod(method) {
  state.selectedMethod = method;
  $("#method-error").textContent = "";
  $$(".method-card").forEach((card) => {
    const active = card.dataset.method === method;
    card.classList.toggle("is-selected", active);
    card.setAttribute("aria-checked", String(active));
  });
  clearInterval(state.qrisTimer);
  if (method === "va") renderVaDetail();
  if (method === "qris") renderQrisDetail();
  if (method === "teller") renderTellerDetail();
}

function copyText(text, label) {
  const done = () => showToast("Berhasil disalin", `${label} sudah disalin ke clipboard.`);
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(() =>
      showToast("Gagal menyalin", "Salin manual nomor yang tampil di layar.", "error"));
  } else {
    showToast("Gagal menyalin", "Salin manual nomor yang tampil di layar.", "error");
  }
}

function renderVaDetail() {
  const bank = BANKS.find((item) => item.id === state.selectedBank);
  $("#method-detail").innerHTML = `
    <div class="method-detail">
      <h4>Virtual Account ${bank.name}</h4>
      <div class="bank-row">
        ${BANKS.map((item) => `
          <button class="bank-chip ${item.id === state.selectedBank ? "is-selected" : ""}" data-bank="${item.id}">${item.name}</button>`).join("")}
      </div>
      <div class="va-number-row">
        <span class="va-number">${state.vaNumber}</span>
        <button class="copy-btn" id="copy-va"><svg><use href="#i-copy"/></svg> Salin</button>
      </div>
      <ol class="instruction-list">
        <li>Buka aplikasi m-banking atau ATM ${bank.name}.</li>
        <li>Pilih menu Transfer, lalu Virtual Account.</li>
        <li>Masukkan nomor VA di atas dan pastikan nominalnya ${formatRupiah(state.checkout.amount)}.</li>
        <li>Konfirmasi dengan PIN, lalu klik Bayar Sekarang di sini untuk simulasi.</li>
      </ol>
    </div>`;
  $$("[data-bank]").forEach((chip) => chip.addEventListener("click", () => {
    state.selectedBank = chip.dataset.bank;
    const selected = BANKS.find((item) => item.id === state.selectedBank);
    state.vaNumber = generateVaNumber(selected, state.checkout.target);
    renderVaDetail();
  }));
  $("#copy-va").addEventListener("click", () => copyText(state.vaNumber, "Nomor Virtual Account"));
}

/* QR simulasi: pola kotak dibuat dari seed transaksi.
   Bukan QRIS asli dan tidak bisa dipindai untuk pembayaran nyata. */
function fakeQrSvg(seedText) {
  let seed = 0;
  for (const ch of seedText) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const size = 25;
  const inFinder = (x, y) =>
    (x < 8 && y < 8) || (x >= size - 8 && y < 8) || (x < 8 && y >= size - 8);
  let rects = "";
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!inFinder(x, y) && random() > 0.52) {
        rects += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
      }
    }
  }
  const finder = (x, y) => `
    <rect x="${x}" y="${y}" width="7" height="7"/>
    <rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/>
    <rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
  return `<svg viewBox="0 0 ${size} ${size}" fill="#10222b" role="img" aria-label="Kode QRIS simulasi">
    <rect width="${size}" height="${size}" fill="#fff"/>${rects}
    ${finder(0, 0)}${finder(size - 7, 0)}${finder(0, size - 7)}
  </svg>`;
}

function renderQrisDetail() {
  state.qrisSecondsLeft = 300;
  $("#method-detail").innerHTML = `
    <div class="method-detail qris-box">
      <h4>Scan QRIS untuk Membayar</h4>
      <div class="qris-frame">${fakeQrSvg(state.checkout.target + state.checkout.amount)}</div>
      <p class="qris-note">Total pembayaran</p>
      <p class="qris-countdown">${formatRupiah(state.checkout.amount)}</p>
      <p class="qris-note">Kode berlaku selama <strong id="qris-timer">05:00</strong></p>
      <p class="qris-note">QR simulasi untuk demo, bukan QRIS asli.</p>
    </div>`;

  clearInterval(state.qrisTimer);
  state.qrisTimer = setInterval(() => {
    state.qrisSecondsLeft -= 1;
    const timer = $("#qris-timer");
    if (!timer) { clearInterval(state.qrisTimer); return; }
    if (state.qrisSecondsLeft <= 0) {
      clearInterval(state.qrisTimer);
      timer.textContent = "00:00";
      $("#method-detail").insertAdjacentHTML("beforeend", `
        <p class="method-error">Kode QRIS sudah kedaluwarsa.</p>
        <button class="btn btn-outline btn-sm" id="qris-regenerate" style="margin-top:10px">Buat Kode Baru</button>`);
      $("#qris-regenerate").addEventListener("click", renderQrisDetail);
      return;
    }
    const minutes = String(Math.floor(state.qrisSecondsLeft / 60)).padStart(2, "0");
    const seconds = String(state.qrisSecondsLeft % 60).padStart(2, "0");
    timer.textContent = `${minutes}:${seconds}`;
  }, 1000);
}

function renderTellerDetail() {
  $("#method-detail").innerHTML = `
    <div class="method-detail">
      <h4>Kode Pembayaran di Teller / Kasir</h4>
      <div class="va-number-row">
        <span class="va-number">${state.tellerCode}</span>
        <button class="copy-btn" id="copy-teller"><svg><use href="#i-copy"/></svg> Salin</button>
      </div>
      <p class="qris-note" style="margin-top:8px">Sebutkan kode ini ke petugas dan bayar sebesar ${formatRupiah(state.checkout.amount)}.</p>
      <div style="margin-top:8px">
        ${TELLER_LOCATIONS.map((loc) => `
          <div class="teller-location">
            <strong>${escapeHtml(loc.name)}</strong>
            <span>${escapeHtml(loc.address)}</span>
            <span>${escapeHtml(loc.hours)}</span>
          </div>`).join("")}
      </div>
    </div>`;
  $("#copy-teller").addEventListener("click", () => copyText(state.tellerCode, "Kode pembayaran"));
}

function methodLabel() {
  if (state.selectedMethod === "va") {
    const bank = BANKS.find((item) => item.id === state.selectedBank);
    return `Virtual Account ${bank.name}`;
  }
  if (state.selectedMethod === "qris") return "QRIS";
  return "Teller / Kasir";
}

function processPayment() {
  if (!state.selectedMethod) {
    $("#method-error").textContent = "Pilih metode pembayaran dulu sebelum membayar.";
    showToast("Metode belum dipilih", "Pilih Virtual Account, QRIS, atau Teller / Kasir.", "error");
    return;
  }
  if (state.selectedMethod === "qris" && state.qrisSecondsLeft <= 0) {
    $("#method-error").textContent = "Kode QRIS sudah kedaluwarsa, buat kode baru dulu.";
    return;
  }

  const checkout = state.checkout;
  openModal(`
    <div class="modal-body">
      <div class="processing" role="status">
        <div class="spinner dark"></div>
        <h3>Memproses pembayaran...</h3>
        <p>Mohon tunggu, pembayaran ${escapeHtml(checkout.service)} sedang diproses.</p>
      </div>
    </div>`, "Memproses pembayaran");

  /* Simulasi panggilan API dengan setTimeout */
  setTimeout(() => {
    const method = methodLabel();
    const paymentCode = state.selectedMethod === "va" ? state.vaNumber
      : state.selectedMethod === "teller" ? state.tellerCode
      : "QRIS-" + checkout.target;
    const transaction = {
      id: "BK" + Date.now().toString(36).toUpperCase(),
      date: new Date().toISOString(),
      category: checkout.category,
      service: checkout.service,
      target: checkout.target,
      method,
      amount: checkout.amount,
      status: "Berhasil",
      details: [
        ...checkout.details,
        ["Metode Pembayaran", method],
        ["Kode Pembayaran", paymentCode]
      ]
    };
    state.transactions.unshift(transaction);
    saveJSON(STORAGE_KEYS.transactions, state.transactions);

    /* Terapkan efek pembayaran ke status tagihan */
    if (checkout.onPaid?.type === "bill") {
      state.paidBills.add(checkout.onPaid.key);
      saveJSON(STORAGE_KEYS.paidBills, [...state.paidBills]);
      renderBillResult();
    }
    if (checkout.onPaid?.type === "spp") {
      checkout.onPaid.codes.forEach((code) => { state.sppPaid[code] = "paid"; });
      saveJSON(STORAGE_KEYS.sppPaid, state.sppPaid);
      state.sppSelected.clear();
      if (state.sppNim) renderSppResult(state.sppNim);
      $("#spp-code-result").innerHTML = "";
    }

    renderDashboard();
    renderHistory();
    showReceipt(transaction, true);
    showToast("Pembayaran berhasil", `${checkout.service} sebesar ${formatRupiah(checkout.amount)} sudah lunas.`);
  }, 1400);
}

/* ---------- Struk ---------- */
function showReceipt(transaction, justPaid = false) {
  openModal(`
    ${modalHead(justPaid ? "Pembayaran Berhasil" : "Bukti Pembayaran", "Struk transaksi BayarKita")}
    <div class="modal-body">
      <div class="receipt-wrap">
        <div class="receipt-success">
          <span class="receipt-check"><svg><use href="#i-check"/></svg></span>
          <h3>${transaction.category === "Saldo" ? "Saldo Berhasil Ditambah" : "Transaksi Lunas"}</h3>
          <p>${formatDate(transaction.date)}</p>
        </div>
        <div class="receipt" id="receipt-area">
          <div class="receipt-brand">
            <strong>Bayar<span>Kita</span></strong>
            <p>Bukti Pembayaran Simulasi - Project UAS Pemrograman Web 2</p>
          </div>
          <dl class="detail-rows">
            <div class="detail-row"><dt>ID Transaksi</dt><dd>${escapeHtml(transaction.id)}</dd></div>
            <div class="detail-row"><dt>Layanan</dt><dd>${escapeHtml(transaction.service)}</dd></div>
            <div class="detail-row"><dt>Nomor / Tujuan</dt><dd>${escapeHtml(transaction.target)}</dd></div>
            ${transaction.details.map(([label, value]) =>
              `<div class="detail-row"><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join("")}
            <div class="detail-row"><dt>Status</dt><dd><span class="badge badge-success">${escapeHtml(transaction.status)}</span></dd></div>
            <div class="detail-row is-total"><dt>Total</dt><dd>${formatRupiah(transaction.amount)}</dd></div>
          </dl>
        </div>
        <div class="receipt-actions">
          <button class="btn btn-outline" id="print-receipt"><svg><use href="#i-print"/></svg> Cetak Struk</button>
          <button class="btn btn-primary" data-close-modal>Selesai</button>
        </div>
      </div>
    </div>`, "Bukti pembayaran");
  $("#print-receipt").addEventListener("click", () => window.print());
}

/* ---------- Bayar tagihan umum ---------- */
function setBillCategory(category) {
  state.billCategory = category;
  state.currentBill = null;
  const config = BILL_DATA[category];
  $$("#bill-category-tabs .category-tab").forEach((tab) => {
    const active = tab.dataset.category === category;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
  });
  $("#bill-form-title").textContent = `Cek Tagihan ${config.label}`;
  $("#bill-input-label").textContent = config.inputLabel;
  const input = $("#bill-input");
  input.value = "";
  input.placeholder = config.placeholder;
  input.inputMode = category === "seminar" ? "text" : "numeric";
  input.classList.remove("is-invalid");
  $("#bill-hint").textContent = config.hint;
  $("#bill-error").textContent = "";
  $("#bill-result").innerHTML = "";
  $("#bill-empty").hidden = false;
  $("#bill-demo-list").innerHTML = `
    <div class="demo-list">
      ${Object.entries(config.items).map(([id, item]) => `
        <button type="button" class="demo-item" data-demo-bill="${escapeHtml(id)}">
          <code>${escapeHtml(id)}</code><span>${escapeHtml(item.name)}</span>
        </button>`).join("")}
    </div>`;
  $$("[data-demo-bill]").forEach((button) => button.addEventListener("click", () => {
    $("#bill-input").value = button.dataset.demoBill;
    $("#bill-error").textContent = "";
    $("#bill-input").classList.remove("is-invalid");
    $("#bill-input").focus();
  }));
}

function validateBillInput(value) {
  if (!value) return "Nomor pelanggan wajib diisi.";
  if (state.billCategory === "seminar") {
    if (!/^[A-Za-z0-9]{8,12}$/.test(value)) {
      return "Kode referensi harus 8 sampai 12 karakter huruf dan angka.";
    }
  } else if (!/^\d{8,12}$/.test(value)) {
    return "Nomor pelanggan harus 8 sampai 12 digit angka.";
  }
  return "";
}

function checkBill(event) {
  event.preventDefault();
  const input = $("#bill-input");
  const rawValue = input.value.trim();
  const value = state.billCategory === "seminar" ? rawValue.toUpperCase() : rawValue;
  const error = validateBillInput(value);
  if (error) {
    input.classList.add("is-invalid");
    $("#bill-error").textContent = error;
    return;
  }
  input.classList.remove("is-invalid");
  $("#bill-error").textContent = "";

  const button = $("#bill-check-btn");
  button.disabled = true;
  button.innerHTML = `<span class="spinner"></span><span>Mengecek tagihan...</span>`;
  $("#bill-empty").hidden = true;
  $("#bill-result").innerHTML = `
    <div class="skeleton" aria-label="Memuat tagihan">
      <div class="skeleton-line mid"></div>
      <div class="skeleton-line"></div>
      <div class="skeleton-line"></div>
      <div class="skeleton-line short"></div>
      <p class="loading-note"><span class="spinner dark"></span> Menghubungi server ${BILL_DATA[state.billCategory].short}...</p>
    </div>`;

  setTimeout(() => {
    button.disabled = false;
    button.innerHTML = `<svg><use href="#i-search"/></svg><span>Cek Tagihan</span>`;
    const config = BILL_DATA[state.billCategory];
    const item = config.items[value];
    if (!item) {
      state.currentBill = null;
      $("#bill-result").innerHTML = "";
      $("#bill-empty").hidden = false;
      input.classList.add("is-invalid");
      $("#bill-error").textContent =
        `Nomor ${value} tidak ditemukan. Gunakan nomor demo yang tersedia untuk pengujian.`;
      showToast("Tagihan tidak ditemukan", "Periksa lagi nomor pelanggan yang kamu masukkan.", "error");
      return;
    }
    state.currentBill = {
      category: state.billCategory,
      id: value,
      data: item,
      total: item.amount + item.fine
    };
    renderBillResult();
  }, 900);
}

function renderBillResult() {
  if (!state.currentBill) return;
  const { category, id, data, total } = state.currentBill;
  const config = BILL_DATA[category];
  const paid = state.paidBills.has(`${category}:${id}`);
  $("#bill-empty").hidden = true;
  $("#bill-result").innerHTML = `
    <div class="result-head">
      <div>
        <h3>${escapeHtml(data.name)}</h3>
        <p>${escapeHtml(config.label)} - ${escapeHtml(id)}</p>
      </div>
      <span class="badge ${paid ? "badge-success" : "badge-warning"}">${paid ? "Lunas" : "Belum Lunas"}</span>
    </div>
    <dl class="detail-rows">
      <div class="detail-row"><dt>Alamat / Keterangan</dt><dd>${escapeHtml(data.address)}</dd></div>
      <div class="detail-row"><dt>Tarif / Paket</dt><dd>${escapeHtml(data.tariff)}</dd></div>
      <div class="detail-row"><dt>Periode</dt><dd>${escapeHtml(data.period)}</dd></div>
      <div class="detail-row"><dt>Pemakaian</dt><dd>${escapeHtml(data.usage)}</dd></div>
      <div class="detail-row"><dt>Jatuh Tempo</dt><dd>${escapeHtml(data.due)}</dd></div>
      <div class="detail-row"><dt>Tagihan Pokok</dt><dd>${formatRupiah(data.amount)}</dd></div>
      <div class="detail-row"><dt>Denda</dt><dd>${formatRupiah(data.fine)}</dd></div>
      <div class="detail-row is-total"><dt>Total Bayar</dt><dd>${formatRupiah(total)}</dd></div>
    </dl>
    ${paid
      ? `<div class="paid-note"><svg><use href="#i-check"/></svg><span>Tagihan ini sudah lunas dan tidak bisa dibayar lagi. Bukti pembayaran ada di Riwayat Transaksi.</span></div>`
      : `<div class="result-actions">
           <button class="btn btn-primary btn-block" id="bill-pay-btn">Lanjut ke Pembayaran</button>
         </div>`}`;

  const payButton = $("#bill-pay-btn");
  if (payButton) {
    payButton.addEventListener("click", () => openCheckout({
      category: "Tagihan",
      service: config.label,
      target: id,
      amount: total,
      details: [
        ["Nama Pelanggan", data.name],
        ["Periode", data.period],
        ["Jatuh Tempo", data.due]
      ],
      onPaid: { type: "bill", key: `${category}:${id}` }
    }));
  }
}

/* ---------- Biaya kuliah / SPP ---------- */
function getSppStatus(nim, item) {
  return state.sppPaid[item.code] || item.status;
}

function renderSppDemo() {
  $("#spp-demo-list").innerHTML = `
    <div class="demo-list">
      ${Object.entries(SPP_DATA).map(([nim, student]) => `
        <button type="button" class="demo-item" data-demo-nim="${nim}">
          <code>${nim}</code><span>${escapeHtml(student.name)}</span>
        </button>`).join("")}
    </div>`;
  $$("[data-demo-nim]").forEach((button) => button.addEventListener("click", () => {
    $("#spp-nim").value = button.dataset.demoNim;
    $("#spp-nim-error").textContent = "";
    $("#spp-nim").classList.remove("is-invalid");
    $("#spp-nim").focus();
  }));
}

function checkSpp(event) {
  event.preventDefault();
  const input = $("#spp-nim");
  const nim = input.value.trim();
  if (!/^\d{12}$/.test(nim)) {
    input.classList.add("is-invalid");
    $("#spp-nim-error").textContent = "NIM harus terdiri dari 12 digit angka.";
    return;
  }
  input.classList.remove("is-invalid");
  $("#spp-nim-error").textContent = "";

  const button = $("#spp-check-btn");
  button.disabled = true;
  button.innerHTML = `<span class="spinner"></span><span>Mengambil data semester...</span>`;
  $("#spp-result").innerHTML = `
    <div class="card"><div class="skeleton">
      <div class="skeleton-line mid"></div>
      <div class="skeleton-line"></div>
      <div class="skeleton-line"></div>
      <p class="loading-note"><span class="spinner dark"></span> Menghubungi sistem akademik...</p>
    </div></div>`;

  setTimeout(() => {
    button.disabled = false;
    button.innerHTML = `<svg><use href="#i-search"/></svg><span>Lihat Tagihan Semester</span>`;
    if (!SPP_DATA[nim]) {
      state.sppNim = null;
      $("#spp-result").innerHTML = "";
      input.classList.add("is-invalid");
      $("#spp-nim-error").textContent =
        `NIM ${nim} tidak terdaftar. Gunakan NIM demo yang tersedia untuk pengujian.`;
      showToast("NIM tidak terdaftar", "Data mahasiswa tidak ditemukan di sistem simulasi.", "error");
      return;
    }
    state.sppNim = nim;
    state.sppSelected.clear();
    renderSppResult(nim);
  }, 900);
}

function renderSppResult(nim) {
  const student = SPP_DATA[nim];
  const unpaidCount = student.items.filter((item) => getSppStatus(nim, item) === "unpaid").length;
  $("#spp-result").innerHTML = `
    <div class="card">
      <div class="card-head">
        <h3>Daftar Tagihan Semester</h3>
        <p>Centang cicilan yang ingin dibayar, bisa lebih dari satu sekaligus</p>
      </div>
      <div class="spp-summary">
        <div><strong>${escapeHtml(student.name)}</strong><br><span>NIM ${nim}</span></div>
        <div><strong>${escapeHtml(student.major)}</strong><br><span>Program Studi</span></div>
        <div><strong>${escapeHtml(student.semester)}</strong><br><span>${unpaidCount} tagihan belum lunas</span></div>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th><input type="checkbox" class="spp-checkbox" id="spp-select-all" aria-label="Pilih semua tagihan belum lunas"></th>
              <th>No</th>
              <th>Deskripsi Tagihan</th>
              <th class="num">Jumlah</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${student.items.map((item, index) => {
              const status = getSppStatus(nim, item);
              const paid = status === "paid";
              return `
                <tr>
                  <td><input type="checkbox" class="spp-checkbox spp-item-check" data-code="${item.code}"
                    ${paid ? "disabled" : ""} ${state.sppSelected.has(item.code) ? "checked" : ""}
                    aria-label="Pilih ${escapeHtml(item.desc)}"></td>
                  <td>${index + 1}</td>
                  <td>${escapeHtml(item.desc)}<span class="sub">Kode tagihan: ${item.code}</span></td>
                  <td class="num"><strong>${formatRupiah(item.amount)}</strong></td>
                  <td><span class="badge ${paid ? "badge-success" : "badge-warning"}">${paid ? "Lunas" : "Belum Lunas"}</span></td>
                </tr>`;
            }).join("")}
          </tbody>
        </table>
      </div>
      <div class="spp-footer">
        <div>
          <p class="spp-total-label" id="spp-selected-label">Belum ada cicilan dipilih</p>
          <p class="spp-total-value" id="spp-total-value">Rp0</p>
        </div>
        <button class="btn btn-primary" id="spp-pay-btn" disabled>Lanjut ke Pembayaran</button>
      </div>
    </div>`;

  $$(".spp-item-check").forEach((checkbox) => checkbox.addEventListener("change", () => {
    if (checkbox.checked) state.sppSelected.add(checkbox.dataset.code);
    else state.sppSelected.delete(checkbox.dataset.code);
    updateSppTotal();
  }));

  $("#spp-select-all").addEventListener("change", (event) => {
    student.items
      .filter((item) => getSppStatus(nim, item) === "unpaid")
      .forEach((item) => {
        if (event.target.checked) state.sppSelected.add(item.code);
        else state.sppSelected.delete(item.code);
      });
    renderSppResult(nim);
  });

  $("#spp-pay-btn").addEventListener("click", () => {
    const selected = student.items.filter((item) => state.sppSelected.has(item.code));
    if (!selected.length) return;
    openCheckout({
      category: "Biaya Kuliah",
      service: selected.length === 1 ? selected[0].desc : `Biaya Kuliah ${selected.length} Tagihan`,
      target: nim,
      amount: selected.reduce((sum, item) => sum + item.amount, 0),
      details: [
        ["Nama Mahasiswa", student.name],
        ["Program Studi", student.major],
        ...selected.map((item) => [item.desc, formatRupiah(item.amount)])
      ],
      onPaid: { type: "spp", codes: selected.map((item) => item.code) }
    });
  });

  updateSppTotal();
}

function updateSppTotal() {
  if (!state.sppNim) return;
  const student = SPP_DATA[state.sppNim];
  const selected = student.items.filter((item) => state.sppSelected.has(item.code));
  const total = selected.reduce((sum, item) => sum + item.amount, 0);
  const label = $("#spp-selected-label");
  const value = $("#spp-total-value");
  const button = $("#spp-pay-btn");
  if (!label || !value || !button) return;
  label.textContent = selected.length
    ? `${selected.length} cicilan dipilih`
    : "Belum ada cicilan dipilih";
  value.textContent = formatRupiah(total);
  button.disabled = selected.length === 0;
}

function checkSppCode(event) {
  event.preventDefault();
  const input = $("#spp-code");
  const code = input.value.trim();
  if (!/^\d{15}$/.test(code)) {
    input.classList.add("is-invalid");
    $("#spp-code-error").textContent = "Kode tagihan harus terdiri dari 15 digit angka.";
    return;
  }
  input.classList.remove("is-invalid");
  $("#spp-code-error").textContent = "";

  let found = null;
  for (const [nim, student] of Object.entries(SPP_DATA)) {
    const item = student.items.find((entry) => entry.code === code);
    if (item) { found = { nim, student, item }; break; }
  }
  if (!found) {
    $("#spp-code-result").innerHTML = "";
    input.classList.add("is-invalid");
    $("#spp-code-error").textContent = `Kode tagihan ${code} tidak ditemukan.`;
    showToast("Kode tidak ditemukan", "Periksa lagi nomor tagihan yang kamu masukkan.", "error");
    return;
  }

  const { nim, student, item } = found;
  const paid = getSppStatus(nim, item) === "paid";
  $("#spp-code-result").innerHTML = `
    <div class="code-detail">
      <h4>Detail Tagihan</h4>
      <dl class="detail-rows">
        <div class="detail-row"><dt>Kode Tagihan</dt><dd>${item.code}</dd></div>
        <div class="detail-row"><dt>Deskripsi</dt><dd>${escapeHtml(item.desc)}</dd></div>
        <div class="detail-row"><dt>Mahasiswa</dt><dd>${escapeHtml(student.name)} (${nim})</dd></div>
        <div class="detail-row"><dt>Semester</dt><dd>${escapeHtml(student.semester)}</dd></div>
        <div class="detail-row"><dt>Status</dt><dd><span class="badge ${paid ? "badge-success" : "badge-warning"}">${paid ? "Lunas" : "Belum Lunas"}</span></dd></div>
        <div class="detail-row is-total"><dt>Jumlah</dt><dd>${formatRupiah(item.amount)}</dd></div>
      </dl>
      ${paid
        ? `<div class="paid-note"><svg><use href="#i-check"/></svg><span>Tagihan ini sudah lunas.</span></div>`
        : `<button class="btn btn-primary btn-block" id="spp-code-pay-btn" style="margin-top:16px">Bayar Tagihan Ini</button>`}
    </div>`;

  const payButton = $("#spp-code-pay-btn");
  if (payButton) {
    payButton.addEventListener("click", () => openCheckout({
      category: "Biaya Kuliah",
      service: item.desc,
      target: nim,
      amount: item.amount,
      details: [
        ["Nama Mahasiswa", student.name],
        ["Kode Tagihan", item.code],
        ["Semester", student.semester]
      ],
      onPaid: { type: "spp", codes: [item.code] }
    }));
  }
}

/* ---------- Pulsa & paket data ---------- */
function detectProvider(phone) {
  const prefix = phone.slice(0, 4);
  return PROVIDERS.find((provider) => provider.prefixes.includes(prefix)) || null;
}

function renderProviders() {
  $("#provider-grid").innerHTML = PROVIDERS.map((provider) => `
    <button type="button" class="provider-card ${state.providerId === provider.id ? "is-selected" : ""}"
      data-provider="${provider.id}" aria-pressed="${state.providerId === provider.id}">
      <span class="provider-logo" style="background:${provider.color}">${provider.name.charAt(0)}</span>
      <span>${provider.name}
        ${state.providerId === provider.id && detectProvider($("#phone-input").value)?.id === provider.id
          ? `<span class="provider-detected">Terdeteksi otomatis</span>` : ""}
      </span>
    </button>`).join("");
  $$("[data-provider]").forEach((card) => card.addEventListener("click", () => {
    state.providerId = card.dataset.provider;
    renderProviders();
    renderPulsaPreview();
  }));
}

function renderNominals() {
  $("#nominal-grid").innerHTML = PULSA_NOMINALS.map((nominal) => `
    <button type="button" class="nominal-card ${state.pulsaNominal === nominal ? "is-selected" : ""}"
      data-nominal="${nominal}" aria-pressed="${state.pulsaNominal === nominal}">
      ${formatRupiah(nominal)}<small>pulsa reguler</small>
    </button>`).join("");
  $$("[data-nominal]").forEach((card) => card.addEventListener("click", () => {
    state.pulsaNominal = Number(card.dataset.nominal);
    $("#custom-nominal").value = "";
    renderNominals();
    renderPulsaPreview();
  }));
}

function renderPackages() {
  $("#package-list").innerHTML = DATA_PACKAGES.map((pkg) => `
    <button type="button" class="package-card ${state.packageId === pkg.id ? "is-selected" : ""}"
      data-package="${pkg.id}" aria-pressed="${state.packageId === pkg.id}">
      <strong>${escapeHtml(pkg.name)}</strong>
      <span>${escapeHtml(pkg.detail)}</span>
      <span class="package-price">${formatRupiah(pkg.price)}</span>
    </button>`).join("");
  $$("[data-package]").forEach((card) => card.addEventListener("click", () => {
    state.packageId = card.dataset.package;
    renderPackages();
    renderPulsaPreview();
  }));
}

function currentPulsaSelection() {
  if (state.pulsaMode === "paket") {
    const pkg = DATA_PACKAGES.find((item) => item.id === state.packageId);
    return pkg ? { label: pkg.name, price: pkg.price } : null;
  }
  const custom = Number($("#custom-nominal").value);
  if (custom > 0) return { label: `Pulsa ${formatRupiah(custom)}`, price: custom, custom: true };
  if (state.pulsaNominal) {
    return { label: `Pulsa ${formatRupiah(state.pulsaNominal)}`, price: state.pulsaNominal };
  }
  return null;
}

function validatePhone(phone) {
  if (!phone) return "Nomor HP tujuan wajib diisi.";
  if (!/^08\d{8,11}$/.test(phone)) {
    return "Nomor HP harus 10 sampai 13 digit dan diawali 08.";
  }
  return "";
}

function renderPulsaPreview() {
  const phone = $("#phone-input").value.trim();
  const provider = PROVIDERS.find((item) => item.id === state.providerId);
  const selection = currentPulsaSelection();
  const total = selection ? selection.price + PULSA_ADMIN_FEE : 0;
  $("#pulsa-preview").innerHTML = `
    <dl class="detail-rows">
      <div class="detail-row"><dt>Nomor Tujuan</dt><dd>${phone ? escapeHtml(phone) : "-"}</dd></div>
      <div class="detail-row"><dt>Provider</dt><dd>${provider ? escapeHtml(provider.name) : "-"}</dd></div>
      <div class="detail-row"><dt>Produk</dt><dd>${selection ? escapeHtml(selection.label) : "-"}</dd></div>
      <div class="detail-row"><dt>Harga</dt><dd>${selection ? formatRupiah(selection.price) : "-"}</dd></div>
      <div class="detail-row"><dt>Biaya Admin</dt><dd>${selection ? formatRupiah(PULSA_ADMIN_FEE) : "-"}</dd></div>
      <div class="detail-row is-total"><dt>Total Bayar</dt><dd>${selection ? formatRupiah(total) : "-"}</dd></div>
    </dl>`;
}

function payPulsa() {
  const phoneInput = $("#phone-input");
  const phone = phoneInput.value.trim();
  const phoneError = validatePhone(phone);
  if (phoneError) {
    phoneInput.classList.add("is-invalid");
    $("#phone-error").textContent = phoneError;
    phoneInput.focus();
    return;
  }
  phoneInput.classList.remove("is-invalid");
  $("#phone-error").textContent = "";

  const provider = PROVIDERS.find((item) => item.id === state.providerId);
  if (!provider) {
    showToast("Provider belum dipilih", "Pilih provider atau masukkan nomor yang awalannya dikenali.", "error");
    return;
  }
  const selection = currentPulsaSelection();
  if (!selection) {
    showToast("Produk belum dipilih", state.pulsaMode === "paket"
      ? "Pilih paket data yang ingin dibeli."
      : "Pilih nominal pulsa atau isi nominal lain.", "error");
    return;
  }
  if (selection.custom && selection.price < 5000) {
    showToast("Nominal terlalu kecil", "Nominal pulsa custom minimal Rp5.000.", "error");
    $("#custom-nominal").focus();
    return;
  }

  openCheckout({
    category: "Pulsa & Paket",
    service: `${selection.label} ${provider.name}`,
    target: phone,
    amount: selection.price + PULSA_ADMIN_FEE,
    details: [
      ["Provider", provider.name],
      ["Produk", selection.label],
      ["Harga", formatRupiah(selection.price)],
      ["Biaya Admin", formatRupiah(PULSA_ADMIN_FEE)]
    ]
  });
}

/* ---------- Riwayat ---------- */
function renderHistory() {
  const query = ($("#history-search").value || "").toLowerCase();
  const filter = $("#history-filter").value;
  const rows = state.transactions.filter((tx) => {
    const matchFilter = filter === "semua" || tx.category === filter;
    const haystack = `${tx.id} ${tx.service} ${tx.target} ${tx.method} ${tx.category}`.toLowerCase();
    return matchFilter && haystack.includes(query);
  });

  $("#history-body").innerHTML = rows.map((tx) => `
    <tr>
      <td>${formatDate(tx.date)}<span class="sub">${escapeHtml(tx.id)}</span></td>
      <td><strong>${escapeHtml(tx.service)}</strong><span class="sub">${escapeHtml(tx.category)}</span></td>
      <td>${escapeHtml(tx.target)}</td>
      <td>${escapeHtml(tx.method)}</td>
      <td class="num"><strong>${tx.category === "Saldo" ? "+" : ""}${formatRupiah(tx.amount)}</strong></td>
      <td><span class="badge badge-success">${escapeHtml(tx.status)}</span></td>
      <td><button class="link-btn" data-receipt="${tx.id}">Lihat Struk</button></td>
    </tr>`).join("");

  $("#history-empty").innerHTML = rows.length ? "" : `
    <div class="empty-state">
      <span class="empty-icon"><svg><use href="#i-history"/></svg></span>
      <h3>Tidak ada transaksi</h3>
      <p>${state.transactions.length
        ? "Tidak ada hasil untuk pencarian atau filter tersebut."
        : "Riwayat masih kosong. Lakukan pembayaran pertamamu untuk melihatnya di sini."}</p>
    </div>`;
}

function confirmClearHistory() {
  if (!state.transactions.length) {
    showToast("Riwayat sudah kosong", "Tidak ada transaksi yang perlu dihapus.", "info");
    return;
  }
  openModal(`
    ${modalHead("Hapus Riwayat Transaksi", "Tindakan ini tidak bisa dibatalkan")}
    <div class="modal-body">
      <div class="confirm-box">
        <span class="empty-icon" style="background:var(--danger-bg);color:var(--danger)"><svg><use href="#i-trash"/></svg></span>
        <p>Semua riwayat transaksi yang tersimpan di localStorage akan dihapus permanen dari browser ini.</p>
        <div class="confirm-actions">
          <button class="btn btn-outline" data-close-modal>Batal</button>
          <button class="btn btn-danger" id="confirm-clear-btn">Ya, Hapus Semua</button>
        </div>
      </div>
    </div>`, "Hapus riwayat");
  $("#confirm-clear-btn").addEventListener("click", () => {
    state.transactions = [];
    saveJSON(STORAGE_KEYS.transactions, state.transactions);
    closeModal();
    renderHistory();
    renderDashboard();
    showToast("Riwayat dihapus", "Semua riwayat transaksi sudah dibersihkan.");
  });
}

/* ---------- Isi saldo ---------- */
function openTopup() {
  const options = [50000, 100000, 250000, 500000, 1000000, 2000000];
  let selected = 100000;
  openModal(`
    ${modalHead("Isi Saldo BayarKita", "Top up saldo simulasi untuk dashboard")}
    <div class="modal-body">
      <div class="topup-grid">
        ${options.map((amount) => `
          <button type="button" class="nominal-card ${amount === selected ? "is-selected" : ""}" data-topup="${amount}">
            ${formatRupiah(amount)}
          </button>`).join("")}
      </div>
      <div class="checkout-footer">
        <button class="btn btn-outline" data-close-modal>Batal</button>
        <button class="btn btn-primary" id="confirm-topup-btn">Isi Saldo Sekarang</button>
      </div>
    </div>`, "Isi saldo");

  $$("[data-topup]").forEach((card) => card.addEventListener("click", () => {
    selected = Number(card.dataset.topup);
    $$("[data-topup]").forEach((item) =>
      item.classList.toggle("is-selected", Number(item.dataset.topup) === selected));
  }));

  $("#confirm-topup-btn").addEventListener("click", () => {
    state.balance += selected;
    saveJSON(STORAGE_KEYS.balance, state.balance);
    const transaction = {
      id: "BK" + Date.now().toString(36).toUpperCase(),
      date: new Date().toISOString(),
      category: "Saldo",
      service: "Isi Saldo BayarKita",
      target: state.profile.email,
      method: "Simulasi",
      amount: selected,
      status: "Berhasil",
      details: [["Nama Pengguna", state.profile.name], ["Saldo Akhir", formatRupiah(state.balance)]]
    };
    state.transactions.unshift(transaction);
    saveJSON(STORAGE_KEYS.transactions, state.transactions);
    renderDashboard();
    renderHistory();
    showReceipt(transaction, true);
    showToast("Saldo bertambah", `${formatRupiah(selected)} berhasil ditambahkan ke saldo simulasi.`);
  });
}

/* ---------- Profil & tema ---------- */
function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join("") || "BK";
}

function renderProfile() {
  $("#profile-name-chip").textContent = state.profile.name;
  $("#profile-email-chip").textContent = state.profile.email;
  $("#avatar-initials").textContent = initials(state.profile.name);
  $("#profile-avatar").textContent = initials(state.profile.name);
  $("#profile-summary-name").textContent = state.profile.name;
  $("#profile-name").value = state.profile.name;
  $("#profile-email").value = state.profile.email;
}

function saveProfile(event) {
  event.preventDefault();
  const name = $("#profile-name").value.trim();
  const email = $("#profile-email").value.trim();
  if (name.length < 3) {
    $("#profile-error").textContent = "Nama lengkap minimal 3 karakter.";
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    $("#profile-error").textContent = "Format email tidak valid.";
    return;
  }
  $("#profile-error").textContent = "";
  state.profile = { name, email };
  saveJSON(STORAGE_KEYS.profile, state.profile);
  renderProfile();
  showToast("Profil tersimpan", "Data profil simulasi sudah diperbarui.");
}

function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEYS.theme);
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.dataset.theme = saved || (prefersDark ? "dark" : "light");
}

/* ---------- Inisialisasi ---------- */
function init() {
  seedTransactions();
  initTheme();
  renderProfile();
  renderDashboard();
  setBillCategory("pln");
  renderSppDemo();
  renderProviders();
  renderNominals();
  renderPackages();
  renderPulsaPreview();
  renderHistory();

  /* Navigasi */
  $$(".nav-item, .mobile-nav-item").forEach((item) =>
    item.addEventListener("click", () => showSection(item.dataset.section)));
  document.addEventListener("click", (event) => {
    const goto = event.target.closest("[data-goto]");
    if (goto) showSection(goto.dataset.goto);
    const quick = event.target.closest("[data-quick-bill]");
    if (quick) {
      setBillCategory(quick.dataset.quickBill);
      showSection("tagihan");
    }
    const receipt = event.target.closest("[data-receipt]");
    if (receipt) {
      const transaction = state.transactions.find((tx) => tx.id === receipt.dataset.receipt);
      if (transaction) showReceipt(transaction);
    }
    if (event.target.closest("[data-close-modal]")) closeModal();
  });

  /* Tema */
  $("#theme-toggle").addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem(STORAGE_KEYS.theme, next);
    showToast("Tema diganti", next === "dark" ? "Mode gelap aktif." : "Mode terang aktif.", "info");
  });

  /* Dashboard */
  $("#topup-btn").addEventListener("click", openTopup);

  /* Tagihan */
  $$("#bill-category-tabs .category-tab").forEach((tab) =>
    tab.addEventListener("click", () => setBillCategory(tab.dataset.category)));
  $("#bill-form").addEventListener("submit", checkBill);
  $("#bill-input").addEventListener("input", (event) => {
    if (state.billCategory !== "seminar") {
      event.target.value = onlyDigits(event.target.value).slice(0, 12);
    } else {
      event.target.value = event.target.value.replace(/[^A-Za-z0-9]/g, "").slice(0, 12);
    }
    event.target.classList.remove("is-invalid");
    $("#bill-error").textContent = "";
  });

  /* SPP */
  $("#spp-form").addEventListener("submit", checkSpp);
  $("#spp-code-form").addEventListener("submit", checkSppCode);
  $("#spp-nim").addEventListener("input", (event) => {
    event.target.value = onlyDigits(event.target.value).slice(0, 12);
    event.target.classList.remove("is-invalid");
    $("#spp-nim-error").textContent = "";
  });
  $("#spp-code").addEventListener("input", (event) => {
    event.target.value = onlyDigits(event.target.value).slice(0, 15);
    event.target.classList.remove("is-invalid");
    $("#spp-code-error").textContent = "";
  });

  /* Pulsa */
  $("#phone-input").addEventListener("input", (event) => {
    event.target.value = onlyDigits(event.target.value).slice(0, 13);
    const phone = event.target.value;
    const detected = detectProvider(phone);
    if (detected) {
      state.providerId = detected.id;
      $("#phone-hint").textContent = `Provider terdeteksi: ${detected.name}.`;
    } else {
      $("#phone-hint").textContent = phone.length >= 4
        ? "Awalan nomor tidak dikenali, pilih provider manual di bawah."
        : "Nomor 10 sampai 13 digit, diawali 08.";
    }
    if (phone.length >= 10) {
      const error = validatePhone(phone);
      event.target.classList.toggle("is-invalid", Boolean(error));
      $("#phone-error").textContent = error;
    } else {
      event.target.classList.remove("is-invalid");
      $("#phone-error").textContent = "";
    }
    renderProviders();
    renderPulsaPreview();
  });
  $$("[data-pulsa-mode]").forEach((segment) => segment.addEventListener("click", () => {
    state.pulsaMode = segment.dataset.pulsaMode;
    $$("[data-pulsa-mode]").forEach((item) => {
      const active = item === segment;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
    });
    $("#pulsa-nominal-wrap").hidden = state.pulsaMode !== "pulsa";
    $("#paket-wrap").hidden = state.pulsaMode !== "paket";
    renderPulsaPreview();
  }));
  $("#custom-nominal").addEventListener("input", () => {
    if (Number($("#custom-nominal").value) > 0) {
      state.pulsaNominal = null;
      renderNominals();
    }
    renderPulsaPreview();
  });
  $("#pulsa-pay-btn").addEventListener("click", payPulsa);

  /* Riwayat */
  $("#history-search").addEventListener("input", renderHistory);
  $("#history-filter").addEventListener("change", renderHistory);
  $("#clear-history-btn").addEventListener("click", confirmClearHistory);

  /* Profil */
  $("#profile-form").addEventListener("submit", saveProfile);
}

document.addEventListener("DOMContentLoaded", init);
