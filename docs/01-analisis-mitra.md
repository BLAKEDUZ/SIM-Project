# Tahap 1 & 2: Analisis Mitra & Proses Bisnis

## 1. Profil Mitra Bisnis
- **Nama Usaha / Mitra:** *(Isi nama usaha mitra)*
- **Bidang Usaha:** *(Kuliner / Retail / Konveksi / Jasa / dll.)*
- **Lokasi:** *(Kota / Alamat singkat)*
- **Tanggal Wawancara & Observasi:** *(DD/MM/YYYY)*

---

## 2. Identifikasi Gejala & Masalah Bisnis (No. 4)
Tuliskan kendala yang dialami mitra saat ini:
1. *(Contoh: Pencatatan stok bahan masih manual di buku, sering selisih atau kehabisan mendadak)*
2. *(Contoh: Data pelanggan dan riwayat pesanan tidak tercatat, susah melakukan follow-up)*
3. *(Contoh: Rekap keuangan harian/bulanan sering memakan waktu dan rawan salah hitung)*

---

## 3. Pemetaan Proses Bisnis Berjalan / As-Is (No. 5)
Jelaskan atau buat diagram alur proses bisnis mitra sebelum menggunakan sistem.

```mermaid
flowchart LR
    A[Pelanggan Pesan via WA/Datang] --> B[Catat Manual di Nota/Buku]
    B --> C[Cek Stok Fisik ke Gudang]
    C --> D[Pembayaran Cash/Transfer]
    D --> E[Rekap Keuangan Akhir Bulan]
```

---

## 4. Analisis Akar Masalah (No. 6)
- **Aspek Manajemen:** *(Contoh: Belum ada SOP pencatatan stok minimum / reorder point)*
- **Aspek Organisasi:** *(Contoh: Pembagian tugas kasir dan gudang belum terintegrasi)*
- **Aspek Teknologi:** *(Contoh: Masih mengandalkan pencatatan kertas / Excel terpisah tanpa database terpusat)*

---

## 5. Rancangan Proses Bisnis Baru / To-Be (No. 7)
Alur baru yang terotomatisasi setelah sistem ERP–SCM–CRM diterapkan:

```mermaid
flowchart LR
    A[Pelanggan Order di Sistem CRM] --> B[Invoice Terbentuk di ERP]
    B --> C[Stok Gudang Otomatis Berkurang di SCM]
    C --> D{Stok Menipis?}
    D -- Ya --> E[Notifikasi PO ke Pemasok]
    D -- Tidak --> F[Transaksi & Riwayat Pelanggan Selesai]
```

---

## 6. Modul Solusi yang Dipilih (No. 8)
- **ERP:** Pencatatan penjualan, kas/keuangan, dan persediaan.
- **SCM:** Data pemasok, *Purchase Order* (PO), penerimaan barang gudang.
- **CRM:** Manajemen kontak pelanggan, riwayat order, dan status layanan.
