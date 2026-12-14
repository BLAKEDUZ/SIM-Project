# Rancangan Proses Bisnis Baru (*To-Be*) & Checklist Uji Integrasi — Rendang Daging 3 Tungku

Dokumen ini melengkapi pemetaan alur *As-Is* menjadi proses *To-Be* yang sudah diimplementasikan pada sistem web **Rendang Daging 3 Tungku (CRM–SCM–ERP)**.

---

## 1. Proses Bisnis Baru (*To-Be*)

### A. Modul Pesanan & Pelanggan (CRM)
1. Pelanggan atau admin memilih kanal pesanan di `order.html` (*Web Storefront*, *WhatsApp*, *Shopee Sync ID*, atau *Kasir Langsung*).
2. Nomor WhatsApp pelanggan langsung dicek melalui **Auto-Lookup CRM** — jika pelanggan lama, nama, alamat, dan titik Google Maps (*Shareloc 1x Simpan*) terisi otomatis.
3. Stok produk tampil *real-time* dari SCM sehingga tidak terjadi salah info ketersediaan.
4. Pembayaran diproses melalui **Payment Gateway Sandbox** (QRIS Dinamis, VA BCA/BRI/Mandiri, OVO/DANA, ShopeePay, Transfer Manual, atau COD) dan langsung menerbitkan Kode Order (`R3T-YYYYMMDD-XXX`) yang bisa dilacak mandiri di `tracking.html`.

### B. Modul Stok Bahan Baku & Produksi (SCM)
1. Pembelian bahan pasar dicatat pada form **Nota Belanja (PO)** di `admin.html` → stok bahan baku bertambah otomatis beserta rata-rata harga beli, sekaligus mencatat pengeluaran kas di ERP.
2. Saat **Batch Masak 3 Tungku** dijalankan, sistem menghitung pemakaian bahan sesuai resep (**BOM**) dan memotong stok bahan baku otomatis, menambah stok produk jadi, serta menghitung **HPP aktual per unit**.
3. Pesanan siap kirim masuk ke **Antrean Pengiriman Kurir** lengkap dengan tombol rute Google Maps dan sinkronisasi status ke halaman `tracking.html`.

### C. Modul Keuangan & Akuntansi (ERP)
1. Setiap konfirmasi pembayaran pesanan otomatis masuk ke **Buku Kas Otomatis** (`income`) beserta pemotongan biaya layanan *gateway*.
2. Pengeluaran belanja PO, overhead masak 3 Tungku, dan biaya operasional lain tercatat sebagai `expense`.
3. Laporan **Laba Rugi, HPP, Margin, dan Saldo Kas Bersih** diperbarui *real-time* dan dapat diekspor ke **CSV (Excel)** maupun **JSON Backup**.

---

## 2. Tabel Uji Integrasi (Tahap Keamanan & Uji)

| No | Skenario Pengujian | Modul Terlibat | Hasil yang Diharapkan | Status |
| :---: | :--- | :--- | :--- | :---: |
| 1 | Buat pesanan baru di `order.html` dengan QRIS & konfirmasi lunas | CRM + SCM + ERP | Stok produk jadi berkurang, antrean kurir dibuat, kas masuk & fee gateway tercatat di ERP. | Lulus |
| 2 | Cek *Auto-Lookup* pelanggan lama dengan nomor WA yang sama | CRM | Nama, alamat, dan link *Shareloc* terisi otomatis tanpa input ulang. | Lulus |
| 3 | Input Nota Belanja (PO) bahan baku di `admin.html` | SCM + ERP | Stok bahan baku bertambah, pengeluaran kas tercatat di buku kas ERP. | Lulus |
| 4 | Eksekusi Batch Masak 3 Tungku (BOM) | SCM + ERP | Bahan baku terpotong sesuai resep, stok produk jadi bertambah, HPP/unit terhitung. | Lulus |
| 5 | Lacak pesanan di `tracking.html` via Kode Order / Shopee ID / WA | CRM + SCM | Status terbaru dan timeline proses muncul akurat sesuai pembaruan admin. | Lulus |
| 6 | Uji ganti bahasa **ID ↔ EN** dan pindah antar halaman | i18n (`js/i18n.js`) | Seluruh UI, produk, dan status berubah ke Inggris & tersimpan di `localStorage`. | Lulus |
| 7 | Export buku kas ERP ke CSV & backup JSON | ERP | File `.csv` dan `.json` terunduh valid tanpa error. | Lulus |
