# Analisis Bisnis & Perancangan Solusi — UMKM FnB Rendang

Dokumen ini mencakup keseluruhan tahap analisis mitra (**Tahap 1 & Tahap 2**) untuk studi kasus **UMKM Kuliner Rendang**, mulai dari identifikasi gejala masalah, pemetaan proses bisnis berjalan (*As-Is*), analisis akar masalah, rancangan proses bisnis usulan (*To-Be*), hingga penentuan modul solusi terintegrasi **ERP – SCM – CRM**.

---

## 1. Profil Mitra Bisnis
- **Bidang Usaha:** UMKM Kuliner / FnB (Produksi & Penjualan Rendang Kemasan serta Porsi Siap Saji)
- **Produk Utama:** Rendang Daging Sapi (varian kemasan 250g, 500g, 1kg)
- **Bahan Baku Kritis:** Daging sapi segar, santan kelapa, cabai, rempah-rempah, kemasan vakum
- **Kanal Penjualan Saat Ini:** Pemesanan langsung & WhatsApp

---

## 2. Identifikasi Gejala & Masalah Utama Mitra

Berdasarkan observasi operasional harian mitra UMKM Rendang, ditemukan **2 masalah inti** yang menghambat efisiensi dan skalabilitas usaha:

### Masalah 1: Pencatatan Stok Barang & Keuangan Masih Manual di Buku
- **Gejala di Lapangan:**
  - Stok bahan baku (daging, santan, bumbu, kemasan) dan stok rendang jadi dicatat di buku tulis terpisah dan tidak langsung diperbarui setiap ada penjualan atau pemakaian produksi.
  - Pencatatan uang masuk (penjualan) dan uang keluar (belanja pasar/pemasok) masih ditulis tangan di buku kas harian.
- **Dampak Bisnis:**
  - Stok sering selisih antara catatan buku dengan kondisi fisik di dapur/gudang; bahan baku bisa habis mendadak saat ada pesanan besar.
  - Pemilik usaha kesulitan mengetahui laba bersih harian/mingguan secara *real-time* dan rawan salah hitung saat rekap bulanan.
  - Tidak ada data historis yang rapi untuk memprediksi kapan harus belanja ulang (*reorder*).

### Masalah 2: Proses Pengantaran Pesanan Masih Dilakukan via *Shareloc* di WhatsApp
- **Gejala di Lapangan:**
  - Setiap pelanggan memesan, admin meminta pelanggan mengirim *share location* melalui chat WhatsApp.
  - Admin meneruskan (forward) pesan *shareloc* dan detail pesanan secara manual ke kurir melalui grup atau chat WhatsApp.
- **Dampak Bisnis:**
  - Titik lokasi dan alamat pelanggan sering tenggelam/tercecer di tumpukan chat WhatsApp, terutama saat jam ramai.
  - Pelanggan langganan harus mengirim *shareloc* berulang kali setiap kali memesan ulang.
  - Admin dan pelanggan tidak memiliki visibilitas status pengiriman secara terstruktur (apakah pesanan masih dimasak/dikemas, sedang diantar kurir, atau sudah diterima).

---

## 3. Pemetaan Proses Bisnis Berjalan (*As-Is*)

Berikut alur kerja operasional UMKM Rendang saat ini sebelum menggunakan sistem terintegrasi:

```mermaid
flowchart TD
    A([Pelanggan Pesan via WhatsApp]) --> B[Admin Balas Chat & Minta Shareloc WA]
    B --> C[Admin Catat Pesanan & Pembayaran di Buku Tulis]
    C --> D[Cek Stok Rendang / Bahan Baku Secara Fisik ke Dapur]
    D --> E{Stok Cukup?}
    E -- Tidak --> F[Belanja Dadakan ke Pasar / Pemasok & Catat di Buku Pengeluaran]
    F --> G[Proses Produksi / Kemas Rendang]
    E -- Ya --> G
    G --> H[Admin Forward Chat Shareloc & Alamat ke Kurir via WA]
    H --> I[Kurir Antar Pesanan Berdasarkan Chat WA]
    I --> J[Kurir Kabari Admin via WA Jika Sudah Sampai]
    J --> K[Admin Rekap Ulang Buku Penjualan & Pengeluaran di Akhir Minggu/Bulan]
    K --> L([Selesai])
```

---

## 4. Analisis Akar Masalah (*Root Cause Analysis*)

| Aspek | Masalah 1: Stok & Keuangan Manual di Buku | Masalah 2: Pengantaran via Shareloc WhatsApp |
| :--- | :--- | :--- |
| **Manajemen** | Belum ada standar *reorder point* (batas stok minimum) dan belum ada SOP tutup kas harian yang terhubung dengan keluar-masuknya barang. | Belum ada SOP penjadwalan dan pelacakan status pengantaran (*delivery tracking*) yang baku antara admin dan kurir. |
| **Organisasi** | Pencatatan dapur/gudang, kasir, dan pembukuan pemilik berjalan sendiri-sendiri tanpa sinkronisasi otomatis. | Ketergantungan tinggi pada satu admin untuk membaca, menyalin, dan meneruskan lokasi dari chat WhatsApp ke kurir. |
| **Teknologi** | Belum memiliki sistem basis data terpusat; masih mengandalkan buku fisik yang tidak bisa melakukan kalkulasi atau pemotongan stok otomatis. | Tidak ada database alamat & titik koordinat pelanggan serta belum ada dashboard antrean pengiriman untuk kurir. |

---

## 5. Rancangan Proses Bisnis Usulan (*To-Be*)

Dengan sistem terintegrasi **ERP – SCM – CRM (`RendangFlow`)**, seluruh transaksi, stok, kas, dan pengantaran saling terhubung otomatis:

