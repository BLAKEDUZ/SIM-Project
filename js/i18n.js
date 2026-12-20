/* ============================================================================
   Rendang Daging 3 Tungku — Bilingual i18n Module (Indonesian / English)
   ============================================================================ */
(function (global) {
  "use strict";

  var LANG_KEY = "r3t_lang";
  var listeners = [];

  function getSavedLang() {
    try {
      var saved = global.localStorage.getItem(LANG_KEY);
      return saved === "en" ? "en" : "id";
    } catch (e) {
      return "id";
    }
  }

  var currentLang = getSavedLang();

  var DICT = {
    id: {
      // Meta / Page Titles
      "title.index": "Rendang Daging 3 Tungku — Masakan Minang Otentik & Sistem Terpadu",
      "title.order": "Pesan & Payment Gateway — Rendang Daging 3 Tungku",
      "title.tracking": "Lacak Pesanan & Pengiriman — Rendang Daging 3 Tungku",
      "title.admin": "Panel Bisnis Terpadu (SCM, ERP & CRM) — Rendang Daging 3 Tungku",

      // Navbar & Brand
      "brand.name": "Rendang 3 Tungku",
      "brand.sub.index": "UMKM Kuliner Minang Otentik",
      "brand.sub.order": "CRM • Checkout • Payment Gateway",
      "brand.sub.tracking": "Pelacakan Pesanan & Kurir",
      "brand.sub.admin": "Panel Operasional SCM • ERP • CRM",
      "nav.menu": "Menu",
      "nav.home": "Beranda",
      "nav.specialMenu": "Menu Spesial",
      "nav.order": "Pesan & Bayar",
      "nav.tracking": "Lacak Pesanan",
      "nav.contact": "Kontak",
      "nav.admin": "Panel Bisnis",
      "nav.halalTitle": "Tersertifikasi Halal Indonesia",

      // Index Hero
      "hero.eyebrow": "HALAL • TANPA PENGAWET • TERINTEGRASI SHOPEE & QRIS",
      "hero.subtitle": "Rendang Daging 3 Tungku — dimasak perlahan selama 6–7 jam di atas 3 tungku dengan santan murni dan rempah pilihan.",
      "hero.ctaMenu": "Lihat Menu Kami",
      "hero.ctaOrder": "Pesan & Bayar Sekarang",

      // Index Story
      "story.heading": "Tentang Kami",
      "story.p1": "<strong>Rendang Daging 3 Tungku</strong> lahir dari kecintaan terhadap warisan kuliner Minangkabau yang otentik. Kami menjaga resep turun-temurun dengan memasak daging sapi has dalam dan paru pilihan secara perlahan selama 6–7 jam di atas tiga tungku agar panas merata sempurna.",
      "story.p2": "Setiap batch hanya menggunakan perasan santan kelapa tua murni serta rempah segar Nusantara seperti lengkuas, serai, daun kunyit, dan cabai pilihan—tanpa MSG berlebih dan tanpa bahan pengawet kimia.",
      "story.p3": "Setelah matang menjadi rendang cokelat pekat beraroma karamel rempah khas, hidangan langsung dikemas menggunakan <strong>pouch vakum higienis</strong> sehingga aman disimpan di suhu ruang dan praktis dinikmati kapan saja bersama keluarga.",
      "story.fact1Title": "Filosofi \"Tungku Tigo Sajarangan\"",
      "story.fact1Desc": "Dalam budaya Minangkabau, tiga tungku melambangkan keseimbangan dan kesabaran: api kecil yang stabil mengubah santan dan rempah menjadi rendang yang tahan lama secara alami.",
      "story.fact2Title": "Tahapan Gulai → Kalio → Rendang",
      "story.fact2Desc": "Masakan Padang sejati melewati tiga fase: gulai berkuah, kalio berwarna cokelat keemasan, hingga rendang kering berwarna cokelat pekat kaya bumbu ketika minyak kelapa keluar dan meresap ke serat daging.",
      "story.fact3Title": "Diakui Dunia & Pengawet Alami",
      "story.fact3Desc": "Rendang kerap dinobatkan sebagai salah satu hidangan terlezat di dunia. Kandungan antimikroba dari bawang, jahe, lengkuas, dan kunyit membuat rendang awet alami tanpa pengawet.",
      "story.reachTitle": "Jangkauan Pengiriman",
      "story.reachIntro": "Rendang Daging 3 Tungku telah dipercaya dan dikirim ke berbagai penjuru dunia maupun lintas pulau di Indonesia dalam kemasan vakum higienis tahan suhu ruang.",
      "story.reachIntlTitle": "Internasional",
      "story.reachEurope": "Eropa",
      "story.reachAsia": "Asia",
      "story.dest.netherlands": "Belanda",
      "story.dest.france": "Prancis",
      "story.dest.switzerland": "Swiss",
      "story.dest.japan": "Jepang",
      "story.reachDomTitle": "Domestik (Indonesia)",
      "story.reachSumatra": "Sumatera",
      "story.reachJava": "Jawa",
      "story.reachKalimantan": "Kalimantan",

      // Index Menu
      "menu.heading": "Menu Andalan",
      "menu.desc": "Stok setiap varian diperbarui langsung dari dapur 3 Tungku. Pilih menu untuk memesan via Payment Gateway atau catat ID Pesanan Shopee Anda.",
      "menu.available": "Tersedia {qty} pouch",
      "menu.lowStock": "Sisa {qty} pouch",
      "menu.outOfStock": "Habis • Jadwal Batch",
      "menu.orderBtn": "Pesan Menu Ini",
      "menu.scheduleBtn": "Cek Jadwal Masak",
      "menu.syncStatus": "Sinkron aktif: {orders} order • {customers} pelanggan • {stock} stok siap kirim",

      // Trust Strip & Reviews
      "trust.halalTitle": "100% Halal & Tanpa Pengawet",
      "trust.halalSub": "Santan murni & rempah Nusantara asli",
      "trust.vacuumTitle": "Kemasan Vakum Tahan Lama",
      "trust.vacuumSub": "Aman suhu ruang hingga 30 hari",
      "trust.shipTitle": "Kirim Cepat & Lacak Live",
      "trust.shipSub": "Kurir lokal Shareloc & ekspedisi",
      "trust.ratingTitle": "Rating 5.0 Shopee Official",
      "trust.ratingSub": "Dipercaya ratusan pelanggan tetap",
      "reviews.heading": "Kata Pelanggan Kami",
      "reviews.desc": "Cerita dan ulasan asli dari pelanggan setia Rendang Daging 3 Tungku.",
      "reviews.meta.tangerang": "Tangerang • Pelanggan",
      "reviews.meta.customer": "Pelanggan",
      "common.chatWa": "Chat WhatsApp",

      // Index Services / Pillars
      "services.heading": "Satu Transaksi, Tiga Modul Terhubung",
      "services.desc": "Dirancang khusus mengatasi kendala operasional harian UMKM Rendang Daging 3 Tungku dari hulu ke hilir.",
      "services.p1.tag": "CRM & Kanal Order",
      "services.p1.title": "Rekap WA, Shopee ID & Shareloc 1x Simpan",
      "services.p1.desc": "Pesanan dari WhatsApp, Shopee (tervalidasi Shopee Order ID), dan Web masuk ke satu riwayat pelanggan. Titik Google Maps cukup disimpan sekali untuk repeat order berikutnya.",
      "services.p2.tag": "SCM Dapur & Kurir",
      "services.p2.title": "Stok Bahan Baku, Batch Masak & Antrean Antar",
      "services.p2.desc": "Nota belanja pasar otomatis menambah stok daging, santan, bumbu, dan pouch. Batch 3 Tungku memotong bahan sesuai resep serta mengirim tiket rute Maps langsung ke kurir.",
      "services.p3.tag": "ERP Keuangan & Gateway",
      "services.p3.title": "Kas Otomatis, HPP Akurat & Laba Rugi",
      "services.p3.desc": "Pembayaran via QRIS, Virtual Account, maupun ShopeePay otomatis tercatat di buku kas lengkap dengan potongan biaya gateway, kalkulasi HPP per batch, dan laba bersih.",
      "services.pgTitle": "Dukungan Payment Gateway & Kanal Resmi:",
      "services.pgSub": "Terintegrasi checkout instan & rekonsiliasi ID Pesanan Shopee.",
      "services.pgCod": "COD Kurir Lokal",

      // Index Contact & Footer
      "faq.heading": "Pertanyaan yang Sering Diajukan (FAQ)",
      "faq.desc": "Informasi seputar ketahanan, cara memanaskan, perjalanan luar kota/luar negeri, varian ukuran, kehalalan, hingga fitur Quick Reorder.",
      "faq.q1": "Rendang 3 Tungku tahan berapa lama dan bagaimana cara menyimpannya?",
      "faq.a1": "Daya tahannya bergantung pada tingkat kematangan, kemasan, dan suhu penyimpanan. Untuk menjaga kualitas bumbu dan tekstur daging, simpan di tempat sejuk/kering sesuai petunjuk di kemasan atau masukkan ke kulkas/freezer setelah dibuka, lalu pastikan kemasan tertutup rapat.",
      "faq.q2": "Bagaimana cara memanaskan rendang agar bumbunya tetap meresap dan tidak kering?",
      "faq.a2": "Panaskan perlahan dengan api kecil di wajan atau microwave secukupnya; jika tekstur mulai mengental, tambahkan sedikit air hangat atau sisa bumbu lalu aduk pelan sampai panas merata.",
      "faq.q3": "Apakah aman dibawa ke luar kota atau ke luar negeri (seperti Jepang atau Eropa)?",
      "faq.a3": "Banyak pelanggan membawa Rendang 3 Tungku untuk perjalanan dan oleh-oleh lintas kota maupun luar negeri. Namun, ketentuan karantina, bea cukai, dan pemeriksaan makanan berbeda di tiap negara—sebaiknya cek aturan masuk negara tujuan sebelum berangkat dan konfirmasi kesiapan kemasan ke admin.",
      "faq.q4": "Apa bedanya varian 250 gr dan 500 gr, dan mana yang sebaiknya dipilih?",
      "faq.a4": "Ukuran 250 gr praktis untuk coba rasa, bekal perjalanan, atau porsi kecil, sedangkan 500 gr lebih pas untuk stok keluarga, jamuan, atau hampers. Kalau masih bingung, kamu bisa mulai dari menu di halaman pemesanan lalu sesuaikan jumlahnya.",
      "faq.q5": "Apakah produk Rendang 3 Tungku terjamin kehalalannya?",
      "faq.a5": "Ya, kami mencantumkan badge Halal pada situs sebagai penanda komitmen kehalalan bahan dan proses masak rumahan kami. Jika kamu membutuhkan detail dokumen atau informasi tambahan untuk keperluan tertentu, silakan hubungi admin sebelum checkout.",
      "faq.q6": "Bagaimana cara pesan ulang cepat lewat fitur Quick Reorder?",
      "faq.a6": "Setelah kamu melakukan pesanan di browser yang sama, panel Quick Reorder akan menampilkan ringkasan pesanan terakhir beserta tombol Pesan Ulang. Saat diklik, kamu akan diarahkan ke order.html?reorder=1 dengan produk sebelumnya sudah terpilih otomatis—tinggal cek ulang jumlahnya lalu checkout.",

      "contact.heading": "Hubungi Kami",
      "contact.desc": "Silakan hubungi tim Rendang Daging 3 Tungku untuk pemesanan partai besar, hampers acara, maupun konfirmasi pengiriman.",
      "contact.infoTitle": "Informasi",
      "contact.locationLabel": "Lokasi Dapur & Gerai",
      "contact.mapsBtn": "Lihat Rute di Maps",
      "contact.waLabel": "WhatsApp Resmi",
      "contact.shopeeLabel": "Toko Resmi Shopee",
      "contact.igLabel": "Instagram Resmi",
      "contact.formTitle": "Kirim Pesan",
      "contact.nameLabel": "Nama Anda",
      "contact.namePlaceholder": "Contoh: Siti Rahmawati",
      "contact.phoneLabel": "Nomor WhatsApp",
      "contact.phonePlaceholder": "Contoh: 081234567890",
      "contact.msgLabel": "Pesan Anda",
      "contact.msgPlaceholder": "Tulis pertanyaan menu, jadwal masak, atau permintaan hampers...",
      "contact.submitBtn": "Kirim Sekarang",
      "footer.contactHeading": "Hubungi Kami :",
      "footer.tagline": "Rendang Daging 3 Tungku — Cita rasa Minang otentik siap saji dalam kemasan vakum higienis.",
      "footer.addressHeading": "Alamat",
      "footer.phoneHeading": "Telepon",
      "footer.socialHeading": "Media Sosial",
      "footer.statusDefault": "Sinkronisasi data lokal siap • Seed UMKM aktif",
      "footer.exportBtn": "Export JSON",
      "footer.importBtn": "Import JSON",
      "footer.resetBtn": "Reset Demo Data",
      "footer.copyright": "© 2026 Rendang Daging 3 Tungku. Hak Cipta Dilindungi.",

      // Order Page
      "order.bannerTitle": "Checkout",
      "order.bannerSub": "Pemesanan mudah & aman melalui Website Resmi, WhatsApp, atau Shopee — lengkap dengan pelacakan langsung & QRIS / Virtual Account.",
      "order.step1Title": "Kontak & Alamat Pengiriman",
      "order.syncBadge": "Cepat & Terintegrasi",
      "order.channelLabel": "Kanal Pemesanan",
      "order.chWeb": "Website Resmi",
      "order.chWa": "WhatsApp",
      "order.chShopee": "Shopee (Sync ID)",
      "order.chDirect": "Kasir Langsung",
      "order.openShopeeStore": "Buka Toko Shopee ↗",
      "order.shopeeBoxTitle": "Sinkronisasi Order Shopee Official",
      "order.shopeePriceBadge": "Harga Toko Shopee Aktif",
      "order.shopeeOrderId": "Shopee Order ID",
      "order.shopeeOrderPlaceholder": "Contoh: 2612138K9M2P1Q",
      "order.shopeeUsername": "Username Pembeli Shopee",
      "order.shopeeUsernamePlaceholder": "Contoh: budisantoso_88",
      "order.phoneLabel": "Nomor WhatsApp Pelanggan",
      "order.lookupBtn": "Cek CRM",
      "order.fullNameLabel": "Nama Lengkap",
      "order.fullNamePlaceholder": "Contoh: Rina Wulandari",
      "order.districtLabel": "Kecamatan / Area",
      "order.districtPlaceholder": "Contoh: Cilandak, Jakarta Selatan",
      "order.mapsLabel": "Link Google Maps / Koordinat Shareloc",
      "order.gpsBtn": "GPS",
      "order.gpsTitle": "Ambil koordinat GPS",
      "order.addressLabel": "Alamat Lengkap Pengiriman",
      "order.openMaps": "Buka Rute Maps →",
      "order.addressPlaceholder": "Nama jalan, nomor rumah/tower, patokan...",
      "order.step2Label": "2. Pilih Menu Rendang (Stok Real-Time Dapur 3 Tungku)",
      "order.fulfillmentLabel": "Metode Pengiriman",
      "order.fulfillDelivery": "Kurir Lokal 3 Tungku (Rp 15.000)",
      "order.fulfillPickup": "Jemput di Dapur Depok (Gratis)",
      "order.fulfillShopee": "Kurir Shopee / Resi Shopee (Rp 0 di kas)",
      "order.slotLabel": "Jadwal Masak / Stok",
      "order.notesLabel": "Catatan Pesanan / Ucapan Hampers",
      "order.notesPlaceholder": "Opsional: titip satpam, level pedas, atau teks kartu ucapan",
      "order.step3Title": "Pesananmu",
      "order.noItems": "Belum ada menu dipilih.",
      "order.subtotal": "Subtotal Menu",
      "order.shipping": "Ongkos Kirim",
      "order.total": "Total Tagihan",
      "order.paymentLabel": "Pembayaran",
      "order.sslNotice": "Pembayaran terenkripsi sehingga detail transaksi Anda tetap aman.",
      "order.feeHint": "Biaya layanan gateway dicatat otomatis ke buku kas ERP.",
      "order.gatewayFeeHint": "Provider: {provider} • Estimasi fee transaksi {fee} (bersih masuk kas ERP: {net}).",
      "order.markPaidLabel": "Langsung tandai lunas (untuk order WA/Shopee yang sudah terbayar)",
      "order.submitOrderBtn": "Buat Pesanan & Terbitkan Invoice",
      "order.invTitle": "Invoice Payment Gateway",
      "order.invWaiting": "Menunggu Bayar",
      "order.invPaid": "Lunas",
      "order.invRefunded": "Refund",
      "order.invCode": "Kode Order:",
      "order.copyCodeBtn": "Salin Kode",
      "order.copyCodeOk": "Kode order {code} berhasil disalin.",
      "order.invRef": "Ref Gateway:",
      "order.invAmount": "Nominal Tagihan:",
      "order.btnSimPaid": "Simulasikan Pembayaran Lunas (Webhook)",
      "order.btnTrack": "Buka Halaman Lacak Pesanan",
      "order.btnSendWa": "Kirim Ringkasan Order ke WhatsApp",
      "order.recentTitle": "Riwayat Pesanan Terpadu (WA • Shopee • Web)",
      "order.manageAdminBtn": "Kelola di Panel Bisnis →",
      "order.thCode": "Kode Order",
      "order.thChannel": "Kanal / Shopee ID",
      "order.thCustomer": "Pelanggan & Shareloc",
      "order.thTotal": "Total & Gateway",
      "order.thStatus": "Status",
      "order.thAction": "Aksi",
      "order.footer": "© 2026 Rendang Daging 3 Tungku • Modul CRM & Payment Gateway Terpadu.",
      "order.stockOut": "Habis",
      "order.stockCount": "Stok: {qty} pouch",
      "order.trackLink": "Lacak",

      // Quick Reorder
      "reorder.badge": "Quick Reorder",
      "reorder.heading": "Mau order lagi? Tinggal klik tombol 'Pesan Ulang'",
      "reorder.totalLabel": "Estimasi Total",
      "reorder.noteLabel": "Catatan:",
      "reorder.btnReorder": "Pesan Ulang",
      "reorder.btnClear": "Hapus",
      "reorder.clearedToast": "Riwayat pesanan terakhir dihapus.",
      "reorder.loadedOk": "Pesanan terakhir ({code}) berhasil dimuat ke keranjang. Silakan cek kembali alamat & metode pembayaran.",
      "reorder.loadedWarn": "Sebagian item pesanan terakhir ({code}) perlu dicek manual: {details}.",
      "reorder.notMatchedItem": "{name} (tidak tersedia di katalog saat ini)",
      "reorder.outOfStockItem": "{name} (stok habis)",
      "reorder.adjustedItem": "{name} (disesuaikan ke maks. {qty} stok)",
      "reorder.emptyNotice": "Data pesanan terakhir tidak ditemukan di browser ini. Silakan pilih varian menu secara manual.",
      "reorder.toastLoaded": "Item pesanan terakhir dimuat ke form pemesanan.",

      // Tracking Page
      "track.bannerTitle": "Lacak Pesanan Anda",
      "track.bannerSub": "Pantau proses masak 3 Tungku, status Payment Gateway, dan pengantaran kurir secara langsung tanpa menunggu balasan chat.",
      "track.searchTitle": "Cari Berdasarkan Kode Order, Shopee Order ID, atau Nomor WA",
      "track.searchPlaceholder": "Contoh: R3T-20261212-002 atau 2612118K9M2P1Q atau 081298874455",
      "track.searchBtn": "Lacak Sekarang",
      "track.quickExamples": "Contoh cepat:",
      "track.emptyPrompt": "Masukkan Kode Order, Shopee Order ID, atau Nomor WhatsApp Anda di atas untuk melihat status produksi & pengiriman.",
      "track.notFound": "Pesanan dengan kata kunci <strong>{query}</strong> tidak ditemukan. Periksa kembali kode order atau Shopee Order ID Anda.",
      "track.currentStatus": "Status Terkini",
      "track.detailsTitle": "Rincian Pesanan & Pengiriman",
      "track.shipping": "Ongkos Kirim",
      "track.total": "Total",
      "track.recipient": "Penerima:",
      "track.address": "Alamat:",
      "track.courier": "Kurir:",
      "track.openMaps": "Buka Titik Shareloc di Maps",
      "track.timelineTitle": "Timeline Proses & Pengantaran",
      "track.paid": "Lunas ({provider})",
      "track.refunded": "Refund",
      "track.pendingPay": "Menunggu Pembayaran",
      "track.btnConfirmPay": "Simulasikan Pembayaran Lunas (Gateway)",
      "track.btnConfirmReceived": "Konfirmasi Pesanan Diterima (Selesai)",
      "track.codNote": "Pembayaran COD otomatis dilunaskan ke buku kas ERP saat pesanan diterima.",
      "track.paySuccessToast": "Pembayaran {code} lunas & masuk Buku Kas ERP!",
      "track.completeSuccessToast": "Pesanan {code} selesai diterima! CRM, SCM & ERP tersinkron.",
      "track.footer": "© 2026 Rendang Daging 3 Tungku • Pelacakan Terintegrasi CRM & SCM.",

      // Admin Page
      "admin.bannerTitle": "Panel Operasional Terpadu",
      "admin.bannerSub": "Kelola stok bahan baku, batch masak 3 Tungku, antrean kurir ber-Shareloc, buku kas ERP, HPP, serta database pelanggan & Shopee Order ID.",
      "admin.kpiOrders": "Total Pesanan",
      "admin.kpiOrdersSub": "{shopee} order Shopee • {paid} lunas",
      "admin.kpiDeliveries": "Antrean Kurir Aktif",
      "admin.kpiDeliveriesSub": "Menunggu & sedang diantar",
      "admin.kpiStock": "Peringatan Stok",
      "admin.kpiStockSub": "{mats} bahan baku • {prods} produk jadi",
      "admin.kpiCash": "Saldo Kas Bersih (ERP)",
      "admin.kpiCashSub": "Laba kotor estimasi: {profit}",
      "admin.tabScmStock": "SCM: Stok & Nota Belanja",
      "admin.tabScmKitchen": "SCM: Batch 3 Tungku & Kurir",
      "admin.tabErp": "ERP: Kas, Gateway & Laba Rugi",
      "admin.tabCrm": "CRM: Pelanggan, Order & Pesan",
      "admin.rawMatTitle": "Stok Bahan Baku Dapur (Real-Time)",
      "admin.rawMatBadge": "Otomatis Terpotong Saat Masak",
      "admin.thMaterial": "Bahan Baku",
      "admin.thStock": "Stok",
      "admin.thMin": "Min",
      "admin.thAvgPrice": "Harga Rata2",
      "admin.thAction": "Aksi",
      "admin.poTitle": "Catat Nota Belanja Bahan (PO)",
      "admin.poBadge": "Update SCM + ERP",
      "admin.poSupplier": "Pemasok / Pasar",
      "admin.poReceipt": "No. Nota Belanja",
      "admin.poMaterial": "Bahan Baku",
      "admin.poQty": "Jumlah Beli",
      "admin.poUnitCost": "Harga Satuan (Rp)",
      "admin.poNotes": "Catatan Nota",
      "admin.poNotesPlaceholder": "Opsional: belanja pagi pasar",
      "admin.poTotalLabel": "Total Masuk Pengeluaran Kas ERP:",
      "admin.poSubmit": "Simpan Nota Belanja & Tambah Stok",
      "admin.finishedTitle": "Stok Produk Jadi (Kemasan Vakum)",
      "admin.thSku": "SKU & Varian",
      "admin.thSellPrice": "Harga Jual",
      "admin.thHpp": "HPP",
      "admin.poHistoryTitle": "Riwayat Nota Belanja (PO Masuk)",
      "admin.thPoCode": "Kode / Nota",
      "admin.thPoSupItem": "Pemasok & Item",
      "admin.thTotal": "Total",
      "admin.batchTitle": "Jadwal & Eksekusi Batch 3 Tungku",
      "admin.batchBadge": "BOM → HPP Otomatis",
      "admin.batchProduct": "Produk Target Masak",
      "admin.batchQty": "Target Hasil (Pouch/Paket)",
      "admin.batchTungku": "Pilih Tungku",
      "admin.tungku1": "Tungku 1 (Utama)",
      "admin.tungku2": "Tungku 2 (Paru / Pendamping)",
      "admin.tungku3": "Tungku 3 (Hampers / Partai)",
      "admin.batchSlot": "Shift Masak",
      "admin.batchOverhead": "Biaya Overhead Tungku (Rp)",
      "admin.batchBomTitle": "Kalkulasi Pemakaian Bahan Baku (BOM):",
      "admin.batchNotes": "Catatan Dapur",
      "admin.batchNotesPlaceholder": "Contoh: Santan peras murni matang 6–7 jam",
      "admin.batchSubmit": "Selesaikan Masak & Tambah Stok Produk",
      "admin.deliveryTitle": "Antrean Pengiriman Kurir (Shareloc Maps)",
      "admin.deliveryBadge": "Sinkron ke Tracking",
      "admin.thOrderRecipient": "Order & Penerima",
      "admin.thAddrMaps": "Alamat & Rute Maps",
      "admin.thCourierStatus": "Status Kurir",
      "admin.thDeliveryAction": "Aksi Pengiriman",
      "admin.batchHistTitle": "Riwayat Batch Produksi 3 Tungku & HPP Aktual",
      "admin.thBatchCode": "Kode Batch",
      "admin.thProdTungku": "Produk & Tungku",
      "admin.thYield": "Hasil",
      "admin.thMatCost": "Biaya Bahan",
      "admin.thOverhead": "Overhead",
      "admin.thHppUnit": "HPP / Unit",
      "admin.footerInfo": "Data tersimpan lokal di browser & sinkron antar tab melalui BroadcastChannel.",
      "admin.footerCopyright": "© 2026 Rendang Daging 3 Tungku • Panel Terpadu CRM – SCM – ERP.",

      // Common / Toasts
      "toast.msgSaved": "Pesan Anda tersimpan dan siap ditindaklanjuti tim 3 Tungku.",
      "toast.msgFailed": "Gagal mengirim pesan.",
      "toast.exported": "Data JSON berhasil diexport.",
      "toast.imported": "Data JSON berhasil diimport & disinkronkan.",
      "toast.importErr": "Format JSON tidak sesuai.",
      "toast.resetConfirm": "Reset seluruh data transaksi, stok, dan kas ke data contoh awal UMKM?",
      "toast.resetDone": "Data demo UMKM Rendang 3 Tungku dikembalikan ke kondisi awal."
    },

    en: {
      // Meta / Page Titles
      "title.index": "Rendang Daging 3 Tungku — Authentic Minang Cuisine & Integrated System",
      "title.order": "Order & Payment Gateway — Rendang Daging 3 Tungku",
      "title.tracking": "Order & Delivery Tracking — Rendang Daging 3 Tungku",
      "title.admin": "Integrated Business Panel (SCM, ERP & CRM) — Rendang Daging 3 Tungku",

      // Navbar & Brand
      "brand.name": "Rendang 3 Tungku",
      "brand.sub.index": "Authentic Minang Culinary MSME",
      "brand.sub.order": "CRM • Checkout • Payment Gateway",
      "brand.sub.tracking": "Order & Courier Tracking",
      "brand.sub.admin": "Operations Panel SCM • ERP • CRM",
      "nav.menu": "Menu",
      "nav.home": "Home",
      "nav.specialMenu": "Signature Menu",
      "nav.order": "Order & Pay",
      "nav.tracking": "Track Order",
      "nav.contact": "Contact",
      "nav.admin": "Business Panel",
      "nav.halalTitle": "Halal Indonesia Certified",

      // Index Hero
      "hero.eyebrow": "HALAL • NO PRESERVATIVES • SHOPEE & QRIS INTEGRATED",
      "hero.subtitle": "Rendang Daging 3 Tungku — slow-cooked for 6–7 hours over 3 traditional hearths with pure coconut milk and select spices.",
      "hero.ctaMenu": "Explore Our Menu",
      "hero.ctaOrder": "Order & Pay Now",

      // Index Story
      "story.heading": "About Us",
      "story.p1": "<strong>Rendang Daging 3 Tungku</strong> was born out of a passion for authentic Minangkabau culinary heritage. We honor traditional recipes by slow-cooking tenderloin beef and select beef lung for 6–7 hours over three hearths for even, gentle heat.",
      "story.p2": "Every batch uses only freshly pressed aged coconut milk and whole Indonesian spices—galangal, lemongrass, turmeric leaves, and handpicked chilies—with no excess MSG and zero artificial preservatives.",
      "story.p3": "Once caramelized into rich, deep-brown, aromatic dry rendang, each portion is sealed in a <strong>hygienic vacuum pouch</strong> so it stays shelf-stable at room temperature and ready to enjoy anytime with family.",
      "story.fact1Title": "The \"Tungku Tigo Sajarangan\" Philosophy",
      "story.fact1Desc": "In Minangkabau culture, three hearths symbolize balance and patience: steady low heat transforms coconut milk and spices into naturally long-lasting rendang.",
      "story.fact2Title": "Three Stages: Gulai → Kalio → Rendang",
      "story.fact2Desc": "Authentic Padang cooking evolves through three stages: rich gulai curry, golden-brown kalio, and finally deep-brown, spice-caramelized dry rendang as natural coconut oil caramelizes into the meat.",
      "story.fact3Title": "World-Renowned & Naturally Preserved",
      "story.fact3Desc": "Frequently ranked among the world's most delicious dishes, rendang stays fresh naturally thanks to antimicrobial compounds in garlic, ginger, galangal, and turmeric.",
      "story.reachTitle": "Shipping Reach",
      "story.reachIntro": "Rendang Daging 3 Tungku is trusted and shipped worldwide and across Indonesian islands in hygienic, shelf-stable vacuum pouches.",
      "story.reachIntlTitle": "International",
      "story.reachEurope": "Europe",
      "story.reachAsia": "Asia",
      "story.dest.netherlands": "Netherlands",
      "story.dest.france": "France",
      "story.dest.switzerland": "Switzerland",
      "story.dest.japan": "Japan",
      "story.reachDomTitle": "Domestic (Indonesia)",
      "story.reachSumatra": "Sumatra",
      "story.reachJava": "Java",
      "story.reachKalimantan": "Kalimantan",

      // Index Menu
      "menu.heading": "Signature Menu",
      "menu.desc": "Stock for each variant is updated live from the 3 Tungku kitchen. Pick a dish to order via Payment Gateway or log your Shopee Order ID.",
      "menu.available": "{qty} pouches in stock",
      "menu.lowStock": "Only {qty} left",
      "menu.outOfStock": "Sold Out • Next Batch",
      "menu.orderBtn": "Order This Item",
      "menu.scheduleBtn": "Check Cooking Batch",
      "menu.syncStatus": "Live sync: {orders} orders • {customers} customers • {stock} pouches ready",

      // Trust Strip & Reviews
      "trust.halalTitle": "100% Halal & No Preservatives",
      "trust.halalSub": "Pure coconut milk & authentic Minang spices",
      "trust.vacuumTitle": "Long-Lasting Vacuum Pouch",
      "trust.vacuumSub": "Shelf-stable up to 30 days at room temp",
      "trust.shipTitle": "Fast Delivery & Live Tracking",
      "trust.shipSub": "GPS-routed local courier & express shipping",
      "trust.ratingTitle": "5.0 Official Shopee Rating",
      "trust.ratingSub": "Trusted by hundreds of repeat buyers",
      "reviews.heading": "What Our Customers Say",
      "reviews.desc": "Authentic stories and reviews from loyal Rendang Daging 3 Tungku customers.",
      "reviews.meta.tangerang": "Tangerang • Customer",
      "reviews.meta.customer": "Customer",
      "common.chatWa": "WhatsApp Chat",

      // Index Services / Pillars
      "services.heading": "One Transaction, Three Connected Modules",
      "services.desc": "Purpose-built to streamline daily end-to-end operations for Rendang Daging 3 Tungku.",
      "services.p1.tag": "CRM & Order Channels",
      "services.p1.title": "WhatsApp, Shopee ID & 1-Click Saved Pin",
      "services.p1.desc": "Orders from WhatsApp, Shopee (validated by Shopee Order ID), and Web flow into a unified customer history. Google Maps pins are saved once for effortless repeat orders.",
      "services.p2.tag": "Kitchen SCM & Courier",
      "services.p2.title": "Raw Material Stock, Cooking Batches & Dispatch",
      "services.p2.desc": "Market purchase receipts automatically replenish beef, coconut milk, spices, and pouches. Each 3-Hearth batch deducts recipe ingredients and dispatches Map routes to couriers.",
      "services.p3.tag": "ERP Finance & Gateway",
      "services.p3.title": "Automated Cashbook, Accurate COGS & P&L",
      "services.p3.desc": "Payments via QRIS, Virtual Account, and ShopeePay are automatically recorded in the cashbook with gateway fee deductions, per-batch COGS, and net profit.",
      "services.pgTitle": "Supported Payment Gateways & Official Channels:",
      "services.pgSub": "Integrated instant checkout & Shopee Order ID reconciliation.",
      "services.pgCod": "Local Courier COD",

      // Index Contact & Footer
      "faq.heading": "Frequently Asked Questions (FAQ)",
      "faq.desc": "Answers on shelf life, reheating tips, domestic/international travel, pack sizes, Halal assurance, and Quick Reorder.",
      "faq.q1": "How long does Rendang 3 Tungku last and how should I store it?",
      "faq.a1": "Shelf life depends on doneness, packaging condition, and storage temperature. To keep the spices fragrant and meat tender, store in a cool, dry place as instructed on the pack or place it in the refrigerator/freezer once opened, ensuring the pouch is tightly sealed.",
      "faq.q2": "How should I reheat rendang so the spices stay rich and don't dry out?",
      "faq.a2": "Reheat gently over low heat in a pan or briefly in a microwave; if the sauce thickens too much, add a splash of warm water or remaining spice paste and stir slowly until evenly heated.",
      "faq.q3": "Is it safe to bring out of town or abroad (such as to Japan or Europe)?",
      "faq.a3": "Many customers take Rendang 3 Tungku for travel and gifts across islands and overseas. However, quarantine, customs, and food inspection rules vary by country—please check your destination's entry regulations before departure and confirm packaging readiness with our admin.",
      "faq.q4": "What is the difference between the 250 gr and 500 gr variants, and which should I choose?",
      "faq.a4": "The 250 gr pack is handy for first-time tasting, travel meals, or smaller portions, while the 500 gr pack is better suited for family stock, gatherings, or hampers. If you're unsure, start from the menu on the order page and adjust the quantity.",
      "faq.q5": "Is Rendang 3 Tungku guaranteed Halal?",
      "faq.a5": "Yes, we display the Halal badge on our site as a commitment to Halal ingredients and home-kitchen preparation. If you need document details or additional information for specific purposes, please contact our admin before checkout.",
      "faq.q6": "How do I quickly reorder using the Quick Reorder feature?",
      "faq.a6": "Once you place an order in the same browser, the Quick Reorder panel displays your latest order summary with a Reorder button. Clicking it takes you to order.html?reorder=1 with your previous items pre-selected—just double-check the quantities and checkout.",

      "contact.heading": "Contact Us",
      "contact.desc": "Reach out to the Rendang Daging 3 Tungku team for bulk orders, event hampers, or delivery confirmations.",
      "contact.infoTitle": "Information",
      "contact.locationLabel": "Kitchen & Storefront Location",
      "contact.mapsBtn": "View Route on Maps",
      "contact.waLabel": "Official WhatsApp",
      "contact.shopeeLabel": "Official Shopee Store",
      "contact.igLabel": "Official Instagram",
      "contact.formTitle": "Send a Message",
      "contact.nameLabel": "Your Name",
      "contact.namePlaceholder": "e.g. Siti Rahmawati",
      "contact.phoneLabel": "WhatsApp Number",
      "contact.phonePlaceholder": "e.g. 081234567890",
      "contact.msgLabel": "Your Message",
      "contact.msgPlaceholder": "Ask about menu items, cooking schedules, or hamper requests...",
      "contact.submitBtn": "Send Message",
      "footer.contactHeading": "Contact Us :",
      "footer.tagline": "Rendang Daging 3 Tungku — Authentic ready-to-eat Minang flavors in hygienic vacuum-sealed pouches.",
      "footer.addressHeading": "Address",
      "footer.phoneHeading": "Phone",
      "footer.socialHeading": "Social Media",
      "footer.statusDefault": "Local data sync ready • MSME seed active",
      "footer.exportBtn": "Export JSON",
      "footer.importBtn": "Import JSON",
      "footer.resetBtn": "Reset Demo Data",
      "footer.copyright": "© 2026 Rendang Daging 3 Tungku. All Rights Reserved.",

      // Order Page
      "order.bannerTitle": "Checkout",
      "order.bannerSub": "Fast, secure ordering via Official Website, WhatsApp, or Shopee — with live tracking & QRIS / Virtual Account.",
      "order.step1Title": "Contact & Delivery Address",
      "order.syncBadge": "Fast & Integrated",
      "order.channelLabel": "Order Channel",
      "order.chWeb": "Official Website",
      "order.chWa": "WhatsApp",
      "order.chShopee": "Shopee (Sync ID)",
      "order.chDirect": "Walk-In / POS",
      "order.openShopeeStore": "Open Shopee Store ↗",
      "order.shopeeBoxTitle": "Official Shopee Order Sync",
      "order.shopeePriceBadge": "Shopee Store Pricing Active",
      "order.shopeeOrderId": "Shopee Order ID",
      "order.shopeeOrderPlaceholder": "e.g. 2612138K9M2P1Q",
      "order.shopeeUsername": "Shopee Buyer Username",
      "order.shopeeUsernamePlaceholder": "e.g. budisantoso_88",
      "order.phoneLabel": "Customer WhatsApp Number",
      "order.lookupBtn": "Lookup CRM",
      "order.fullNameLabel": "Full Name",
      "order.fullNamePlaceholder": "e.g. Rina Wulandari",
      "order.districtLabel": "District / Area",
      "order.districtPlaceholder": "e.g. Cilandak, South Jakarta",
      "order.mapsLabel": "Google Maps Link / GPS Pin",
      "order.gpsBtn": "GPS",
      "order.gpsTitle": "Get current GPS coordinates",
      "order.addressLabel": "Full Delivery Address",
      "order.openMaps": "Open Maps Route →",
      "order.addressPlaceholder": "Street name, house/unit number, landmarks...",
      "order.step2Label": "2. Select Rendang Menu (Live 3 Tungku Kitchen Stock)",
      "order.fulfillmentLabel": "Delivery Method",
      "order.fulfillDelivery": "3 Tungku Local Courier (Rp 15.000)",
      "order.fulfillPickup": "Self-Pickup at Depok Kitchen (Free)",
      "order.fulfillShopee": "Shopee Courier / Waybill (Rp 0 at cashier)",
      "order.slotLabel": "Cooking Batch / Stock",
      "order.notesLabel": "Order Notes / Hamper Card Message",
      "order.notesPlaceholder": "Optional: leave with security, spice level, or greeting card text",
      "order.step3Title": "Your Order",
      "order.noItems": "No items selected yet.",
      "order.subtotal": "Menu Subtotal",
      "order.shipping": "Shipping Fee",
      "order.total": "Total Amount",
      "order.paymentLabel": "Payment",
      "order.sslNotice": "SSL encrypted checkout keeps your payment details safe.",
      "order.feeHint": "Gateway service fees are automatically recorded in the ERP cashbook.",
      "order.gatewayFeeHint": "Provider: {provider} • Est. transaction fee {fee} (net to ERP cashbook: {net}).",
      "order.markPaidLabel": "Mark as paid immediately (for pre-paid WA/Shopee orders)",
      "order.submitOrderBtn": "Place Order & Issue Invoice",
      "order.invTitle": "Payment Gateway Invoice",
      "order.invWaiting": "Awaiting Payment",
      "order.invPaid": "Paid",
      "order.invRefunded": "Refunded",
      "order.invCode": "Order Code:",
      "order.copyCodeBtn": "Copy Code",
      "order.copyCodeOk": "Order code {code} copied to clipboard.",
      "order.invRef": "Gateway Ref:",
      "order.invAmount": "Amount Due:",
      "order.btnSimPaid": "Simulate Paid Payment (Webhook)",
      "order.btnTrack": "Open Order Tracking Page",
      "order.btnSendWa": "Send Order Summary via WhatsApp",
      "order.recentTitle": "Recent Unified Orders (WA • Shopee • Web)",
      "order.manageAdminBtn": "Manage in Business Panel →",
      "order.thCode": "Order Code",
      "order.thChannel": "Channel / Shopee ID",
      "order.thCustomer": "Customer & Pin",
      "order.thTotal": "Total & Gateway",
      "order.thStatus": "Status",
      "order.thAction": "Action",
      "order.footer": "© 2026 Rendang Daging 3 Tungku • Integrated CRM & Payment Gateway Module.",
      "order.stockOut": "Sold Out",
      "order.stockCount": "Stock: {qty} pouches",
      "order.trackLink": "Track",

      // Quick Reorder
      "reorder.badge": "Quick Reorder",
      "reorder.heading": "Want to order again? Just click 'Reorder'",
      "reorder.totalLabel": "Estimated Total",
      "reorder.noteLabel": "Note:",
      "reorder.btnReorder": "Reorder",
      "reorder.btnClear": "Clear",
      "reorder.clearedToast": "Last order history cleared.",
      "reorder.loadedOk": "Last order ({code}) loaded into your cart. Please review delivery & payment details.",
      "reorder.loadedWarn": "Some items from your last order ({code}) need manual review: {details}.",
      "reorder.notMatchedItem": "{name} (unavailable in current catalog)",
      "reorder.outOfStockItem": "{name} (out of stock)",
      "reorder.adjustedItem": "{name} (adjusted to max {qty} in stock)",
      "reorder.emptyNotice": "No saved last order was found in this browser. Please select menu variants manually.",
      "reorder.toastLoaded": "Last order items loaded into the order form.",

      // Tracking Page
      "track.bannerTitle": "Track Your Order",
      "track.bannerSub": "Follow the 3-Hearth cooking progress, Payment Gateway status, and courier delivery live without waiting for chat replies.",
      "track.searchTitle": "Search by Order Code, Shopee Order ID, or WhatsApp Number",
      "track.searchPlaceholder": "e.g. R3T-20261212-002 or 2612118K9M2P1Q or 081298874455",
      "track.searchBtn": "Track Now",
      "track.quickExamples": "Quick examples:",
      "track.emptyPrompt": "Enter your Order Code, Shopee Order ID, or WhatsApp Number above to view live production & delivery status.",
      "track.notFound": "No order found matching <strong>{query}</strong>. Please double-check your Order Code or Shopee Order ID.",
      "track.currentStatus": "Current Status",
      "track.detailsTitle": "Order & Delivery Details",
      "track.shipping": "Shipping Fee",
      "track.total": "Total",
      "track.recipient": "Recipient:",
      "track.address": "Address:",
      "track.courier": "Courier:",
      "track.openMaps": "Open Shareloc Pin in Maps",
      "track.timelineTitle": "Production & Delivery Timeline",
      "track.paid": "Paid ({provider})",
      "track.refunded": "Refunded",
      "track.pendingPay": "Awaiting Payment",
      "track.btnConfirmPay": "Simulate Payment Confirmed (Gateway)",
      "track.btnConfirmReceived": "Confirm Order Received (Complete)",
      "track.codNote": "COD payment is automatically settled in the ERP cashbook when marked received.",
      "track.paySuccessToast": "Payment for {code} confirmed & recorded in ERP!",
      "track.completeSuccessToast": "Order {code} completed! CRM, SCM & ERP synced.",
      "track.footer": "© 2026 Rendang Daging 3 Tungku • Integrated CRM & SCM Tracking.",

      // Admin Page
      "admin.bannerTitle": "Integrated Operations Panel",
      "admin.bannerSub": "Manage raw material stock, 3-Hearth cooking batches, GPS-routed courier queues, ERP cashbook, COGS, plus customer & Shopee Order ID records.",
      "admin.kpiOrders": "Total Orders",
      "admin.kpiOrdersSub": "{shopee} Shopee orders • {paid} paid",
      "admin.kpiDeliveries": "Active Courier Queue",
      "admin.kpiDeliveriesSub": "Waiting & in transit",
      "admin.kpiStock": "Stock Alerts",
      "admin.kpiStockSub": "{mats} raw materials • {prods} finished goods",
      "admin.kpiCash": "Net Cash Balance (ERP)",
      "admin.kpiCashSub": "Est. gross profit: {profit}",
      "admin.tabScmStock": "SCM: Stock & Purchase Orders",
      "admin.tabScmKitchen": "SCM: 3-Hearth Batch & Courier",
      "admin.tabErp": "ERP: Cashbook, Gateway & P&L",
      "admin.tabCrm": "CRM: Customers, Orders & Messages",
      "admin.rawMatTitle": "Kitchen Raw Material Stock (Real-Time)",
      "admin.rawMatBadge": "Auto-Deducted on Cooking",
      "admin.thMaterial": "Raw Material",
      "admin.thStock": "Stock",
      "admin.thMin": "Min",
      "admin.thAvgPrice": "Avg Cost",
      "admin.thAction": "Action",
      "admin.poTitle": "Record Purchase Order (PO)",
      "admin.poBadge": "Updates SCM + ERP",
      "admin.poSupplier": "Supplier / Market",
      "admin.poReceipt": "Receipt / Invoice No.",
      "admin.poMaterial": "Raw Material",
      "admin.poQty": "Purchase Qty",
      "admin.poUnitCost": "Unit Price (Rp)",
      "admin.poNotes": "Receipt Notes",
      "admin.poNotesPlaceholder": "Optional: morning market purchase",
      "admin.poTotalLabel": "Total ERP Cash Outflow:",
      "admin.poSubmit": "Save Purchase Order & Add Stock",
      "admin.finishedTitle": "Finished Goods Stock (Vacuum Pouches)",
      "admin.thSku": "SKU & Variant",
      "admin.thSellPrice": "Selling Price",
      "admin.thHpp": "COGS",
      "admin.poHistoryTitle": "Purchase Order History (Incoming PO)",
      "admin.thPoCode": "Code / Receipt",
      "admin.thPoSupItem": "Supplier & Item",
      "admin.thTotal": "Total",
      "admin.batchTitle": "3-Hearth Cooking Batch Schedule & Execution",
      "admin.batchBadge": "BOM → Auto COGS",
      "admin.batchProduct": "Target Product",
      "admin.batchQty": "Target Yield (Pouches/Packs)",
      "admin.batchTungku": "Select Hearth",
      "admin.tungku1": "Hearth 1 (Main)",
      "admin.tungku2": "Hearth 2 (Beef Lung / Side)",
      "admin.tungku3": "Hearth 3 (Hampers / Bulk)",
      "admin.batchSlot": "Cooking Shift",
      "admin.batchOverhead": "Hearth Overhead Cost (Rp)",
      "admin.batchBomTitle": "Bill of Materials (BOM) Usage:",
      "admin.batchNotes": "Kitchen Notes",
      "admin.batchNotesPlaceholder": "e.g. Pure pressed coconut milk slow-cooked 8h",
      "admin.batchSubmit": "Complete Cooking & Add Product Stock",
      "admin.deliveryTitle": "Courier Delivery Queue (Maps Pin)",
      "admin.deliveryBadge": "Synced to Tracking",
      "admin.thOrderRecipient": "Order & Recipient",
      "admin.thAddrMaps": "Address & Maps Route",
      "admin.thCourierStatus": "Courier Status",
      "admin.thDeliveryAction": "Delivery Action",
      "admin.batchHistTitle": "3-Hearth Production Batch History & Actual COGS",
      "admin.thBatchCode": "Batch Code",
      "admin.thProdTungku": "Product & Hearth",
      "admin.thYield": "Yield",
      "admin.thMatCost": "Material Cost",
      "admin.thOverhead": "Overhead",
      "admin.thHppUnit": "COGS / Unit",
      "admin.footerInfo": "Data is stored locally in your browser & synced across tabs via BroadcastChannel.",
      "admin.footerCopyright": "© 2026 Rendang Daging 3 Tungku • Integrated CRM – SCM – ERP Panel.",

      // Common / Toasts
      "toast.msgSaved": "Your message has been saved and is ready for the 3 Tungku team.",
      "toast.msgFailed": "Failed to send message.",
      "toast.exported": "JSON data exported successfully.",
      "toast.imported": "JSON data imported & synced successfully.",
      "toast.importErr": "Invalid JSON file format.",
      "toast.resetConfirm": "Reset all transactions, stock, and cashbook to the initial MSME demo data?",
      "toast.resetDone": "Rendang 3 Tungku demo data has been restored to initial state."
    }
  };

  var PRODUCT_EN = {
    "PRD-DGG-250": {
      name: "3-Hearth Beef Rendang (250 gr)",
      category: "Ready-to-Eat",
      description:
        "Tenderloin beef rendang slow-cooked for 6–7 hours over 3 traditional hearths with pure coconut milk and authentic Minang spices. Vacuum-sealed pouch, shelf-stable."
    },
    "PRD-DGG-500": {
      name: "3-Hearth Beef Rendang (500 gr)",
      category: "Ready-to-Eat",
      description:
        "Family pack (8–10 cuts) of rich beef rendang simmered in natural coconut oil. Great value for family meals or gatherings."
    },
    "PRD-PRU-250": {
      name: "3-Hearth Beef Lung Rendang (250 gr)",
      category: "Ready-to-Eat",
      description:
        "Tender beef lung coated in savory, dry-roasted rendang spice crumble. Ideal as a ready-to-eat pantry staple or out-of-town gift."
    },
    "PRD-PRU-500": {
      name: "3-Hearth Beef Lung Rendang (500 gr)",
      category: "Ready-to-Eat",
      description:
        "Family pack (500 gr) of tender beef lung coated in savory, dry-roasted rendang spice crumble. Practical for family meals or out-of-town shipping."
    }
  };

  var STATUS_EN = {
    new: "New Order",
    confirmed: "Payment Confirmed",
    cooking: "Cooking (3 Hearths)",
    packed: "Vacuum Packed",
    in_transit: "Out for Delivery",
    delivered: "Delivered",
    cancelled: "Cancelled",
    waiting_pickup: "Awaiting Courier"
  };

  var CHANNEL_EN = {
    web: "Official Website",
    whatsapp: "WhatsApp",
    shopee: "Shopee",
    direct: "Walk-In / POS"
  };

  var PG_LABEL_EN = {
    qris: "Dynamic QRIS (GoPay, OVO, Dana, BCA, Mandiri)",
    va_bca: "BCA Virtual Account",
    va_bri: "BRI Virtual Account (BRIVA)",
    va_mandiri: "Mandiri Virtual Account",
    ewallet_ovo: "E-Wallet (OVO / DANA)",
    shopee_pay: "ShopeePay / Shopee Escrow",
    transfer_manual: "Manual Bank Transfer (Admin Verification)",
    cod: "Cash on Delivery (Local Courier COD)"
  };

  var SLOT_EN = {
    "Batch Pagi (06:00 - 14:00 WIB)": "Morning Batch (06:00 - 14:00 WIB)",
    "Batch Siang (10:00 - 18:00 WIB)": "Midday Batch (10:00 - 18:00 WIB)",
    "Batch Sore (14:00 - 22:00 WIB)": "Afternoon Batch (14:00 - 22:00 WIB)",
    "Stok Siap Kirim (Vakum)": "Ready Stock (Vacuum Pouch)",
    "Ready Stock Pouch Vakum": "Ready Stock (Vacuum Pouch)"
  };

  function formatTemplate(str, vars) {
    if (!vars) return str;
    return String(str).replace(/\{(\w+)\}/g, function (match, key) {
      return Object.prototype.hasOwnProperty.call(vars, key) ? vars[key] : match;
    });
  }

  function t(key, vars) {
    var langDict = DICT[currentLang] || DICT.id;
    var val = Object.prototype.hasOwnProperty.call(langDict, key)
      ? langDict[key]
      : Object.prototype.hasOwnProperty.call(DICT.id, key)
      ? DICT.id[key]
      : key;
    return formatTemplate(val, vars);
  }

  function tProduct(product) {
    if (!product) return { name: "", category: "", description: "" };
    if (currentLang === "en" && PRODUCT_EN[product.id]) {
      return PRODUCT_EN[product.id];
    }
    return {
      name: product.name,
      category: product.category,
      description: product.description
    };
  }

  function tStatus(statusKey) {
    if (currentLang === "en" && STATUS_EN[statusKey]) {
      return STATUS_EN[statusKey];
    }
    var cfg = global.R3TConfig;
    if (cfg && cfg.ORDER_STATUS_LABELS && cfg.ORDER_STATUS_LABELS[statusKey]) {
      return cfg.ORDER_STATUS_LABELS[statusKey];
    }
    if (cfg && cfg.DELIVERY_STATUS_LABELS && cfg.DELIVERY_STATUS_LABELS[statusKey]) {
      return cfg.DELIVERY_STATUS_LABELS[statusKey];
    }
    return statusKey;
  }

  function tChannel(channelKey) {
    if (currentLang === "en" && CHANNEL_EN[channelKey]) {
      return CHANNEL_EN[channelKey];
    }
    var cfg = global.R3TConfig;
    if (cfg && cfg.CHANNELS && cfg.CHANNELS[channelKey]) {
      return cfg.CHANNELS[channelKey].label;
    }
    return channelKey;
  }

  function tPaymentLabel(code, fallbackLabel) {
    if (currentLang === "en" && PG_LABEL_EN[code]) {
      return PG_LABEL_EN[code];
    }
    return fallbackLabel || code;
  }

  function tSlot(slotStr) {
    if (currentLang === "en" && SLOT_EN[slotStr]) {
      return SLOT_EN[slotStr];
    }
    return slotStr;
  }

  function updateToggleButtons() {
    document.querySelectorAll("[data-lang-switch]").forEach(function (btn) {
      var lang = btn.getAttribute("data-lang-switch");
      var isActive = lang === currentLang;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });
  }

  function applyDomTranslations() {
    document.documentElement.lang = currentLang;

    var titleEl = document.querySelector("title[data-i18n]");
    if (titleEl) {
      document.title = t(titleEl.getAttribute("data-i18n"));
    }

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      if (el.tagName === "TITLE") return;
      el.textContent = t(el.getAttribute("data-i18n"));
    });

    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      el.innerHTML = t(el.getAttribute("data-i18n-html"));
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
    });

    document.querySelectorAll("[data-i18n-title]").forEach(function (el) {
      el.setAttribute("title", t(el.getAttribute("data-i18n-title")));
    });

    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria")));
    });

    updateToggleButtons();
  }

  function injectLangToggle() {
    var navList = document.getElementById("mainNav");
    if (!navList || navList.querySelector(".nav-lang-item")) return;

    var li = document.createElement("li");
    li.className = "nav-lang-item";
    li.innerHTML =
      '<div class="lang-switch" role="group" aria-label="Language switcher">' +
        '<button type="button" class="lang-btn" data-lang-switch="id">ID</button>' +
        '<button type="button" class="lang-btn" data-lang-switch="en">EN</button>' +
      "</div>";

    navList.appendChild(li);

    li.querySelectorAll("[data-lang-switch]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setLang(btn.getAttribute("data-lang-switch"));
      });
    });

    updateToggleButtons();
  }

  function setLang(lang) {
    var next = lang === "en" ? "en" : "id";
    currentLang = next;
    try {
      global.localStorage.setItem(LANG_KEY, next);
    } catch (e) {
      // Ignore storage errors
    }
    applyDomTranslations();
    listeners.forEach(function (cb) {
      try {
        cb(next);
      } catch (e) {
        // Keep other listeners running
      }
    });
  }

  function getLang() {
    return currentLang;
  }

  function onChange(cb) {
    if (typeof cb === "function") {
      listeners.push(cb);
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    injectLangToggle();
    applyDomTranslations();
  });

  global.R3Ti18n = {
    t: t,
    tProduct: tProduct,
    tStatus: tStatus,
    tChannel: tChannel,
    tPaymentLabel: tPaymentLabel,
    tSlot: tSlot,
    getLang: getLang,
    setLang: setLang,
    onChange: onChange,
    applyDomTranslations: applyDomTranslations
  };
})(window);
