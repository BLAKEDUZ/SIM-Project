# SIM-Project — Sistem ERP, SCM & CRM UMKM Rendang (SaaS)

Sistem informasi terintegrasi untuk mendigitalisasi operasional **UMKM Kuliner Rendang**, menyelesaikan masalah pencatatan stok & keuangan manual serta pengantaran pesanan yang sebelumnya masih mengandalkan *shareloc* WhatsApp.

## 🛠 Tech Stack
- **Framework:** Next.js 15 (App Router, TypeScript)
- **Styling:** Tailwind CSS + Lucide Icons
- **Database & Auth:** Supabase (PostgreSQL + Multi-Tenant Ready)
- **Deployment:** Cloudflare Pages / Vercel

## 📁 Pembagian Kerja & Struktur Folder
Setiap anggota kelompok dapat bekerja paralel di folder modul masing-masing:

```text
├── docs/
│   └── analisis-umkm-rendang.md   # Analisis masalah, As-Is, To-Be, & arsitektur
├── supabase/
│   └── schema.sql                 # Skema database PostgreSQL (ERP, SCM, CRM, SaaS)
├── src/
│   ├── app/
│   │   ├── crm/                   # [Anggota CRM] Pelanggan, Alamat Maps, Order, Riwayat
│   │   ├── scm/                   # [Anggota SCM] Bahan Baku, Pemasok, PO, Pengiriman
│   │   ├── erp/                   # [Anggota ERP] Kasir (POS), Buku Kas Otomatis, Laporan
│   │   └── page.tsx               # Dashboard Utama Terintegrasi
│   └── lib/
│       └── supabase.ts            # Koneksi client Supabase
└── .env.example                   # Template API Key (salin menjadi .env.local)
```

## 🚀 Cara Menjalankan di Lokal
1. Pastikan **Node.js (v18+ / LTS)** sudah terpasang.
2. Salin `.env.example` menjadi `.env.local` dan isi kredensial Supabase:
   ```bash
   cp .env.example .env.local
   ```
3. Install dependencies dan jalankan server development:
   ```bash
   npm install
   npm run dev
   ```
4. Buka `http://localhost:3000` di browser.