```mermaid
flowchart TD
    A([Pelanggan Pesan di Sistem / Input Admin]) --> B[CRM: Ambil Data Pelanggan & Titik Google Maps Tersimpan]
    B --> C{Pelanggan Baru?}
    C -- Ya --> D[Simpan Alamat & Link/Koordinat Google Maps Sekali Saja]
    D --> E[Buat Order Baru di Sistem]
    C -- Tidak --> E
    E --> F[ERP: Catat Penjualan & Pemasukan di Buku Kas Otomatis]
    F --> G[SCM: Potong Stok Produk Rendang Otomatis]
    G --> H{Stok <= Batas Minimum?}
    H -- Ya --> I[SCM: Muncul Peringatan & Buat PO ke Pemasok]
    I --> J[Barang Datang -> Stok Bertambah & ERP Catat Kas Keluar]
    H -- Tidak --> K[SCM: Pesanan Masuk Antrean Pengiriman Kurir]
    J --> K
    K --> L[Kurir Buka Daftar Antar + Klik Rute Google Maps Langsung]
    L --> M[Update Status: Menunggu -> Sedang Diantar -> Selesai]
    M --> N[CRM: Riwayat Transaksi & Status Pelanggan Otomatis Terbarui]
    N --> O([Selesai])
```

---

## 6. Jawaban Solusi Detail & Penentuan Modul

### A. Solusi untuk Masalah 1 (Stok & Keuangan Manual $\rightarrow$ Otomatis & *Real-Time*)
1. **Otomatisasi Pemotongan & Penambahan Stok (SCM $\leftrightarrow$ ERP):**
   - Setiap kali pesanan dibuat/dibayar, stok produk rendang jadi otomatis berkurang sesuai jumlah pembelian.
   - Setiap bahan baku (daging, santan, bumbu, kemasan) memiliki parameter `min_stock`. Jika stok menipis, sistem memberi peringatan dan mempermudah pembuatan *Purchase Order* (PO) ke pemasok.
   - Saat barang dari pemasok diterima di gudang/dapur, stok otomatis bertambah.
2. **Buku Kas Otomatis Pengganti Buku Tulis (ERP):**
   - Setiap transaksi penjualan berstatus `paid` otomatis tercatat sebagai **Pemasukan (`income`)** di tabel `financial_transactions`.
   - Setiap PO bahan baku yang dibayarkan ke pemasok otomatis tercatat sebagai **Pengeluaran (`expense`)**.
   - Jika terjadi pembatalan atau retur pesanan, sistem otomatis mengembalikan stok dan menyesuaikan saldo kas.
   - Pemilik langsung melihat total omzet, pengeluaran, dan laba bersih tanpa menghitung ulang dari buku tulis.

### B. Solusi untuk Masalah 2 (Shareloc WA $\rightarrow$ Database Lokasi & Panel Pengiriman Terstruktur)
1. **Penyimpanan Titik Lokasi di Profil Pelanggan (CRM):**
   - Data pelanggan (`customers`) menyimpan alamat teks lengkap beserta `maps_url` (dan/atau koordinat `latitude`, `longitude`).
   - Pelanggan cukup memberikan lokasi **satu kali** saat pertama kali memesan; pada pemesanan berikutnya lokasi langsung otomatis terisi.
2. **Antrean Pengiriman & Tracking Status (SCM):**
   - Setiap pesanan yang siap dikirim otomatis masuk ke tabel `deliveries` (modul Pengiriman SCM) berisi nama pelanggan, nomor WA, alamat, dan tombol **"Buka Rute Google Maps"**.
   - Kurir/admin cukup mengubah status pengantaran secara berurutan:
     `waiting_pickup` (Menunggu Kurir) $\rightarrow$ `in_transit` (Sedang Diantar) $\rightarrow$ `delivered` (Selesai Diterima).
   - Tidak ada lagi chat *shareloc* yang tenggelam di WhatsApp.

---

## 7. Ringkasan Pembagian Modul Solusi

| Modul | Fokus Utama | Tabel Database Terkait | Masalah yang Diselesaikan |
| :--- | :--- | :--- | :--- |
| **CRM** | Data pelanggan, simpan titik Maps, input order, riwayat transaksi & retur | `customers`, `orders`, `order_items` | Masalah 2 (alamat & lokasi tersimpan permanen) |
| **SCM** | Stok bahan baku & produk jadi, alert stok menipis, PO pemasok, antrean pengiriman kurir | `items`, `suppliers`, `purchase_orders`, `deliveries` | Masalah 1 (stok terpantau) & Masalah 2 (pengiriman terstruktur) |
| **ERP** | Kasir/POS, verifikasi pembayaran, buku kas pemasukan & pengeluaran otomatis, laporan laba rugi | `orders`, `financial_transactions` | Masalah 1 (keuangan otomatis tanpa buku manual) |

---

## 8. Alur Integrasi Antar Modul (1 Transaksi Memperbarui 3 Modul)

```mermaid
sequenceDiagram
    autonumber
    participant Pelanggan as Pelanggan / CRM
    participant ERP as ERP (Kasir & Keuangan)
    participant SCM as SCM (Stok & Pengiriman)

    Pelanggan->>ERP: Buat pesanan rendang (pilih pelanggan & lokasi tersimpan)
    ERP->>ERP: Catat pemasukan otomatis di Buku Kas
    ERP->>SCM: Kurangi stok produk rendang
    SCM-->>ERP: Cek apakah stok <= batas minimum (Alert PO jika menipis)
    ERP->>SCM: Buat tiket antrean pengiriman (lengkap dengan link Maps)
    SCM->>Pelanggan: Update status pengiriman (Diantar -> Selesai) & perbarui riwayat
```
