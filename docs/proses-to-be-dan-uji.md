# Rancangan Proses Bisnis Baru (*To-Be*) & Checklist Uji Integrasi — Rendang Daging 3 Tungku

Dokumen ini melengkapi pemetaan alur *As-Is* menjadi proses *To-Be* yang sudah diimplementasikan pada sistem web **Rendang Daging 3 Tungku (CRM–SCM–ERP)**.

---

## 1. Proses Bisnis Baru (*To-Be*)

### A. Modul Pesanan & Pelanggan (CRM)
1. Pelanggan atau admin memilih kanal pesanan di `order.html` (*Website Resmi*, *WhatsApp*, *Shopee Sync ID*, atau *Kasir Langsung*).
2. Nomor WhatsApp pelanggan langsung dicek melalui **Auto-Lookup CRM** — jika pelanggan lama, nama, alamat, dan titik Google Maps (*Shareloc 1x Simpan*) beserta ringkasan histori order terisi otomatis.
3. Stok produk tampil *real-time* dari SCM sehingga tidak terjadi salah info ketersediaan.
4. Pembayaran diproses melalui **Payment Gateway Sandbox** (QRIS Dinamis, VA BCA/BRI/Mandiri, OVO/DANA, ShopeePay, Transfer Manual, atau COD) dan langsung menerbitkan Kode Order (`R3T-YYYYMMDD-XXX`) yang bisa dilacak, dikonfirmasi pembayarannya, dan dikonfirmasi selesai diterima mandiri oleh pelanggan di `tracking.html`.
5. Setiap pembuatan, pelunasan, pembatalan, maupun penyelesaian pesanan otomatis memperbarui `totalOrders`, `completedOrders`, `totalSpent`, `lastOrderCode`, `lastOrderStatus`, dan `lastOrderAt` pada profil pelanggan CRM.

### B. Modul Stok Bahan Baku & Produksi (SCM)
1. Pembelian bahan pasar dicatat pada form **Nota Belanja (PO)** di `admin.html` → stok bahan baku (`rawMaterials`) bertambah otomatis beserta rata-rata tertimbang harga beli (`avgUnitCost`), sekaligus mencatat pengeluaran kas di ERP.
2. Saat **Batch Masak 3 Tungku** dijalankan, sistem menghitung pemakaian bahan sesuai resep (**BOM**) dan memotong stok bahan baku otomatis, menambah stok produk jadi (`products.stockQty`), serta menghitung **HPP aktual per unit**.
3. Saat pesanan dibuat di `order.html`, stok produk jadi di gudang SCM otomatis terpotong dan antrean **Pengiriman Kurir (`deliveries`)** dibuat lengkap dengan rute Google Maps serta sinkronisasi status (`Kemas Vakum`, `Berangkatkan`, `Tandai Diterima`) ke `tracking.html`.

### C. Modul Keuangan & Akuntansi (ERP)
1. Setiap konfirmasi pembayaran pesanan (`confirmPaymentGateway` atau centang lunas langsung di `order.html`) otomatis masuk ke **Buku Kas Otomatis** (`income`) beserta pemotongan biaya layanan *gateway*.
2. Untuk pesanan **COD**, saat kurir atau pelanggan menandai pesanan **Selesai Diterima (`delivered`)**, tagihan COD otomatis dilunaskan ke *Payment Gateway Log*, Buku Kas ERP (`income`), dan `totalSpent` pelanggan CRM.
3. Pengeluaran belanja PO, *overhead* masak 3 Tungku, *refund* pembatalan pesanan lunas, dan biaya operasional lain tercatat sebagai `expense`.
4. Laporan **Laba Rugi, HPP, Margin, dan Saldo Kas Bersih** (beserta *views* relasional `v_crm_customer_summary`, `v_scm_stock_alerts`, `v_erp_financial_summary` pada `schema.sql`) diperbarui *real-time* dan dapat diekspor ke **CSV (Excel)** maupun **JSON Backup**.

---

## 2. Tabel Skenario Uji Integrasi (ERP, SCM, CRM)

