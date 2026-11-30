# Proyek Integrasi ERP – SCM – CRM (Kelompok 9)

Sistem informasi terintegrasi (ERP, SCM, CRM) berbasis web yang dirancang untuk mendigitalisasi operasional mitra bisnis dengan potensi pengembangan menjadi platform **SaaS (Software as a Service)**.

---

## 📊 Status & Progress Checklist

### Tahap 1: Mitra
- [x] **1.** Pilih mitra bisnis (harus beda dari kelompok lain)
- [x] **2.** Konfirmasi mitra ke grup kelas / dosen
- [x] **3.** Wawancara & observasi awal ke mitra

### Tahap 2: Analisis
- [ ] **4.** Identifikasi gejala / masalah bisnis mitra
- [ ] **5.** Petakan proses bisnis berjalan (*As-Is*)
- [ ] **6.** Analisis akar masalah (manajemen / organisasi / teknologi)
- [ ] **7.** Rancang proses bisnis baru (*To-Be*)
- [ ] **8.** Tentukan modul solusi (sesuai masalah mitra)

### Tahap 3: Desain
- [ ] **9.** Rancang modul ERP (penjualan, persediaan, keuangan, dll.)
- [ ] **10.** Rancang modul SCM (pemasok, pengadaan, gudang, dll.)
- [ ] **11.** Rancang modul CRM (pelanggan, pesanan, riwayat, layanan)
- [ ] **12.** Rancang alur integrasi ERP–SCM–CRM (diagram)
- [ ] **13.** Desain database & tampilan (UI)
- [ ] **14.** Rencana potensi SaaS (bisa dipakai / dijual ke bisnis lain)

### Tahap 4: Pengembangan
- [ ] **15.** Setup tools: AI coding assistant, Cloudflare, repo
- [ ] **16.** Bangun modul ERP
- [ ] **17.** Bangun modul SCM
- [ ] **18.** Bangun modul CRM
- [ ] **19.** Hubungkan ERP, SCM & CRM (transaksi saling update)
- [ ] **20.** Fitur AI via API *(opsional)*
- [ ] **21.** Payment gateway sandbox *(opsional)*

### Tahap 5: Keamanan & Uji
- [ ] **22.** Amankan API key & data sensitif pelanggan
- [ ] **23.** Uji integrasi (6 skenario utama)
- [ ] **24.** Trial & error bersama mitra, lalu perbaikan

### Tahap 6: Finalisasi
- [ ] **25.** Deploy website (SaaS)
- [ ] **26.** Susun laporan / dokumentasi
- [ ] **27.** Siapkan presentasi
- [ ] **28.** Kumpulkan tugas (minggu terakhir UAS)

---

## 🔗 Skenario Uji Integrasi (Otomatisasi Antar Modul)

| No | Skenario Uji | Status |
|----|--------------|--------|
| 1 | Pelanggan memesan produk/layanan | ⏳ Belum Diuji |
| 2 | Stok bahan/barang menipis $\rightarrow$ pemesanan ke pemasok | ⏳ Belum Diuji |
| 3 | Barang dari pemasok diterima di gudang | ⏳ Belum Diuji |
| 4 | Pembayaran / transaksi tercatat di keuangan | ⏳ Belum Diuji |
| 5 | Riwayat transaksi pelanggan diperbarui | ⏳ Belum Diuji |
| 6 | Pembatalan / retur pesanan | ⏳ Belum Diuji |

---

## 📁 Struktur Dokumentasi & Proyek

```text
├── .github/                  # Template Issue & Pull Request
├── docs/
│   ├── 01-analisis-mitra.md  # Hasil wawancara, As-Is, Akar Masalah, To-Be
│   ├── 02-desain-sistem.md   # Rancangan ERP, SCM, CRM, ERD, & Potensi SaaS
│   └── 03-pengujian-integrasi.md # Log hasil uji integrasi 6 skenario
├── src/                      # (Akan diisi kode aplikasi ERP-SCM-CRM)
├── .gitignore
└── README.md
```

---

## 👥 Anggota Kelompok 9
- **Anggota 1:** *(Isi Nama & NIM)* — Role: *(Contoh: Modul CRM & UI)*
- **Anggota 2:** *(Isi Nama & NIM)* — Role: *(Contoh: Modul SCM & Gudang)*
- **Anggota 3:** *(Isi Nama & NIM)* — Role: *(Contoh: Modul ERP & Integrasi)*
