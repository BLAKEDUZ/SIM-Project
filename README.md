# Rendang Daging 3 Tungku — Integrated CRM, SCM & ERP System

Sistem manajemen operasional terintegrasi berbasis web untuk **UMKM Rendang Daging 3 Tungku** (kuliner Minangkabau otentik siap saji di Jakarta Selatan). Seluruh modul terhubung secara *real-time* menggunakan penyimpanan terstruktur di browser (`localStorage: r3t_erp_scm_crm_v1`) dan sinkronisasi antar-tab melalui `BroadcastChannel`.

## Live Demo / Deployment

Aplikasi dapat diakses langsung secara *online* melalui tautan berikut:

- **Cloudflare Pages:** [https://rendang-3-tungku.pages.dev](https://rendang-3-tungku.pages.dev)
- **GitHub Pages:** [https://blakeduz.github.io/SIM-Project/](https://blakeduz.github.io/SIM-Project/)

---

## Ringkasan Modul & Alur Sistem

- **CRM (Customer Relationship Management):** Rekap pesanan multi-kanal (*Web Storefront*, *WhatsApp*, *Shopee Order ID*, *Kasir Langsung*), auto-lookup pelanggan berdasarkan nomor WhatsApp, penyimpanan titik Google Maps (*Shareloc 1x Simpan*) untuk *repeat order*, serta pelacakan status pesanan *real-time* di `tracking.html`.
- **SCM (Supply Chain Management & Dapur 3 Tungku):** Pemantauan stok bahan baku (daging sapi has dalam, paru, santan kelapa tua, bumbu, pouch vakum) dan stok produk jadi secara *real-time*, pencatatan Nota Belanja / *Purchase Order* (PO) yang otomatis memperbarui stok & harga rata-rata, eksekusi batch masak 3 Tungku berbasis *Bill of Materials* (BOM) beserta kalkulasi HPP aktual, serta antrean pengantaran kurir ber-rute Google Maps.
- **ERP (Finance, Payment Gateway & Laba Rugi):** Simulasi *Payment Gateway* terintegrasi (Midtrans QRIS Dinamis, Virtual Account BCA/BRI/Mandiri, E-Wallet OVO/DANA, ShopeePay/Escrow, Transfer Manual, dan COD), pencatatan buku kas otomatis (`income` / `expense`), pemotongan *gateway fee* otomatis, perhitungan HPP produk terjual, serta laporan Laba Kotor & Saldo Kas Bersih.
- **Database Lokal (`r3t_erp_scm_crm_v1`):** Mencakup entitas `products`, `suppliers`, `rawMaterials`, `purchaseOrders`, `cookingBatches`, `customers`, `orders`, `deliveries`, `paymentGatewayTransactions`, `financialTransactions`, dan `contactMessages` yang tersinkronisasi otomatis antar-tab.

## Pemetaan Solusi dari Alur Bisnis *As-Is*

| Area | Kendala *As-Is* (Manual) | Solusi Terintegrasi di Sistem |
| :--- | :--- | :--- |
| **Pesanan (CRM)** | Order tersebar di WA & Shopee, cek stok manual, konfirmasi bayar terpisah, *shareloc* dikirim ulang tiap order. | Satu form terpadu `order.html` dengan validasi Shopee Order ID, stok *real-time*, *auto-lookup* Shareloc pelanggan, dan halaman `tracking.html`. |
| **Stok & Produksi (SCM)** | Cek stok & belanja bahan manual, nota terpisah, pemakaian bahan per masak belum terstruktur. | Pencatatan PO menambah stok & memotong kas ERP; batch masak 3 Tungku memotong bahan sesuai BOM dan menghitung HPP per unit. |
| **Keuangan (ERP)** | Pembayaran masuk & pengeluaran kas dicatat manual terpisah, rekap HPP & laba rugi lambat. | Pembayaran *gateway* & belanja PO otomatis masuk buku kas dengan kalkulasi fee, HPP, margin, dan saldo kas bersih *real-time*. |

## Kontak & Layanan Resmi

- **WhatsApp Resmi:** `0878-6799-6664`
- **Lokasi Dapur & Gerai:** Jl. Ampel, Abadijaya, Kec. Sukmajaya, Kota Depok, Jawa Barat 16417
- **Instagram Resmi:** [@rendang3tungku](https://www.instagram.com/rendang3tungku/)
- **Menu Utama:** Rendang Daging 3 Tungku (250g & 500g), Rendang Paru 3 Tungku (250g), dan Paket Hampers 3 Tungku (Daging + Paru)
- **Status Data:** Seed operasional UMKM aktif (dilengkapi fitur *Export JSON*, *Import JSON*, dan *Reset Demo Data*)

## Struktur Berkas

- `index.html` — *Landing page* storefront, Menu Andalan (*live stock*), alur CRM–SCM–ERP, dan formulir Hubungi Kami.
- `order.html` — Form pemesanan multi-kanal, *auto-lookup* CRM, *Shareloc* GPS, dan *Payment Gateway* (QRIS / VA).
- `tracking.html` — Portal pelacakan pesanan publik (Kode Order, Shopee Order ID, atau Nomor WhatsApp).
- `admin.html` — Panel Bisnis Terpadu (SCM Stok & PO, Batch 3 Tungku & Kurir, ERP Kas & Laba Rugi, CRM).
- `assets/img/` — Logo SVG 3 Tungku, foto hero banner, dan foto produk rendang.
- `css/styles.css` — Design system kustom (Crimson `#8E1717`, Gold, Warm Cream `#FAF5EE`) responsif.
- `js/config.js` — Profil UMKM, konfigurasi kanal order, tarif *Payment Gateway*, dan slot masak.
- `js/i18n.js` — Modul dwibahasa (`ID | EN`) dan persistensi pilihan bahasa di `localStorage`.
- `js/utils.js` — Utilitas sanitasi XSS, validasi nomor WA/Shopee ID/Maps URL, dan kalkulasi fee *gateway*.
- `js/seed.js` — Data awal (*seed*) produk, pemasok, bahan baku, resep BOM, dan transaksi contoh.
- `js/store.js` — *Core engine* transaksi CRM–SCM–ERP dan sinkronisasi `BroadcastChannel`.
- `js/main.js`, `js/order.js`, `js/tracking.js`, `js/admin-scm.js`, `js/admin-erp.js` — Controller UI masing-masing halaman/modul.
- `schema.sql` — Referensi skema basis data relasional SQLite / Cloudflare D1.
- `wrangler.json` — Konfigurasi *deploy* Cloudflare Pages.
- `PROMPT.md`, `docs/checklist-12-28.md`, & `docs/proses-to-be-dan-uji.md` — Dokumentasi arsitektur, rancangan proses *To-Be*, dan tabel uji integrasi.

## Tech Stack

- **Frontend:** HTML5 Semantic, CSS3 Custom Design System, Vanilla JavaScript (ES6)
- **Tipografi:** Playfair Display & Plus Jakarta Sans (Google Fonts)
- **Internasionalisasi (`i18n`):** Dukungan dwibahasa Indonesia (`ID`) & Inggris (`EN`) dengan preferensi tersimpan di `localStorage` (`r3t_lang`)
- **Database & Sync:** Browser `localStorage` (`r3t_erp_scm_crm_v1`) dan `BroadcastChannel` (`r3t_sync_bus`)
- **Hosting & CI/CD:** GitHub + Cloudflare Pages (`wrangler.json`)

## Fitur Dwibahasa (Bilingual ID/EN)

Aplikasi Rendang Daging 3 Tungku dilengkapi pengalih bahasa instan antara **Bahasa Indonesia (`ID`)** dan **Bahasa Inggris (`EN`)** yang terpasang konsisten pada bilah navigasi seluruh halaman. Pilihan bahasa pengguna tersimpan secara persisten di `localStorage` (`r3t_lang`) sehingga tetap bertahan saat berpindah halaman maupun me-refresh peramban. Seluruh terminologi navigasi, katalog menu kuliner Minang, form pemesanan, pelacakan pesanan, hingga ringkasan ERP telah diterjemahkan secara natural dan konsisten.

## Progres Milestone Pembangunan

- [x] **Tahap 1:** Arsitektur data (`store.js`, `seed.js`, `utils.js`), `schema.sql`, `wrangler.json`, tema visual & halaman utama `index.html`.
- [x] **Tahap 2:** Modul CRM, form order multi-kanal, Shopee Order ID & simulasi *Payment Gateway* (`order.html`).
- [x] **Tahap 3:** Modul SCM stok bahan baku, nota belanja PO, resep BOM, batch masak 3 Tungku & antrean kurir (`admin.html`).
- [x] **Tahap 4:** Modul ERP buku kas otomatis, HPP aktual, fee *Payment Gateway* & laporan laba rugi (`admin.html`).
- [x] **Tahap 5:** Halaman *tracking* pelanggan & pengujian integrasi menyeluruh (`tracking.html`).
- [x] **Tahap 6:** Dukungan dwibahasa **Indonesia / Inggris (`ID | EN`)** (`js/i18n.js`) dan kelengkapan aset gambar produk.
- [x] **Tahap 7:** Penyempurnaan UX (*Copy Order Code* 1-klik di invoice), ekspor buku kas ERP ke **CSV**, terjemahan penuh panel SCM/ERP/CRM, serta dokumentasi proses *To-Be* & uji integrasi.

## Tim Pengembang (Kelompok 9)

- **BLAKEDUZ (Brian Mahdi)** — Repository Owner, Integrasi ERP–SCM–CRM, Keamanan & Validasi, serta Kalkulasi Laba Rugi ERP
- **hsfeez** — Arsitektur Inti & Modul Rendang Daging 3 Tungku (CRM, SCM, ERP, Payment Gateway, Tracking & Bilingual i18n)
- **imadrafif50-afk** — Redesign UI Tema Marun–Emas & Optimasi Performa Aset Gambar (WebP)
- **ThePlayers098 (janefa)** — Pembaruan Menu Varian, Foto Produk, Logo Original & Informasi Kontak/Sosmed Resmi
- **Anggota 5** — *(Belum ada commit — isi username GitHub & peran setelah melakukan commit pertama)*
