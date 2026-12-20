/* ============================================================================
   Rendang Daging 3 Tungku — Konfigurasi Bisnis, Kanal & Payment Gateway
   ============================================================================ */
(function (global) {
  "use strict";

  var R3TConfig = {
    STORAGE_KEY: "r3t_erp_scm_crm_v1",
    LAST_ORDER_KEY: "r3t_last_order",
    SYNC_CHANNEL: "r3t_sync_bus",
    SCHEMA_VERSION: 2,

    BUSINESS: {
      name: "Rendang Daging 3 Tungku",
      tagline: "#SabanaLamak",
      subtitle: "Masakan Minang Otentik • Dimasak Perlahan 6–7 Jam di Atas 3 Tungku",
      address: "Jl. Ampel, Abadijaya, Kec. Sukmajaya, Kota Depok, Jawa Barat 16417",
      mapsUrl: "https://maps.google.com/?q=Jl.+Ampel,+Abadijaya,+Kec.+Sukmajaya,+Kota+Depok,+Jawa+Barat+16417",
      whatsappDisplay: "0878-6799-6664",
      whatsappNumber: "6287867996664",
      instagram: "@rendang3tungku",
      instagramUrl: "https://www.instagram.com/rendang3tungku/",
      shopeeStoreName: "Rendang Daging 3 Tungku",
      shopeeUrl: "https://shopee.co.id/3tungku",
      shopeeRating: "5.0",
      cookingOverheadPerBatch: 45000 // Gas/kayu bakar, listrik vakum, tenaga masak per batch
    },

    CHANNELS: {
      web: { label: "Website Resmi", badgeClass: "pill-gold" },
      whatsapp: { label: "WhatsApp", badgeClass: "pill-stock-ok" },
      shopee: { label: "Shopee", badgeClass: "pill-shopee" },
      direct: { label: "Kasir Langsung", badgeClass: "pill-stock-ok" }
    },

    PAYMENT_GATEWAYS: {
      qris: {
        code: "qris",
        label: "QRIS Dinamis (GoPay, OVO, Dana, BCA, Mandiri)",
        provider: "Midtrans QRIS",
        feeType: "percent",
        feeValue: 0.007,
        expiryMinutes: 30
      },
      va_bca: {
        code: "va_bca",
        label: "Virtual Account BCA",
        provider: "Xendit VA",
        feeType: "flat",
        feeValue: 4000,
        expiryMinutes: 180
      },
      va_bri: {
        code: "va_bri",
        label: "Virtual Account BRI (BRIVA)",
        provider: "Xendit VA",
        feeType: "flat",
        feeValue: 4000,
        expiryMinutes: 180
      },
      va_mandiri: {
        code: "va_mandiri",
        label: "Virtual Account Mandiri",
        provider: "Xendit VA",
        feeType: "flat",
        feeValue: 4000,
        expiryMinutes: 180
      },
      ewallet_ovo: {
        code: "ewallet_ovo",
        label: "E-Wallet (OVO / DANA)",
        provider: "Midtrans E-Wallet",
        feeType: "percent",
        feeValue: 0.015,
        expiryMinutes: 30
      },
      shopee_pay: {
        code: "shopee_pay",
        label: "ShopeePay / Escrow Shopee",
        provider: "Shopee Settlement",
        feeType: "percent",
        feeValue: 0.02,
        expiryMinutes: 1440
      },
      transfer_manual: {
        code: "transfer_manual",
        label: "Transfer Bank Manual (Konfirmasi Admin)",
        provider: "Rekening UMKM",
        feeType: "flat",
        feeValue: 0,
        expiryMinutes: 120
      },
      cod: {
        code: "cod",
        label: "Bayar di Tempat (COD Kurir Lokal)",
        provider: "Kurir 3 Tungku",
        feeType: "flat",
        feeValue: 0,
        expiryMinutes: 720
      }
    },

    ORDER_STATUS_LABELS: {
      new: "Pesanan Baru",
      confirmed: "Pembayaran Terkonfirmasi",
      cooking: "Sedang Dimasak (3 Tungku)",
      packed: "Dikemas Vakum",
      in_transit: "Sedang Diantar Kurir",
      delivered: "Selesai Diterima",
      cancelled: "Dibatalkan"
    },

    DELIVERY_STATUS_LABELS: {
      waiting_pickup: "Menunggu Kurir",
      in_transit: "Sedang Diantar",
      delivered: "Selesai Diterima",
      cancelled: "Dibatalkan"
    },

    COOKING_SLOTS: [
      "Batch Pagi (06:00 - 14:00 WIB)",
      "Batch Siang (10:00 - 18:00 WIB)",
      "Stok Siap Kirim (Vakum)"
    ]
  };

  global.R3TConfig = R3TConfig;
})(window);
