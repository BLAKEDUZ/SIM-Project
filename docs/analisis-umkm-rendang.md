# Analisis Mitra & Rancangan Sistem — UMKM FnB Rendang

## 1. Profil Mitra & Masalah Utama
- **Mitra Bisnis:** UMKM Kuliner Rendang
- **Masalah Utama 1:** Pencatatan stok barang (bahan baku & produk rendang jadi) serta arus kas keuangan masih dilakukan secara manual di buku tulis.
- **Masalah Utama 2:** Proses pengantaran pesanan masih dilakukan via *shareloc* di WhatsApp, sehingga alamat pelanggan tercecer dan status pengiriman sulit dipantau.

---

## 2. Alur Proses Bisnis: *As-Is* vs *To-Be*

### Proses Berjalan (*As-Is*)
```mermaid
flowchart LR
    A[Pelanggan Order & Shareloc via WA] --> B[Admin Catat Manual di Buku]
    B --> C[Cek Stok Daging/Bumbu/Kemasan Manual]
    C --> D[Kurir Cari Chat Shareloc WA untuk Antar]
    D --> E[Rekap Keuangan Manual di Buku]
```

### Proses Usulan (*To-Be*)
```mermaid
flowchart LR
    A[Order Masuk di CRM + Titik Maps Tersimpan] --> B[ERP Catat Penjualan & Kas Masuk Otomatis]
    B --> C[SCM Kurangi Stok Otomatis]
    C --> D{Stok Menipis?}
    D -- Ya --> E[Buat PO ke Pemasok]
    D -- Tidak --> F[Masuk Antrean Pengiriman SCM + Rute Maps]
    F --> G[Status Update: Diantar -> Selesai]
```

---

## 3. Solusi Tiap Modul

### A. Modul CRM (`src/app/crm`)
- **Database Pelanggan & Lokasi:** Menyimpan nama, nomor WA, alamat teks, dan `maps_url` / koordinat. Pelanggan tidak perlu mengirim *shareloc* berulang kali.
- **Pemesanan & Riwayat:** Mencatat order varian rendang (misal: 250g, 500g, 1kg) dan menampilkan riwayat transaksi pelanggan serta pengajuan retur.

### B. Modul SCM (`src/app/scm`)
- **Stok Bahan Baku & Produk Jadi:** Memantau stok daging sapi, santan, bumbu, kemasan vakum, dan rendang siap jual beserta batas minimum (*min_stock*).
- **Pemasok & Purchase Order (PO):** Mencatat belanja bahan ke pemasok dan konfirmasi barang masuk gudang.
- **Manajemen Pengiriman (Pengganti Shareloc WA):** Daftar pesanan siap antar lengkap dengan tombol langsung ke Google Maps lokasi pelanggan serta update status kurir (`pending` $\rightarrow$ `in_transit` $\rightarrow$ `delivered`).

### C. Modul ERP (`src/app/erp`)
- **Kasir / POS & Pembayaran:** Konfirmasi pembayaran pesanan dan pembatalan/retur.
- **Buku Kas Otomatis:** Jurnal pemasukan (dari order lunas) dan pengeluaran (dari PO bahan baku) secara *real-time* tanpa rekap buku manual.
