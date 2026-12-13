# PROMPT & Arsitektur Sistem — UMKM Rendang Daging 3 Tungku

Dokumen acuan arsitektur proyek multi-halaman terintegrasi **CRM – SCM – ERP** untuk **UMKM Rendang Daging 3 Tungku** yang siap di-deploy ke **Cloudflare Pages** melalui GitHub.

## 1. Struktur Arsitektur Multi-Halaman & Modul
- `index.html` + `js/main.js` — Beranda storefront, profil dapur 3 Tungku, katalog *Menu Andalan* (terhubung real-time ke stok SCM), form *Hubungi Kami*, serta utilitas Export/Import/Reset JSON.
- `order.html` *(Tahap 2)* — Modul **CRM & Checkout Payment Gateway**: input pesanan multi-kanal (`Web`, `WhatsApp`, `Shopee`), validasi wajib `Shopee Order ID` untuk transaksi Shopee, *autofill* data pelanggan lama & *shareloc* Google Maps 1x simpan, serta simulasi invoice **Payment Gateway** (QRIS Dinamis, VA BCA/BRI/Mandiri, OVO/DANA, ShopeePay, COD).
- `admin.html` *(Tahap 3 & 4)* — Panel Terpadu **SCM & ERP**:
  - **SCM**: Pantau stok produk jadi & bahan baku (daging, paru, santan, cabai, rempah, pouch vakum), catat nota belanja pemasok (*Purchase Order*), jalankan jadwal *Batch Masak 3 Tungku* (potong bahan sesuai BOM -> tambah stok jadi -> hitung HPP per batch), serta manajemen antrean pengiriman kurir + tombol rute Google Maps.
  - **ERP**: Buku kas pemasukan & pengeluaran otomatis, rekonsiliasi biaya *Payment Gateway* (gross vs fee vs net), kalkulasi HPP, dan laporan Laba/Rugi real-time.
- `tracking.html` *(Tahap 5)* — Halaman pelacakan status pesanan bagi pelanggan menggunakan **Kode Order (`R3T-...`)**, **Shopee Order ID**, atau **Nomor WhatsApp**, menampilkan timeline produksi hingga pengiriman kurir.

## 2. Aturan Sinkronisasi Lintas Modul (`js/store.js`)
1. **Satu Order Baru (`createOrder`)**:
   - **CRM**: Simpan/update profil pelanggan dan titik `maps_url` (hanya diminta 1x pada order pertama), catat kanal + `shopee_order_id`.
   - **SCM**: Potong stok produk jadi (`products.stockQty`) dan buat tiket antrean kurir (`deliveries`).
   - **ERP**: Buat invoice `paymentGatewayTransactions`; jika langsung lunas, otomatis catat arus kas masuk (`financialTransactions`) beserta potongan fee gateway.
2. **Belanja Bahan Baku (`recordPurchaseOrder`)**:
   - **SCM**: Tambah stok `rawMaterials` + hitung ulang rata-rata tertimbang harga bahan (`avgUnitCost`).
   - **ERP**: Otomatis catat pengeluaran kas di `financialTransactions`.
3. **Batch Masak 3 Tungku (`completeProductionBatch`)**:
   - **SCM**: Kurangi stok bahan baku sesuai resep BOM (`productRecipes`) dan tambah stok produk jadi.
   - **ERP**: Hitung total biaya bahan + overhead tungku menjadi `unitHpp` aktual dan catat biaya overhead produksi.
4. **Pembatalan Order (`cancelOrder`)**:
   - **SCM**: Kembalikan stok produk ke inventori & batalkan antrean kurir.
   - **ERP**: Jika sudah terbayar, otomatis catat jurnal *refund* agar kas tetap seimbang.

## 3. Estetika UI/UX
Mengadaptasi palet kuliner Minang yang hangat dan bersih:
- Crimson Maroon `#8E1717` untuk navbar, hero overlay, band cerita, dan footer 4 kolom.
- Warm Cream `#FAF5EE` untuk kanvas konten dengan kartu putih `#FFFFFF`, batas halus `#E7DCCE`, serta aksen emas `#C99A3B` dan indikator Shopee `#EE4D2D`.
- Tipografi: *Playfair Display* untuk judul editorial dan *Plus Jakarta Sans* + `tabular-nums` untuk data operasional dan nominal Rupiah.
