# Tahap 3: Desain Sistem (ERP, SCM, CRM & SaaS)

## 1. Rancangan Modul
### A. Modul ERP (Enterprise Resource Planning)
- **Penjualan / Kasir (POS):** Input transaksi, kalkulasi total, cetak/kirim struk.
- **Persediaan (Inventory):** Monitoring jumlah stok *real-time*.
- **Keuangan (Finance):** Jurnal pemasukan (dari penjualan) dan pengeluaran (pembelian bahan ke pemasok).

### B. Modul SCM (Supply Chain Management)
- **Pemasok (Suppliers):** Database kontak vendor, daftar harga bahan.
- **Pengadaan (Procurement):** Pembuatan *Purchase Order* (PO) saat stok mencapai batas minimum (*reorder point*).
- **Gudang (Warehouse):** Verifikasi barang masuk dari pemasok dan penyesuaian stok.

### C. Modul CRM (Customer Relationship Management)
- **Pelanggan:** Data profil pelanggan (nama, kontak, kategori/membership).
- **Pesanan & Riwayat:** Tracking status pesanan dan histori pembelian pelanggan.
- **Layanan:** Pencatatan komplain, retur, atau feedback pelanggan.

---

## 2. Alur Integrasi ERP – SCM – CRM (No. 12)
*(Bagaimana satu transaksi otomatis memperbarui ketiga modul)*

```mermaid
sequenceDiagram
    participant C as Pelanggan / CRM
    participant E as ERP (Penjualan & Keuangan)
    participant S as SCM (Gudang & Pemasok)

    C->>E: Buat Pesanan & Lakukan Pembayaran
    E->>E: Catat Pemasukan di Buku Kas
    E->>S: Kurangi Stok Produk/Bahan
    E->>C: Perbarui Riwayat Transaksi Pelanggan
    alt Stok Mencapai Batas Minimum
        S->>S: Buat Draft PO ke Pemasok
    end
```

---

## 3. Desain Database (ERD Awal) (No. 13)
Entitas utama yang dibutuhkan:
- `users` (id, name, email, role, tenant_id)
- `customers` (id, name, phone, email, address)
- `suppliers` (id, name, contact, address)
- `products` (id, sku, name, price, stock, min_stock)
- `orders` (id, customer_id, total_amount, status, created_at)
- `order_items` (id, order_id, product_id, quantity, subtotal)
- `purchase_orders` (id, supplier_id, status, total_cost, created_at)
- `transactions` (id, type[IN/OUT], reference_id, amount, description, created_at)

---

## 4. Rencana Potensi SaaS (No. 14)
Agar sistem ini dapat dipakai atau dijual ke bisnis UMKM lain (*multi-tenant*):
- **Arsitektur Multi-Tenant:** Setiap entitas data memiliki `tenant_id` / `business_id` sehingga data antar bisnis terisolasi dengan aman.
- **Model Bisnis:** Freemium (gratis fitur dasar) & Pro (berlangganan bulanan untuk fitur AI analytics, multi-cabang, dan payment gateway).
