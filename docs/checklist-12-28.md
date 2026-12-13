# Dokumentasi Checklist Proyek (No. 12 s.d. No. 28) — UMKM Rendang Daging 3 Tungku

Dokumen ini memetakan kelanjutan checklist proyek agar selaras dengan implementasi kode bertahap dan siap dipresentasikan dalam laporan akhir.

## Checklist No. 12–16: Perancangan Integrasi, Database, UI & Potensi SaaS
- **No. 12 — Alur Integrasi ERP–SCM–CRM:**
  - *1 Transaksi Penjualan (`createOrder`)* -> CRM menyimpan profil & link Maps pelanggan (1x saja) + mencatat `shopee_order_id` bila berasal dari Shopee -> SCM memotong stok pouch jadi & membuat tiket pengiriman kurir -> ERP mencatat tagihan Payment Gateway dan membukukan kas masuk bersih (*gross - gateway fee*) saat pembayaran terkonfirmasi.
  - *1 Nota Belanja (`recordPurchaseOrder`)* -> SCM menambah stok bahan baku dan menghitung ulang `avgUnitCost` -> ERP mencatat pengeluaran kas otomatis.
  - *1 Batch Masak (`completeProductionBatch`)* -> SCM memotong daging, santan, bumbu, dan pouch sesuai resep BOM lalu menambah stok produk jadi -> ERP menghitung HPP aktual per pouch dan mencatat biaya overhead tungku.
- **No. 13 — Desain Database Relasional (`schema.sql`):**
  - 14 tabel relasional kompatibel **SQLite / Cloudflare D1** dengan *foreign keys*, *check constraints*, dan indeks pada `order_code`, `shopee_order_id`, dan `gateway_ref`.
- **No. 14 — Desain UI/UX Konsisten Kuliner Minang:**
  - Mengadopsi hierarki visual bersih: navbar Crimson `#8E1717`, hero foto hidangan, band cerita *Tentang Kami*, kartu *Menu Andalan* di atas kanvas krem `#FAF5EE`, badge stok real-time, form *Hubungi Kami* + tombol rute Google Maps, dan footer 4 kolom.
- **No. 15 — Potensi Pengembangan Menjadi SaaS Kuliner UMKM:**
  - Arsitektur `schema.sql` dan `js/config.js` sudah memisahkan konfigurasi bisnis dari logika transaksi, sehingga siap dikembangkan menjadi *multi-tenant SaaS* (`tenant_id` per UMKM kuliner) dengan integrasi webhook asli Midtrans/Xendit, sinkronisasi API Shopee Open Platform, dan Cloudflare D1 + Workers untuk database cloud.
- **No. 16 — Setup Repository GitHub & Cloudflare Pages:**
  - Dikonfigurasi via `wrangler.json` (`pages_build_output_dir: "."`) dan `.gitignore` agar setiap tahap dapat di-commit bertahap dan otomatis ter-deploy saat `git push`.

## Checklist No. 17–24: Implementasi Modul & Keamanan Input
- **No. 17–20 — Modul CRM, SCM, ERP & Tracking:**
  - Fondasi engine dan kontrak fungsi telah diimplementasikan di `js/store.js`, disusul UI khusus per halaman pada Tahap 2–5.
- **No. 21–22 — Sinkronisasi Lintas Tab & Payment Gateway + Shopee ID:**
  - Menggunakan `localStorage` + `BroadcastChannel('r3t_sync_bus')` + event `storage` agar perubahan stok di `admin.html` atau order baru di `order.html` langsung memperbarui tampilan `index.html` dan `tracking.html`.
- **No. 23–24 — Keamanan & Validasi Input (`js/utils.js`):**
  - Sanitasi output HTML (`escapeHtml`) di seluruh template dinamis untuk mencegah XSS.
  - Validasi wajib nomor HP Indonesia (`628...`), format `Shopee Order ID` (12–20 karakter alfanumerik), validasi URL Google Maps / koordinat, serta penolakan angka negatif atau stok kurang dari jumlah beli.

## Checklist No. 25–28: Skenario Uji Integrasi & Kesiapan Deploy
| ID Uji | Skenario | Hasil yang Diharapkan (CRM + SCM + ERP) |
| :--- | :--- | :--- |
| **UJI-01** | Order via Web pakai **QRIS** lalu konfirmasi bayar | Stok pouch berkurang di SCM, tiket kurir terbentuk, invoice `PG-QRIS-...` berubah `paid`, dan kas masuk bersih (dikurangi fee 0,7%) masuk ERP. |
| **UJI-02** | Order via **Shopee** dengan `Shopee Order ID` | Order ditolak jika `Shopee Order ID` kosong atau duplikat; jika valid, tersimpan di CRM & terhubung ke settlement ShopeePay di ERP. |
| **UJI-03** | Repeat Order pelanggan lama via **WhatsApp** | Sistem mengenali nomor WA pelanggan, otomatis mengisi alamat & link Google Maps tanpa minta *shareloc* ulang. |
| **UJI-04** | Catat Nota Belanja & Jalankan **Batch Masak 3 Tungku** | Belanja menambah stok daging/santan & kas keluar ERP; Batch masak memotong bahan sesuai BOM, menambah stok produk jadi, dan memperbarui `unitHpp`. |
| **UJI-05** | Pembatalan Order yang sudah dibayar | Stok produk jadi kembali ke SCM, pengiriman dibatalkan, dan jurnal *refund* tercatat di ERP. |
