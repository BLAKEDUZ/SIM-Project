/* ============================================================================
   Rendang Daging 3 Tungku — Seed Data UMKM (CRM + SCM + ERP Terkonsolidasi)
   ============================================================================ */
(function (global) {
  "use strict";

  function createSeedData() {
    return {
      schemaVersion: 1,
      lastUpdatedAt: "2026-12-13T10:15:00+07:00",

      products: [
        {
          id: "PRD-DGG-250",
          sku: "R3T-DGG-250",
          name: "Rendang Daging 3 Tungku (250g)",
          category: "Makanan Siap Saji",
          weightGrams: 250,
          sellingPrice: 100000,
          shopeePrice: 100000,
          standardHpp: 54500,
          stockQty: 18,
          minStock: 6,
          shopeeItemId: "2840192831",
          shopeeRating: 5.0,
          imagePath: "assets/img/rendang-daging-3tungku.webp",
          description:
            "Rendang daging sapi has dalam dimasak 8 jam di atas 3 tungku dengan santan murni dan rempah Minang pilihan. Kemasan pouch vakum tahan suhu ruang.",
          isActive: true
        },
        {
          id: "PRD-PRU-250",
          sku: "R3T-PRU-250",
          name: "Rendang Paru 3 Tungku (250g)",
          category: "Makanan Siap Saji",
          weightGrams: 250,
          sellingPrice: 100000,
          shopeePrice: 100000,
          standardHpp: 49500,
          stockQty: 12,
          minStock: 5,
          shopeeItemId: "2840192832",
          shopeeRating: 5.0,
          imagePath: "assets/img/rendang-paru-3tungku.webp",
          description:
            "Paru sapi empuk berbalut dedak bumbu rendang kering nan gurih. Cocok untuk stok lauk praktis keluarga maupun kirim luar kota.",
          isActive: true
        },
        {
          id: "PRD-DGG-500",
          sku: "R3T-DGG-500",
          name: "Rendang Daging 3 Tungku (500g)",
          category: "Makanan Siap Saji",
          weightGrams: 500,
          sellingPrice: 190000,
          shopeePrice: 195000,
          standardHpp: 106000,
          stockQty: 7,
          minStock: 4,
          shopeeItemId: "2840192833",
          shopeeRating: 5.0,
          imagePath: "assets/img/rendang-daging-3tungku.webp",
          description:
            "Porsi keluarga 8–10 potong daging rendang pekat dengan minyak kelapa alami. Hemat untuk makan bersama atau acara keluarga.",
          isActive: true
        },
        {
          id: "PRD-HMP-500",
          sku: "R3T-HMP-500",
          name: "Paket Hampers 3 Tungku (Daging + Paru)",
          category: "Paket Hampers",
          weightGrams: 500,
          sellingPrice: 195000,
          shopeePrice: 199000,
          standardHpp: 111000,
          stockQty: 4,
          minStock: 4,
          shopeeItemId: "2840192834",
          shopeeRating: 5.0,
          imagePath: "assets/img/paket-hampers-3tungku.webp",
          description:
            "Kombinasi 1 pouch Rendang Daging 250g + 1 pouch Rendang Paru 250g dalam boks eksklusif lengkap dengan kartu ucapan.",
          isActive: true
        }
      ],

      suppliers: [
        {
          id: "SUP-01",
          name: "RPH & Jagal Sapi H. Ridwan",
          category: "Protein Utama",
          phone: "6281288901122",
          address: "Pasar Jaya Mampang, Jakarta Selatan",
          leadTimeDays: 1
        },
        {
          id: "SUP-02",
          name: "Kelapa & Santan Minang Jaya",
          category: "Santan & Kelapa",
          phone: "6281377654411",
          address: "Pasar Minggu Blok B, Jakarta Selatan",
          leadTimeDays: 1
        },
        {
          id: "SUP-03",
          name: "Grosir Rempah Padang Sari",
          category: "Bumbu & Rempah",
          phone: "6281599023344",
          address: "Pasar Induk Kramat Jati, Jakarta Timur",
          leadTimeDays: 1
        },
        {
          id: "SUP-04",
          name: "Kemasan Vakum Nusantara",
          category: "Kemasan",
          phone: "6281766549900",
          address: "Kawasan Industri Ciputat, Tangerang Selatan",
          leadTimeDays: 2
        }
      ],

      rawMaterials: [
        {
          id: "RM-DAGING",
          code: "RM-DAGING-SAPI",
          name: "Daging Sapi Segar (Has/Gandik)",
          category: "protein",
          unit: "kg",
          currentStock: 18.5,
          minStock: 10,
          reorderQty: 20,
          avgUnitCost: 138000,
          preferredSupplierId: "SUP-01"
        },
        {
          id: "RM-PARU",
          code: "RM-PARU-SAPI",
          name: "Paru Sapi Pilihan",
          category: "protein",
          unit: "kg",
          currentStock: 8.0,
          minStock: 5,
          reorderQty: 10,
          avgUnitCost: 98000,
          preferredSupplierId: "SUP-01"
        },
        {
          id: "RM-SANTAN",
          code: "RM-SANTAN-MURNI",
          name: "Santan Kelapa Tua Murni",
          category: "santan_kelapa",
          unit: "liter",
          currentStock: 28.0,
          minStock: 15,
          reorderQty: 30,
          avgUnitCost: 24000,
          preferredSupplierId: "SUP-02"
        },
        {
          id: "RM-CABAI",
          code: "RM-CABAI-MERAH",
          name: "Cabai Merah Keriting & Giling",
          category: "bumbu_rempah",
          unit: "kg",
          currentStock: 5.5,
          minStock: 4,
          reorderQty: 8,
          avgUnitCost: 56000,
          preferredSupplierId: "SUP-03"
        },
        {
          id: "RM-REMPAH",
          code: "RM-BUMBU-AROMATIK",
          name: "Bawang, Lengkuas, Jahe, Serai & Daun Kunyit",
          category: "bumbu_rempah",
          unit: "kg",
          currentStock: 7.2,
          minStock: 5,
          reorderQty: 10,
          avgUnitCost: 42000,
          preferredSupplierId: "SUP-03"
        },
        {
          id: "RM-POUCH",
          code: "RM-POUCH-GOLD",
          name: "Standing Pouch Vakum Gold 3 Tungku",
          category: "kemasan",
          unit: "pcs",
          currentStock: 64,
          minStock: 30,
          reorderQty: 100,
          avgUnitCost: 3500,
          preferredSupplierId: "SUP-04"
        },
        {
          id: "RM-BOX",
          code: "RM-BOX-HAMPERS",
          name: "Box Hampers & Kartu Ucapan",
          category: "kemasan",
          unit: "pcs",
          currentStock: 9,
          minStock: 10,
          reorderQty: 25,
          avgUnitCost: 7000,
          preferredSupplierId: "SUP-04"
        }
      ],

      // Resep BOM per 1 unit produk jadi
      productRecipes: [
        { productId: "PRD-DGG-250", rawMaterialId: "RM-DAGING", qtyPerUnit: 0.28 },
        { productId: "PRD-DGG-250", rawMaterialId: "RM-SANTAN", qtyPerUnit: 0.35 },
        { productId: "PRD-DGG-250", rawMaterialId: "RM-CABAI", qtyPerUnit: 0.06 },
        { productId: "PRD-DGG-250", rawMaterialId: "RM-REMPAH", qtyPerUnit: 0.08 },
        { productId: "PRD-DGG-250", rawMaterialId: "RM-POUCH", qtyPerUnit: 1 },

        { productId: "PRD-PRU-250", rawMaterialId: "RM-PARU", qtyPerUnit: 0.32 },
        { productId: "PRD-PRU-250", rawMaterialId: "RM-SANTAN", qtyPerUnit: 0.35 },
        { productId: "PRD-PRU-250", rawMaterialId: "RM-CABAI", qtyPerUnit: 0.06 },
        { productId: "PRD-PRU-250", rawMaterialId: "RM-REMPAH", qtyPerUnit: 0.08 },
        { productId: "PRD-PRU-250", rawMaterialId: "RM-POUCH", qtyPerUnit: 1 },

        { productId: "PRD-DGG-500", rawMaterialId: "RM-DAGING", qtyPerUnit: 0.56 },
        { productId: "PRD-DGG-500", rawMaterialId: "RM-SANTAN", qtyPerUnit: 0.7 },
        { productId: "PRD-DGG-500", rawMaterialId: "RM-CABAI", qtyPerUnit: 0.12 },
        { productId: "PRD-DGG-500", rawMaterialId: "RM-REMPAH", qtyPerUnit: 0.15 },
        { productId: "PRD-DGG-500", rawMaterialId: "RM-POUCH", qtyPerUnit: 1 },

        { productId: "PRD-HMP-500", rawMaterialId: "RM-DAGING", qtyPerUnit: 0.28 },
        { productId: "PRD-HMP-500", rawMaterialId: "RM-PARU", qtyPerUnit: 0.32 },
        { productId: "PRD-HMP-500", rawMaterialId: "RM-SANTAN", qtyPerUnit: 0.7 },
        { productId: "PRD-HMP-500", rawMaterialId: "RM-CABAI", qtyPerUnit: 0.12 },
        { productId: "PRD-HMP-500", rawMaterialId: "RM-REMPAH", qtyPerUnit: 0.16 },
        { productId: "PRD-HMP-500", rawMaterialId: "RM-POUCH", qtyPerUnit: 2 },
        { productId: "PRD-HMP-500", rawMaterialId: "RM-BOX", qtyPerUnit: 1 }
      ],

      customers: [
        {
          id: "CUST-001",
          name: "Rina Wulandari",
          phone: "6281298874455",
          shopeeUsername: "rinawul_jkt",
          address: "Jl. Cipete Raya No. 18, Cilandak, Jakarta Selatan",
          district: "Cilandak",
          mapsUrl: "https://maps.google.com/?q=-6.2775,106.8032",
          latitude: -6.2775,
          longitude: 106.8032,
          notes: "Langganan order tiap awal bulan, tidak suka terlalu pedas",
          totalOrders: 2,
          completedOrders: 1,
          totalSpent: 320000,
          lastOrderCode: "R3T-20261212-002",
          lastOrderStatus: "in_transit",
          lastOrderAt: "2026-12-12T09:50:00+07:00",
          createdAt: "2026-12-01T09:00:00+07:00",
          updatedAt: "2026-12-12T09:50:00+07:00"
        },
        {
          id: "CUST-002",
          name: "Budi Santoso",
          phone: "6281344559922",
          shopeeUsername: "budisantoso_88",
          address: "Apartemen Kalibata City Tower Flamboyan Lt. 9, Pancoran, Jakarta Selatan",
          district: "Pancoran",
          mapsUrl: "https://maps.google.com/?q=-6.2564,106.8519",
          latitude: -6.2564,
          longitude: 106.8519,
          notes: "Titip satpam lobi jika tidak di unit",
          totalOrders: 1,
          completedOrders: 1,
          totalSpent: 200000,
          lastOrderCode: "R3T-20261211-001",
          lastOrderStatus: "delivered",
          lastOrderAt: "2026-12-11T13:10:00+07:00",
          createdAt: "2026-12-11T13:10:00+07:00",
          updatedAt: "2026-12-12T10:12:00+07:00"
        },
        {
          id: "CUST-003",
          name: "Nadia Putri",
          phone: "6285611223344",
          shopeeUsername: "",
          address: "Jl. Tebet Barat Dalam IV No. 12, Tebet, Jakarta Selatan",
          district: "Tebet",
          mapsUrl: "https://maps.google.com/?q=-6.2319,106.8492",
          latitude: -6.2319,
          longitude: 106.8492,
          notes: "Kirim siang sebelum jam 15:00 WIB",
          totalOrders: 1,
          completedOrders: 0,
          totalSpent: 210000,
          lastOrderCode: "R3T-20261213-003",
          lastOrderStatus: "cooking",
          lastOrderAt: "2026-12-13T08:40:00+07:00",
          createdAt: "2026-12-13T08:40:00+07:00",
          updatedAt: "2026-12-13T09:05:00+07:00"
        }
      ],

      orders: [
        {
          id: "ORD-001",
          orderCode: "R3T-20261211-001",
          customerId: "CUST-002",
          customerName: "Budi Santoso",
          customerPhone: "6281344559922",
          channel: "shopee",
          shopeeOrderId: "2612118K9M2P1Q",
          shopeeUsername: "budisantoso_88",
          paymentMethod: "shopee_pay",
          paymentGatewayProvider: "Shopee Settlement",
          paymentGatewayRef: "PG-SHP-261211001",
          paymentStatus: "paid",
          orderStatus: "delivered",
          fulfillmentType: "shopee_courier",
          deliveryAddress: "Apartemen Kalibata City Tower Flamboyan Lt. 9, Pancoran, Jakarta Selatan",
          mapsUrl: "https://maps.google.com/?q=-6.2564,106.8519",
          items: [
            {
              productId: "PRD-DGG-250",
              sku: "R3T-DGG-250",
              productName: "Rendang Daging 3 Tungku (250g)",
              qty: 1,
              unitPrice: 100000,
              unitHpp: 54500,
              lineTotal: 100000
            },
            {
              productId: "PRD-PRU-250",
              sku: "R3T-PRU-250",
              productName: "Rendang Paru 3 Tungku (250g)",
              qty: 1,
              unitPrice: 100000,
              unitHpp: 49500,
              lineTotal: 100000
            }
          ],
          subtotal: 200000,
          shippingCost: 0,
          gatewayFee: 4000,
          totalAmount: 200000,
          estimatedHpp: 104000,
          cookingSlot: "Stok Siap Kirim (Vakum)",
          notes: "Pesanan masuk via Shopee ID 2612118K9M2P1Q",
          paidAt: "2026-12-11T13:15:00+07:00",
          createdAt: "2026-12-11T13:10:00+07:00",
          logs: [
            { status: "new", actor: "Shopee Sync", note: "Order Shopee 2612118K9M2P1Q tercatat", createdAt: "2026-12-11T13:10:00+07:00" },
            { status: "confirmed", actor: "Shopee Settlement", note: "Pembayaran escrow ShopeePay terverifikasi", createdAt: "2026-12-11T13:15:00+07:00" },
            { status: "packed", actor: "Dapur 3 Tungku", note: "2 pouch vakum dikemas", createdAt: "2026-12-11T14:20:00+07:00" },
            { status: "in_transit", actor: "Kurir Shopee", note: "Resi diserahkan ke kurir", createdAt: "2026-12-11T15:30:00+07:00" },
            { status: "delivered", actor: "Kurir Shopee", note: "Diterima oleh lobi tower", createdAt: "2026-12-12T10:12:00+07:00" }
          ]
        },
        {
          id: "ORD-002",
          orderCode: "R3T-20261212-002",
          customerId: "CUST-001",
          customerName: "Rina Wulandari",
          customerPhone: "6281298874455",
          channel: "whatsapp",
          shopeeOrderId: "",
          shopeeUsername: "rinawul_jkt",
          paymentMethod: "qris",
          paymentGatewayProvider: "Midtrans QRIS",
          paymentGatewayRef: "PG-QRIS-261212002",
          paymentStatus: "paid",
          orderStatus: "in_transit",
          fulfillmentType: "delivery",
          deliveryAddress: "Jl. Cipete Raya No. 18, Cilandak, Jakarta Selatan",
          mapsUrl: "https://maps.google.com/?q=-6.2775,106.8032",
          items: [
            {
              productId: "PRD-DGG-500",
              sku: "R3T-DGG-500",
              productName: "Rendang Daging 3 Tungku (500g)",
              qty: 1,
              unitPrice: 190000,
              unitHpp: 106000,
              lineTotal: 190000
            },
            {
              productId: "PRD-DGG-250",
              sku: "R3T-DGG-250",
              productName: "Rendang Daging 3 Tungku (250g)",
              qty: 1,
              unitPrice: 100000,
              unitHpp: 54500,
              lineTotal: 100000
            }
          ],
          subtotal: 290000,
          shippingCost: 15000,
          gatewayFee: 2135,
          totalAmount: 305000,
          estimatedHpp: 160500,
          cookingSlot: "Stok Siap Kirim (Vakum)",
          notes: "Pelanggan repeat order WA — alamat & shareloc terisi otomatis",
          paidAt: "2026-12-12T10:05:00+07:00",
          createdAt: "2026-12-12T09:50:00+07:00",
          logs: [
            { status: "new", actor: "Admin CRM", note: "Order WA dicatat dengan titik Maps tersimpan", createdAt: "2026-12-12T09:50:00+07:00" },
            { status: "confirmed", actor: "Midtrans QRIS", note: "QRIS lunas otomatis", createdAt: "2026-12-12T10:05:00+07:00" },
            { status: "packed", actor: "Dapur 3 Tungku", note: "Siap diantar kurir lokal", createdAt: "2026-12-12T11:10:00+07:00" },
            { status: "in_transit", actor: "Kurir Ahmad", note: "Menuju Cipete Raya via Maps", createdAt: "2026-12-13T09:30:00+07:00" }
          ]
        },
        {
          id: "ORD-003",
          orderCode: "R3T-20261213-003",
          customerId: "CUST-003",
          customerName: "Nadia Putri",
          customerPhone: "6285611223344",
          channel: "web",
          shopeeOrderId: "",
          shopeeUsername: "",
          paymentMethod: "va_bca",
          paymentGatewayProvider: "Xendit VA",
          paymentGatewayRef: "PG-VABCA-261213003",
          paymentStatus: "paid",
          orderStatus: "cooking",
          fulfillmentType: "delivery",
          deliveryAddress: "Jl. Tebet Barat Dalam IV No. 12, Tebet, Jakarta Selatan",
          mapsUrl: "https://maps.google.com/?q=-6.2319,106.8492",
          items: [
            {
              productId: "PRD-HMP-500",
              sku: "R3T-HMP-500",
              productName: "Paket Hampers 3 Tungku (Daging + Paru)",
              qty: 1,
              unitPrice: 195000,
              unitHpp: 111000,
              lineTotal: 195000
            }
          ],
          subtotal: 195000,
          shippingCost: 15000,
          gatewayFee: 4000,
          totalAmount: 210000,
          estimatedHpp: 111000,
          cookingSlot: "Batch Pagi (06:00 - 14:00 WIB)",
          notes: "Kartu ucapan: Selamat Ulang Tahun Ibu",
          paidAt: "2026-12-13T08:48:00+07:00",
          createdAt: "2026-12-13T08:40:00+07:00",
          logs: [
            { status: "new", actor: "Web Checkout", note: "Invoice VA BCA dibuat", createdAt: "2026-12-13T08:40:00+07:00" },
            { status: "confirmed", actor: "Xendit VA", note: "Pembayaran VA BCA terkonfirmasi", createdAt: "2026-12-13T08:48:00+07:00" },
            { status: "cooking", actor: "Dapur Tungku 1", note: "Masuk batch hampers pagi", createdAt: "2026-12-13T09:05:00+07:00" }
          ]
        }
      ],

      purchaseOrders: [
        {
          id: "PO-001",
          poCode: "PO-3T-20261210-001",
          supplierId: "SUP-01",
          supplierName: "RPH & Jagal Sapi H. Ridwan",
          receiptNo: "NOTA-RPH-8841",
          items: [
            { rawMaterialId: "RM-DAGING", name: "Daging Sapi Segar (Has/Gandik)", qty: 12, unit: "kg", unitCost: 138000, lineTotal: 1656000 },
            { rawMaterialId: "RM-PARU", name: "Paru Sapi Pilihan", qty: 5, unit: "kg", unitCost: 98000, lineTotal: 490000 }
          ],
          totalCost: 2146000,
          status: "received",
          purchasedAt: "2026-12-10T06:30:00+07:00",
          notes: "Belanja stok mingguan daging & paru segar"
        },
        {
          id: "PO-002",
          poCode: "PO-3T-20261210-002",
          supplierId: "SUP-02",
          supplierName: "Kelapa & Santan Minang Jaya",
          receiptNo: "NOTA-SNT-319",
          items: [
            { rawMaterialId: "RM-SANTAN", name: "Santan Kelapa Tua Murni", qty: 20, unit: "liter", unitCost: 24000, lineTotal: 480000 }
          ],
          totalCost: 480000,
          status: "received",
          purchasedAt: "2026-12-10T07:15:00+07:00",
          notes: "Santan peras kental tanpa pengawet"
        }
      ],

      productionBatches: [
        {
          id: "BATCH-001",
          batchCode: "BATCH-3T-20261211-001",
          productId: "PRD-DGG-250",
          productName: "Rendang Daging 3 Tungku (250g)",
          plannedQty: 20,
          producedQty: 20,
          tungkuNumber: 1,
          cookDate: "2026-12-11",
          cookSlot: "Batch Pagi (06:00 - 14:00 WIB)",
          materialCost: 1045000,
          overheadCost: 45000,
          totalBatchHpp: 1090000,
          unitHpp: 54500,
          status: "completed",
          notes: "Matang sempurna 8 jam, minyak kelapa keluar rata",
          createdAt: "2026-12-11T14:00:00+07:00"
        },
        {
          id: "BATCH-002",
          batchCode: "BATCH-3T-20261212-002",
          productId: "PRD-PRU-250",
          productName: "Rendang Paru 3 Tungku (250g)",
          plannedQty: 14,
          producedQty: 14,
          tungkuNumber: 2,
          cookDate: "2026-12-12",
          cookSlot: "Batch Pagi (06:00 - 14:00 WIB)",
          materialCost: 648000,
          overheadCost: 45000,
          totalBatchHpp: 693000,
          unitHpp: 49500,
          status: "completed",
          notes: "Tekstur paru kering & gurih siap vakum",
          createdAt: "2026-12-12T13:45:00+07:00"
        }
      ],

      deliveries: [
        {
          id: "DEL-001",
          orderId: "ORD-001",
          orderCode: "R3T-20261211-001",
          channel: "shopee",
          shopeeOrderId: "2612118K9M2P1Q",
          courierName: "Shopee Express Instant",
          courierPhone: "6281100001122",
          recipientName: "Budi Santoso",
          recipientPhone: "6281344559922",
          deliveryAddress: "Apartemen Kalibata City Tower Flamboyan Lt. 9, Pancoran, Jakarta Selatan",
          mapsUrl: "https://maps.google.com/?q=-6.2564,106.8519",
          status: "delivered",
          dispatchedAt: "2026-12-11T15:30:00+07:00",
          deliveredAt: "2026-12-12T10:12:00+07:00",
          deliveryNote: "Paket Shopee selesai diterima di lobi"
        },
        {
          id: "DEL-002",
          orderId: "ORD-002",
          orderCode: "R3T-20261212-002",
          channel: "whatsapp",
          shopeeOrderId: "",
          courierName: "Ahmad (Kurir 3 Tungku)",
          courierPhone: "6281299110044",
          recipientName: "Rina Wulandari",
          recipientPhone: "6281298874455",
          deliveryAddress: "Jl. Cipete Raya No. 18, Cilandak, Jakarta Selatan",
          mapsUrl: "https://maps.google.com/?q=-6.2775,106.8032",
          status: "in_transit",
          dispatchedAt: "2026-12-13T09:30:00+07:00",
          deliveredAt: null,
          deliveryNote: "Rute langsung ke titik shareloc tersimpan"
        },
        {
          id: "DEL-003",
          orderId: "ORD-003",
          orderCode: "R3T-20261213-003",
          channel: "web",
          shopeeOrderId: "",
          courierName: "Menunggu Penugasan",
          courierPhone: "",
          recipientName: "Nadia Putri",
          recipientPhone: "6285611223344",
          deliveryAddress: "Jl. Tebet Barat Dalam IV No. 12, Tebet, Jakarta Selatan",
          mapsUrl: "https://maps.google.com/?q=-6.2319,106.8492",
          status: "waiting_pickup",
          dispatchedAt: null,
          deliveredAt: null,
          deliveryNote: "Kirim siang sebelum 15:00 WIB"
        }
      ],

      paymentGatewayTransactions: [
        {
          id: "PGTX-001",
          orderId: "ORD-001",
          orderCode: "R3T-20261211-001",
          gatewayRef: "PG-SHP-261211001",
          provider: "Shopee Settlement",
          channel: "shopee_pay",
          grossAmount: 200000,
          feeAmount: 4000,
          netAmount: 196000,
          vaOrQrisCode: "SHOPEE-2612118K9M2P1Q",
          status: "paid",
          expiresAt: "2026-12-12T13:10:00+07:00",
          paidAt: "2026-12-11T13:15:00+07:00",
          createdAt: "2026-12-11T13:10:00+07:00"
        },
        {
          id: "PGTX-002",
          orderId: "ORD-002",
          orderCode: "R3T-20261212-002",
          gatewayRef: "PG-QRIS-261212002",
          provider: "Midtrans QRIS",
          channel: "qris",
          grossAmount: 305000,
          feeAmount: 2135,
          netAmount: 302865,
          vaOrQrisCode: "00020101021226680016ID.CO.3TUNGKU.WWW0215MIDR3T261212002",
          status: "paid",
          expiresAt: "2026-12-12T10:20:00+07:00",
          paidAt: "2026-12-12T10:05:00+07:00",
          createdAt: "2026-12-12T09:50:00+07:00"
        },
        {
          id: "PGTX-003",
          orderId: "ORD-003",
          orderCode: "R3T-20261213-003",
          gatewayRef: "PG-VABCA-261213003",
          provider: "Xendit VA",
          channel: "va_bca",
          grossAmount: 210000,
          feeAmount: 4000,
          netAmount: 206000,
          vaOrQrisCode: "88081234000261213",
          status: "paid",
          expiresAt: "2026-12-13T11:40:00+07:00",
          paidAt: "2026-12-13T08:48:00+07:00",
          createdAt: "2026-12-13T08:40:00+07:00"
        }
      ],

      financialTransactions: [
        {
          id: "FIN-001",
          txCode: "FIN-20261210-001",
          txType: "expense",
          category: "raw_material_purchase",
          referenceType: "purchase_order",
          referenceId: "PO-001",
          paymentMethod: "transfer_manual",
          grossAmount: 2146000,
          feeAmount: 0,
          netAmount: 2146000,
          description: "Belanja Bahan Baku PO-3T-20261210-001 (Daging 12kg, Paru 5kg)",
          recordedAt: "2026-12-10T06:30:00+07:00"
        },
        {
          id: "FIN-002",
          txCode: "FIN-20261210-002",
          txType: "expense",
          category: "raw_material_purchase",
          referenceType: "purchase_order",
          referenceId: "PO-002",
          paymentMethod: "transfer_manual",
          grossAmount: 480000,
          feeAmount: 0,
          netAmount: 480000,
          description: "Belanja Santan Kelapa Murni PO-3T-20261210-002 (20 Liter)",
          recordedAt: "2026-12-10T07:15:00+07:00"
        },
        {
          id: "FIN-003",
          txCode: "FIN-20261211-003",
          txType: "expense",
          category: "production_overhead",
          referenceType: "production_batch",
          referenceId: "BATCH-001",
          paymentMethod: "transfer_manual",
          grossAmount: 45000,
          feeAmount: 0,
          netAmount: 45000,
          description: "Overhead Masak BATCH-3T-20261211-001 (Tungku 1)",
          recordedAt: "2026-12-11T14:00:00+07:00"
        },
        {
          id: "FIN-004",
          txCode: "FIN-20261211-004",
          txType: "income",
          category: "shopee_settlement",
          referenceType: "order",
          referenceId: "ORD-001",
          paymentMethod: "shopee_pay",
          grossAmount: 200000,
          feeAmount: 4000,
          netAmount: 196000,
          description: "Penjualan Shopee #2612118K9M2P1Q (Order R3T-20261211-001)",
          recordedAt: "2026-12-11T13:15:00+07:00"
        },
        {
          id: "FIN-005",
          txCode: "FIN-20261212-005",
          txType: "expense",
          category: "production_overhead",
          referenceType: "production_batch",
          referenceId: "BATCH-002",
          paymentMethod: "transfer_manual",
          grossAmount: 45000,
          feeAmount: 0,
          netAmount: 45000,
          description: "Overhead Masak BATCH-3T-20261212-002 (Tungku 2)",
          recordedAt: "2026-12-12T13:45:00+07:00"
        },
        {
          id: "FIN-006",
          txCode: "FIN-20261212-006",
          txType: "income",
          category: "sales_order",
          referenceType: "order",
          referenceId: "ORD-002",
          paymentMethod: "qris",
          grossAmount: 305000,
          feeAmount: 2135,
          netAmount: 302865,
          description: "Penjualan WA + QRIS Midtrans (Order R3T-20261212-002)",
          recordedAt: "2026-12-12T10:05:00+07:00"
        },
        {
          id: "FIN-007",
          txCode: "FIN-20261213-007",
          txType: "income",
          category: "sales_order",
          referenceType: "order",
          referenceId: "ORD-003",
          paymentMethod: "va_bca",
          grossAmount: 210000,
          feeAmount: 4000,
          netAmount: 206000,
          description: "Penjualan Web + VA BCA (Order R3T-20261213-003)",
          recordedAt: "2026-12-13T08:48:00+07:00"
        }
      ],

      contactMessages: [
        {
          id: "MSG-001",
          senderName: "Hendra Wijaya",
          phone: "628119002211",
          message: "Apakah bisa pesan 15 paket hampers untuk acara kantor minggu depan?",
          status: "replied",
          createdAt: "2026-12-12T16:20:00+07:00"
        }
      ]
    };
  }

  global.R3TSeed = {
    createSeedData: createSeedData
  };
})(window);