| ID Uji | Modul Terlibat | Skenario Pengujian & Alur Halaman | Prasyarat / Input Uji | Hasil yang Diharapkan (Sinkronisasi ERP, SCM & CRM) | Status |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **IT-01** | **CRM + SCM + ERP** | **Buat Pesanan Baru (Web + QRIS Pending) → Pelunasan Webhook**<br>(`order.html` → `admin.html`) | Pelanggan baru (`0812...`), pilih produk stok > 0, metode `QRIS`, centang *lunas* = tidak dicentang; lalu klik *Simulasikan Pembayaran Lunas*. | **SCM:** Stok produk jadi berkurang, tiket kurir `waiting_pickup` terbentuk.<br>**CRM:** Profil pelanggan & *Shareloc* tersimpan (`totalOrders = 1`), setelah lunas `totalSpent` bertambah & status order menjadi `confirmed`.<br>**ERP:** Invoice `PG-QRIS-...` berubah `pending → paid`, kas masuk bersih (`gross - fee 0,7%`) masuk Buku Kas ERP. | Siap Uji |
| **IT-02** | **CRM + SCM + ERP** | **Pesanan Kanal Shopee dengan Validasi Shopee Order ID**<br>(`order.html` → `admin.html` → `tracking.html`) | Pilih kanal `Shopee (Sync ID)`, uji ID kosong/duplikat, lalu isi ID valid 12–20 alfanumerik (`2612168K9M2P1Q`) + `ShopeePay`. | **CRM:** Input kosong/duplikat ditolak; ID valid tersimpan di `orders` & `customers.shopeeUsername`, terlacak via Shopee ID di `tracking.html`.<br>**SCM:** Stok produk terpotong & antrean `Kurir Shopee` dibuat.<br>**ERP:** Otomatis berstatus `paid` (`shopee_settlement`) dikurangi fee 2%. | Siap Uji |
| **IT-03** | **CRM + SCM + ERP** | **Pesanan Kanal Kasir Langsung (*Walk-In / POS*) & Pengambilan di Dapur**<br>(`order.html` → `tracking.html`) | Pilih kanal `Kasir Langsung` (`direct`), `fulfillmentType = pickup`, centang lunas langsung. | **CRM:** Order tercatat berkanal `direct` dan pelanggan dapat menyelesaikan konfirmasi ambil di `tracking.html`.<br>**SCM:** Ongkir Rp 0, stok produk berkurang, tiket `Ambil di Dapur Kemang` dibuat.<br>**ERP:** Kas masuk tercatat otomatis sesuai metode bayar terpilih. | Siap Uji |
| **IT-04** | **CRM + SCM + ERP** | **Penyelesaian Pesanan COD oleh Kurir / Pelanggan (Auto-Settlement)**<br>(`order.html` → `admin.html` / `tracking.html`) | Buat pesanan dengan metode bayar `COD`, berangkatkan kurir (`in_transit`) di `admin.html`, lalu selesaikan pesanan via tombol *Tandai Diterima* atau *Konfirmasi Pesanan Diterima* di `tracking.html`. | **SCM:** Status `deliveries` berubah `in_transit → delivered`, `deliveredAt` terisi, KPI antrean kurir aktif berkurang.<br>**CRM:** Status order `delivered`, `completedOrders` bertambah, `lastOrderStatus = delivered`, `totalSpent` bertambah.<br>**ERP:** Tagihan COD otomatis berubah `pending → paid` dan masuk `financialTransactions` (`income`). | Lulus |
| **IT-05** | **CRM + SCM + ERP** | **Pelanggan Menyelesaikan Pembayaran & Penerimaan Mandiri di Portal Tracking**<br>(`tracking.html` → `admin.html`) | Lacak kode order `pending` non-COD di `tracking.html`, klik *Simulasikan Pembayaran Lunas*, lalu setelah status `in_transit` klik *Konfirmasi Pesanan Diterima*. | **ERP:** Pembayaran langsung terekonsiliasi ke `paymentGatewayTransactions` & Buku Kas ERP.<br>**SCM:** Pengiriman selesai (`delivered`).<br>**CRM:** Timeline order mencatat aksi pelanggan, `completedOrders` & `totalSpent` di panel CRM `admin.html` langsung terbarui. | Lulus |
| **IT-06** | **CRM** | ***Auto-Lookup* Pelanggan Lama & *Shareloc 1x Simpan***<br>(`order.html` → `admin.html`) | Masukkan nomor WA pelanggan terdaftar (mis. `081298874455`), klik *Cek CRM* atau keluar fokus input (*blur*). | **CRM:** Nama, alamat, kecamatan, link *Shareloc* Google Maps, serta ringkasan jumlah order & total belanja tampil otomatis tanpa input ulang. | Siap Uji |
| **IT-07** | **SCM + ERP** | **Pencatatan Nota Belanja Bahan Baku (PO Masuk)**<br>(`admin.html` Tab SCM Stok) | Pilih pemasok dan bahan baku (mis. `Daging Sapi` 10 kg @ Rp 140.000), simpan nota PO. | **SCM:** `rawMaterials.currentStock` bertambah, `avgUnitCost` dihitung ulang rata-rata tertimbang, alert stok menipis terbarui.<br>**ERP:** Transaksi pengeluaran (`raw_material_purchase`) tercatat otomatis dan mengurangi saldo kas bersih. | Siap Uji |
| **IT-08** | **SCM + ERP** | **Eksekusi Batch Masak 3 Tungku Berbasis BOM & Kalkulasi HPP**<br>(`admin.html` Tab SCM Batch & Kurir) | Pilih produk & jumlah target masak (uji bahan kurang vs cukup), pilih Tungku 1/2/3 & biaya overhead, lalu jalankan batch. | **SCM:** Jika bahan kurang tombol submit terkunci; jika cukup seluruh bahan resep (daging/paru, santan, cabai, rempah, pouch/box) terpotong sesuai BOM dan `products.stockQty` bertambah.<br>**ERP:** `standardHpp` diperbarui menjadi `unitHpp` aktual batch & biaya overhead masuk Buku Kas (`production_overhead`). | Siap Uji |
| **IT-09** | **CRM + SCM + ERP** | **Pembatalan Pesanan Lunas & Belum Lunas**<br>(`admin.html` Tab CRM) | Batalkan pesanan berstatus `paid` (atau `pending` sebelum `delivered`) lewat tombol *Batalkan*. | **SCM:** Stok produk jadi dikembalikan ke `products.stockQty`, status pengiriman menjadi `cancelled`.<br>**CRM:** `totalOrders` berkurang, jika sudah lunas `totalSpent` dikurangi, `lastOrderStatus` menjadi `cancelled`.<br>**ERP:** Status `paymentGatewayTransactions` menjadi `refunded` (atau `expired`), jurnal `refund` dicatat di Buku Kas, dan `grossProfitFromSales` memperhitungkan nilai refund. | Siap Uji |
| **IT-10** | **ERP** | **Pencatatan Biaya Operasional Manual & Perhitungan Laba Rugi**<br>(`admin.html` Tab ERP) | Input form *Catat Biaya Operasional Lainnya* (nominal > 0 & deskripsi valid). | **ERP:** Transaksi `expense` masuk Buku Kas Otomatis, `totalExpense` bertambah, `netCashBalance` berkurang akurat. | Siap Uji |
| **IT-11** | **CRM + SCM + ERP** | **Sinkronisasi Lintas Tab (*Real-Time BroadcastChannel*) & Validasi Keamanan Input**<br>(`index.html` ↔ `order.html` ↔ `tracking.html` ↔ `admin.html`) | Buka 2 tab bersamaan (`order.html`/`tracking.html` dan `admin.html`), buat atau selesaikan order; uji juga input karakter XSS, stok kurang, atau Maps URL tidak valid. | **Lintas Modul:** Perubahan stok, order, kas, dan tracking langsung tersinkron di seluruh tab tanpa reload; payload XSS di-escape dan input tidak valid ditolak dengan pesan error jelas. | Siap Uji |
| **IT-12** | **ERP + i18n** | **Ekspor Laporan CSV, Backup/Restore JSON & Pengalih Bahasa ID ↔ EN**<br>(`admin.html`, `index.html`, `js/i18n.js`) | Ekspor Buku Kas ke CSV, ekspor & impor ulang JSON, serta ubah bahasa `ID ↔ EN`. | **ERP & Sistem:** File `.csv` dan `.json` valid dan mempertahankan seluruh relasi; seluruh label UI, status order, dan varian produk berganti bahasa konsisten antar halaman. | Siap Uji |

