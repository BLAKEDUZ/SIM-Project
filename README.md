# SIM-Project — Rendang Daging 3 Tungku (CRM, SCM & ERP)

Aplikasi web multi-halaman untuk **UMKM Rendang Daging 3 Tungku** yang menyatukan pencatatan pesanan multi-kanal (WhatsApp, Shopee ID, Web), stok bahan baku & batch masak 3 Tungku, pelacakan kurir berbasis *shareloc* Google Maps, *Payment Gateway* (QRIS / Virtual Account / E-Wallet), serta buku kas & laporan laba rugi otomatis.

## Halaman Utama
- `index.html` — Storefront utama, Menu Andalan (stok real-time), profil 3 Tungku, dan formulir Hubungi Kami.
- `order.html` — Checkout multi-kanal (Web, WhatsApp, Shopee Order ID, Kasir Langsung), Shareloc 1x simpan & Payment Gateway.
- `tracking.html` — Lacak status pesanan & pengiriman kurir via Kode Order, Shopee Order ID, atau WhatsApp.
- `admin.html` — Panel Bisnis Terpadu (SCM stok & PO, batch masak 3 Tungku, antrean kurir, ERP kas & laba rugi, CRM).

## Cara Menjalankan Secara Lokal
```bash
python -m http.server 8788
```
Lalu buka `http://localhost:8788`.

## Progres Milestone Pembangunan
- [x] **Tahap 1:** Arsitektur data (`store.js`, `seed.js`, `utils.js`), `schema.sql`, `wrangler.json`, tema visual & halaman utama `index.html`.
- [x] **Tahap 2:** Modul CRM, form order multi-kanal, Shopee Order ID & simulasi Payment Gateway (`order.html`).
- [x] **Tahap 3:** Modul SCM stok bahan baku, nota belanja PO, resep BOM, batch masak 3 Tungku & antrean kurir (`admin.html`).
- [x] **Tahap 4:** Modul ERP buku kas otomatis, HPP aktual, fee Payment Gateway & laporan laba rugi (`admin.html`).
- [x] **Tahap 5:** Halaman tracking pelanggan & pengujian integrasi menyeluruh (`tracking.html`).
- [x] **Tahap 6:** Dukungan dwibahasa **Indonesia / Inggris (ID | EN)** (`js/i18n.js`) di seluruh halaman serta kelengkapan aset gambar produk.
