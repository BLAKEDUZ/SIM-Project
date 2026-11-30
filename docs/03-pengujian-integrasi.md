# Tahap 5: Pengujian Integrasi & Keamanan

## Checklist Keamanan (No. 22)
- [ ] API Key dan kredensial database disimpan di `.env` (tidak di-commit ke GitHub).
- [ ] Password pengguna di-hash (bcrypt / Argon2).
- [ ] Validasi input dan proteksi akses antar role/tenant.

---

## Tabel Uji Integrasi (No. 23)
*Menguji apakah satu transaksi otomatis memperbarui modul ERP, SCM, dan CRM.*

| No | Skenario Uji | Langkah Pengujian | Hasil yang Diharapkan | Hasil Aktual | Status |
|----|--------------|-------------------|-----------------------|--------------|--------|
| 1 | **Pelanggan memesan produk/layanan** | Buat pesanan baru pada modul CRM/Kasir | Pesanan tercatat dengan status *Pending/Paid* | - | ⏳ Pending |
| 2 | **Stok bahan/barang menipis $\rightarrow$ pemesanan ke pemasok** | Buat transaksi hingga stok $\le$ batas minimum | Sistem memunculkan alert stok menipis & draft PO ke pemasok | - | ⏳ Pending |
| 3 | **Barang dari pemasok diterima di gudang** | Konfirmasi penerimaan PO di modul SCM | Jumlah stok di gudang/ERP otomatis bertambah | - | ⏳ Pending |
| 4 | **Pembayaran / transaksi tercatat di keuangan** | Selesaikan pembayaran order atau bayar PO | Jurnal kas masuk/keluar di modul ERP otomatis bertambah | - | ⏳ Pending |
| 5 | **Riwayat transaksi pelanggan diperbarui** | Cek profil pelanggan di modul CRM | Daftar histori pembelian pelanggan menampilkan transaksi terbaru | - | ⏳ Pending |
| 6 | **Pembatalan / retur pesanan** | Ajukan pembatalan/retur pada pesanan selesai | Stok produk kembali bertambah (SCM) & kas disesuaikan (ERP) | - | ⏳ Pending |

---

## Log Trial & Error Bersama Mitra (No. 24)
| Tanggal | Temuan / Masukan Mitra | Perbaikan yang Dilakukan | Status |
|---------|------------------------|--------------------------|--------|
| - | - | - | - |