---

## 3. Matriks Sinkronisasi Titik Integrasi Kode & Skema Database (`schema.sql`)

| Titik Aksi | Fungsi Store (`js/store.js`) | Tabel Terkait di `schema.sql` | Pembaruan Otomatis |
| :--- | :--- | :--- | :--- |
| Buat Pesanan (`order.html`) | `createOrder` | `customers`, `orders`, `order_items`, `order_status_logs`, `products`, `deliveries`, `payment_gateway_transactions`, `financial_transactions` | CRM simpan/update profil & `totalOrders`; SCM potong stok produk jadi & buat tiket kurir; ERP buat tagihan gateway (+ kas masuk jika langsung lunas). |
| Konfirmasi Bayar (`order.html` / `tracking.html` / `admin.html`) | `confirmPaymentGateway` | `orders`, `order_status_logs`, `payment_gateway_transactions`, `customers`, `financial_transactions` | Status bayar `paid`, order `confirmed`, CRM `totalSpent` bertambah, ERP membukukan pemasukan bersih (`gross - fee`). |
| Proses & Selesaikan Pengiriman (`admin.html` / `tracking.html`) | `updateDeliveryStatus`, `completeCustomerOrder` | `deliveries`, `orders`, `order_status_logs`, `customers`, `payment_gateway_transactions`, `financial_transactions` | SCM update status kurir (`packed`/`in_transit`/`delivered`); CRM catat timeline & `completedOrders`; khusus **COD** otomatis melunaskan tagihan ke ERP & CRM. |
| Pembatalan Pesanan (`admin.html`) | `cancelOrder` | `orders`, `products`, `deliveries`, `payment_gateway_transactions`, `customers`, `financial_transactions` | SCM kembalikan stok produk & batalkan kurir; CRM koreksi `totalOrders`/`totalSpent`; ERP ubah gateway ke `refunded`/`expired` & catat jurnal `refund`. |
| Belanja Bahan & Batch 3 Tungku (`admin.html`) | `recordPurchaseOrder`, `completeProductionBatch` | `purchase_orders`, `purchase_order_items`, `raw_materials`, `product_recipes`, `production_batches`, `products`, `financial_transactions` | SCM tambah/potong stok bahan baku (BOM) & perbarui stok produk jadi; ERP catat kas keluar PO/overhead & hitung HPP aktual per unit. |

---

## 4. Hasil Pengujian Fitur Estimasi Laba Bersih & Margin Keuntungan (ERP)

Pengujian dilakukan pada panel **Estimasi Laba Bersih & Margin Keuntungan** (`admin.html` Tab ERP, `js/admin-erp.js`, `js/utils.js`, dan `css/styles.css`) untuk memverifikasi akurasi kalkulasi, format desimal margin (maksimal 2 angka di belakang koma), pengaman pembagian nol (`NaN%`), indikator warna teks untung/rugi, serta responsivitas kartu KPI pada tampilan desktop dan HP.

| No | Skenario Uji | Kondisi / Input Uji | Hasil yang Diharapkan | Status |
| :---: | :--- | :--- | :--- | :---: |
| **1** | **Omzet Rp 0 / Data Kosong** | Tidak ada pesanan berstatus lunas/selesai (`totalOmzet = 0`), Restock SCM = `Rp 0`, Biaya Operasional = `Rp 0`. | Total Omzet tampil `Rp 0`, Estimasi Laba Bersih `Rp 0`, Margin tampil `0%` (tidak muncul `NaN%` atau `Infinity%`), warna teks netral (`var(--maroon-700)`), dan subteks menampilkan `"Belum ada omzet tercatat"`. | **Pass** |
| **2** | **Skenario Untung (`Omzet > HPP`)** | Total Omzet `Rp 1.500.000`, Total HPP/Restock SCM `Rp 900.000`, Biaya Operasional `Rp 0`. | Estimasi Laba Bersih tampil `Rp 600.000`, Margin Keuntungan tampil `40%` (atau maksimal 2 angka di belakang koma untuk hasil pecahan, mis. `33.33%`), dan warna teks Estimasi Laba Bersih serta Margin otomatis **hijau** (`var(--ok-text)`). | **Pass** |
| **3** | **Skenario Rugi (`Omzet < HPP`)** | Total Omzet `Rp 500.000`, Total HPP/Restock SCM `Rp 750.000`, Biaya Operasional `Rp 0`. | Estimasi Laba Bersih tampil `-Rp 250.000`, Margin Keuntungan tampil `-50%` (maksimal 2 desimal), warna teks Estimasi Laba Bersih serta Margin otomatis **merah** (`var(--err-text)`), dan subteks menampilkan `"Defisit (biaya melebihi omzet)"`. | **Pass** |
| **4** | **Input Biaya Operasional Tambahan** | Total Omzet `Rp 1.000.000`, Restock SCM `Rp 600.000`, lalu admin mengisi input `#erpOperationalCostInput` sebesar `150000` (dan menguji input `250000` hingga `500000`). | Total HPP/Biaya langsung ter-update *real-time* (`Restock SCM + Ops`), tersimpan ke `localStorage`, Estimasi Laba Bersih & Margin terhitung ulang akurat (maksimal 2 desimal), warna otomatis berubah hijau/merah sesuai untung/rugi, dan kartu KPI tetap rapi tanpa meluber di layar HP maupun desktop. | **Pass** |

