/* ============================================================================
   Rendang Daging 3 Tungku — Synchronized CRM + SCM + ERP Store Engine
   Satu transaksi/aksi otomatis memperbarui CRM, SCM, dan ERP secara atomik.
   ============================================================================ */
(function (global) {
  "use strict";

  var Config = global.R3TConfig;
  var Utils = global.R3TUtils;
  var Seed = global.R3TSeed;

  var listeners = [];
  var channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(Config.SYNC_CHANNEL) : null;

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function generateUniqueCode(prefix, list, field) {
    var idx = Array.isArray(list) ? list.length : 0;
    var code = Utils.generateSequenceCode(prefix, idx);
    var exists = function (candidate) {
      return (list || []).some(function (item) {
        return item && item[field] === candidate;
      });
    };
    while (exists(code)) {
      idx += 1;
      code = Utils.generateSequenceCode(prefix, idx);
    }
    return code;
  }

  function extractLatLng(mapsUrl) {
    if (!mapsUrl) return { latitude: null, longitude: null };
    var match = String(mapsUrl).match(/(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/);
    if (!match) return { latitude: null, longitude: null };
    var lat = Number(match[1]);
    var lng = Number(match[2]);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return { latitude: null, longitude: null };
    return { latitude: lat, longitude: lng };
  }

  function bookOrderIncomeTx(state, order, nowIso, description) {
    var alreadyBooked = state.financialTransactions.some(function (f) {
      return f.referenceType === "order" && f.referenceId === order.id && f.txType === "income";
    });
    if (alreadyBooked) return false;
    var fee = order.gatewayFee || 0;
    state.financialTransactions.unshift({
      id: Utils.generateId("FIN"),
      txCode: generateUniqueCode("FIN", state.financialTransactions, "txCode"),
      txType: "income",
      category: order.channel === "shopee" ? "shopee_settlement" : "sales_order",
      referenceType: "order",
      referenceId: order.id,
      paymentMethod: order.paymentMethod,
      grossAmount: order.totalAmount,
      feeAmount: fee,
      netAmount: Math.max(0, order.totalAmount - fee),
      description: description,
      recordedAt: nowIso
    });
    return true;
  }

  // Foto produk dipindah ke format WebP (lebih ringan). Data lama di localStorage
  // pengunjung masih menyimpan alamat .jpg, jadi alamatnya disesuaikan saat dibaca.
  var WEBP_IMAGES = ["rendang-daging-3tungku", "rendang-paru-3tungku", "paket-hampers-3tungku"];

  function migrateImagePaths(state) {
    if (!state || !Array.isArray(state.products)) return;
    state.products.forEach(function (p) {
      if (!p || typeof p.imagePath !== "string") return;
      WEBP_IMAGES.forEach(function (name) {
        if (p.imagePath === "assets/img/" + name + ".jpg") {
          p.imagePath = "assets/img/" + name + ".webp";
        }
      });
    });
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(Config.STORAGE_KEY);
      if (!raw) {
        var initial = Seed.createSeedData();
        saveState(initial, false);
        return initial;
      }
      var parsed = JSON.parse(raw);
      if (
        !parsed ||
        typeof parsed !== "object" ||
        parsed.schemaVersion !== Config.SCHEMA_VERSION ||
        !Array.isArray(parsed.products) ||
        !Array.isArray(parsed.orders)
      ) {
        var repaired = Seed.createSeedData();
        saveState(repaired, false);
        return repaired;
      }
      migrateImagePaths(parsed);
      return parsed;
    } catch (err) {
      var fallback = Seed.createSeedData();
      saveState(fallback, false);
      return fallback;
    }
  }

  function saveState(nextState, broadcast) {
    nextState.lastUpdatedAt = new Date().toISOString();
    localStorage.setItem(Config.STORAGE_KEY, JSON.stringify(nextState));
    notifyListeners(nextState);
    if (broadcast !== false && channel) {
      try {
        channel.postMessage({ type: "STATE_UPDATED", at: nextState.lastUpdatedAt });
      } catch (e) {
        // Ignore broadcast error in restricted contexts
      }
    }
  }

  function notifyListeners(stateSnapshot) {
    var snap = clone(stateSnapshot || loadState());
    listeners.forEach(function (fn) {
      try {
        fn(snap);
      } catch (e) {
        console.error("R3TStore listener error:", e);
      }
    });
  }

  if (channel) {
    channel.onmessage = function () {
      notifyListeners(loadState());
    };
  }

  window.addEventListener("storage", function (ev) {
    if (ev.key === Config.STORAGE_KEY) {
      notifyListeners(loadState());
    }
  });

  function subscribe(fn) {
    if (typeof fn === "function") {
      listeners.push(fn);
    }
    return function unsubscribe() {
      listeners = listeners.filter(function (item) {
        return item !== fn;
      });
    };
  }

  function getState() {
    return clone(loadState());
  }

  function resetToSeed() {
    var fresh = Seed.createSeedData();
    saveState(fresh, true);
    return clone(fresh);
  }

  function exportStateJson() {
    return JSON.stringify(loadState(), null, 2);
  }

  function importStateJson(jsonString) {
    var parsed = JSON.parse(String(jsonString || ""));
    var requiredArrays = [
      "products",
      "rawMaterials",
      "suppliers",
      "customers",
      "orders",
      "purchaseOrders",
      "productionBatches",
      "deliveries",
      "paymentGatewayTransactions",
      "financialTransactions"
    ];
    for (var i = 0; i < requiredArrays.length; i++) {
      if (!Array.isArray(parsed[requiredArrays[i]])) {
        throw new Error("Struktur JSON tidak valid: array '" + requiredArrays[i] + "' tidak ditemukan.");
      }
    }
    if (!Array.isArray(parsed.productRecipes)) {
      parsed.productRecipes = Seed.createSeedData().productRecipes;
    }
    if (!Array.isArray(parsed.contactMessages)) {
      parsed.contactMessages = [];
    }
    parsed.schemaVersion = Config.SCHEMA_VERSION;
    saveState(parsed, true);
    return clone(parsed);
  }

  // --------------------------------------------------------------------------
  // CRM + SCM + ERP: Buat Pesanan Terintegrasi (Web / WA / Shopee + Payment Gateway)
  // --------------------------------------------------------------------------
  function createOrder(payload) {
    var state = loadState();
    var nowIso = new Date().toISOString();

    var customerName = Utils.sanitizeText(payload.customerName, 100);
    var rawPhone = String(payload.customerPhone || "").trim();
    var customerPhone = Utils.normalizePhone(rawPhone);
    var channelName = payload.channel || "web";
    var shopeeOrderId = Utils.sanitizeText(payload.shopeeOrderId || "", 32).toUpperCase();
    var shopeeUsername = Utils.sanitizeText(payload.shopeeUsername || "", 60);
    var deliveryAddress = Utils.sanitizeText(payload.deliveryAddress, 300);
    var district = Utils.sanitizeText(payload.district || "", 80);
    var mapsUrlRaw = Utils.sanitizeText(payload.mapsUrl || "", 400);
    var paymentMethod = payload.paymentMethod || "qris";
    var fulfillmentType = payload.fulfillmentType || (channelName === "shopee" ? "shopee_courier" : "delivery");
    var shippingCost = Utils.parseNonNegativeNumber(payload.shippingCost, 0);
    var cookingSlot = Utils.sanitizeText(payload.cookingSlot || Config.COOKING_SLOTS[2], 80);
    var notes = Utils.sanitizeText(payload.notes || "", 260);
    var markPaidImmediately = Boolean(payload.markPaidImmediately);

    if (customerName.length < 2) throw new Error("Nama pelanggan minimal 2 karakter.");
    if (!Utils.isValidIndonesianPhone(rawPhone)) {
      throw new Error("Nomor WhatsApp tidak valid (gunakan format 08... atau 628...).");
    }
    if (!Config.CHANNELS[channelName]) throw new Error("Kanal pesanan tidak dikenal.");
    if (channelName === "shopee") {
      if (!Utils.isValidShopeeOrderId(shopeeOrderId)) {
        throw new Error("ID Pesanan Shopee wajib diisi (12–20 karakter huruf/angka tanpa spasi).");
      }
      var dupShopee = state.orders.some(function (o) {
        return o.shopeeOrderId && o.shopeeOrderId === shopeeOrderId && o.orderStatus !== "cancelled";
      });
      if (dupShopee) {
        throw new Error("Shopee Order ID " + shopeeOrderId + " sudah tercatat di sistem.");
      }
    }
    if (deliveryAddress.length < 8) throw new Error("Alamat pengiriman minimal 8 karakter.");
    if (mapsUrlRaw && !Utils.isValidMapsUrl(mapsUrlRaw)) {
      throw new Error("Link Shareloc harus berupa URL Google Maps atau koordinat (contoh: -6.2775,106.8032).");
    }
    if (!Config.PAYMENT_GATEWAYS[paymentMethod]) {
      throw new Error("Metode pembayaran tidak valid.");
    }
    if (!Array.isArray(payload.items) || payload.items.length === 0) {
      throw new Error("Pilih minimal 1 produk rendang.");
    }

    // Validasi item & stok produk jadi di SCM
    var orderItems = [];
    var subtotal = 0;
    var estimatedHpp = 0;

    payload.items.forEach(function (reqItem) {
      var qty = Utils.parsePositiveInt(reqItem.qty, 0);
      if (qty <= 0) throw new Error("Jumlah item harus lebih dari 0.");
      var product = state.products.find(function (p) {
        return p.id === reqItem.productId;
      });
      if (!product) throw new Error("Produk tidak ditemukan.");
      if (product.stockQty < qty) {
        throw new Error("Stok " + product.name + " tersisa " + product.stockQty + " pcs. Kurangi jumlah atau catat batch masak baru di SCM.");
      }
      var unitPrice = channelName === "shopee" ? product.shopeePrice : product.sellingPrice;
      var lineTotal = unitPrice * qty;
      subtotal += lineTotal;
      estimatedHpp += product.standardHpp * qty;

      orderItems.push({
        productId: product.id,
        sku: product.sku,
        productName: product.name,
        qty: qty,
        unitPrice: unitPrice,
        unitHpp: product.standardHpp,
        lineTotal: lineTotal
      });
    });

    // 1. CRM: Simpan/perbarui profil pelanggan & titik shareloc (disimpan 1x)
    var resolvedMapsUrl = mapsUrlRaw ? Utils.formatMapsHref(mapsUrlRaw, deliveryAddress) : "";
    var coords = extractLatLng(resolvedMapsUrl || mapsUrlRaw);
    var customer = state.customers.find(function (c) {
      return c.phone === customerPhone;
    });
    if (!customer) {
      customer = {
        id: Utils.generateId("CUST"),
        name: customerName,
        phone: customerPhone,
        shopeeUsername: shopeeUsername,
        address: deliveryAddress,
        district: district,
        mapsUrl: resolvedMapsUrl || Utils.formatMapsHref("", deliveryAddress),
        latitude: coords.latitude,
        longitude: coords.longitude,
        notes: "",
        totalOrders: 0,
        completedOrders: 0,
        totalSpent: 0,
        lastOrderCode: "",
        lastOrderStatus: "",
        lastOrderAt: null,
        createdAt: nowIso,
        updatedAt: nowIso
      };
      state.customers.unshift(customer);
    } else {
      customer.name = customerName;
      customer.address = deliveryAddress;
      if (district) customer.district = district;
      if (shopeeUsername) customer.shopeeUsername = shopeeUsername;
      if (resolvedMapsUrl) {
        customer.mapsUrl = resolvedMapsUrl;
        if (coords.latitude !== null) customer.latitude = coords.latitude;
        if (coords.longitude !== null) customer.longitude = coords.longitude;
      }
      if (typeof customer.completedOrders !== "number") customer.completedOrders = 0;
      customer.updatedAt = nowIso;
    }

    // 2. SCM: Potong stok produk jadi secara langsung
    orderItems.forEach(function (oi) {
      var prod = state.products.find(function (p) {
        return p.id === oi.productId;
      });
      if (prod) {
        prod.stockQty = Math.max(0, prod.stockQty - oi.qty);
        prod.updatedAt = nowIso;
      }
    });

    // 3. Payment Gateway & Total Order
    var totalAmount = subtotal + shippingCost;
    var gwConfig = Config.PAYMENT_GATEWAYS[paymentMethod];
    var gatewayFee = Utils.calculateGatewayFee(paymentMethod, totalAmount);
    var orderId = Utils.generateId("ORD");
    var orderCode = generateUniqueCode("R3T", state.orders, "orderCode");
    var gatewayRef = "PG-" + paymentMethod.toUpperCase() + "-" + orderCode.replace(/[^A-Z0-9]/g, "").slice(-8);
    var isPaid = markPaidImmediately || (channelName === "shopee" && paymentMethod === "shopee_pay");
    var orderStatus = isPaid ? "confirmed" : "new";

    var vaOrQrisCode =
      paymentMethod === "qris"
        ? "00020101021226680016ID.CO.3TUNGKU.WWW0215" + gatewayRef
        : paymentMethod.indexOf("va_") === 0
        ? "8808" + customerPhone.slice(-10)
        : paymentMethod === "shopee_pay"
        ? "SHOPEE-" + (shopeeOrderId || orderCode)
        : gatewayRef;

    var newOrder = {
      id: orderId,
      orderCode: orderCode,
      customerId: customer.id,
      customerName: customer.name,
      customerPhone: customer.phone,
      channel: channelName,
      shopeeOrderId: shopeeOrderId,
      shopeeUsername: shopeeUsername || customer.shopeeUsername || "",
      paymentMethod: paymentMethod,
      paymentGatewayProvider: gwConfig.provider,
      paymentGatewayRef: gatewayRef,
      paymentStatus: isPaid ? "paid" : "pending",
      orderStatus: orderStatus,
      fulfillmentType: fulfillmentType,
      deliveryAddress: deliveryAddress,
      mapsUrl: customer.mapsUrl,
      items: orderItems,
      subtotal: subtotal,
      shippingCost: shippingCost,
      gatewayFee: gatewayFee,
      discountAmount: 0,
      totalAmount: totalAmount,
      estimatedHpp: estimatedHpp,
      cookingSlot: cookingSlot,
      notes: notes,
      paidAt: isPaid ? nowIso : null,
      createdAt: nowIso,
      updatedAt: nowIso,
      logs: [
        {
          status: "new",
          actor: channelName === "shopee" ? "Shopee Sync" : "Checkout Sistem",
          note:
            channelName === "shopee"
              ? "Order Shopee #" + shopeeOrderId + " dicatat & stok dipotong"
              : "Order " + orderCode + " dibuat via " + Config.CHANNELS[channelName].label,
          createdAt: nowIso
        }
      ]
    };

    if (isPaid) {
      newOrder.logs.push({
        status: "confirmed",
        actor: gwConfig.provider,
        note: "Pembayaran terverifikasi (" + gwConfig.label + ")",
        createdAt: nowIso
      });
    }

    state.orders.unshift(newOrder);

    // Log Payment Gateway
    var expiresAt = new Date(Date.now() + (gwConfig.expiryMinutes || 60) * 60000).toISOString();
    state.paymentGatewayTransactions.unshift({
      id: Utils.generateId("PGTX"),
      orderId: orderId,
      orderCode: orderCode,
      gatewayRef: gatewayRef,
      provider: gwConfig.provider,
      channel: paymentMethod,
      grossAmount: totalAmount,
      feeAmount: gatewayFee,
      netAmount: Math.max(0, totalAmount - gatewayFee),
      vaOrQrisCode: vaOrQrisCode,
      status: isPaid ? "paid" : "pending",
      expiresAt: expiresAt,
      paidAt: isPaid ? nowIso : null,
      createdAt: nowIso
    });

    // 4. SCM: Buat tiket antrean pengiriman kurir
    state.deliveries.unshift({
      id: Utils.generateId("DEL"),
      orderId: orderId,
      orderCode: orderCode,
      channel: channelName,
      shopeeOrderId: shopeeOrderId,
      courierName: channelName === "shopee" ? "Kurir Shopee" : fulfillmentType === "pickup" ? "Ambil di Dapur Depok" : "Menunggu Penugasan",
      courierPhone: "",
      recipientName: customer.name,
      recipientPhone: customer.phone,
      deliveryAddress: deliveryAddress,
      mapsUrl: customer.mapsUrl,
      status: "waiting_pickup",
      dispatchedAt: null,
      deliveredAt: null,
      deliveryNote: notes || "Siap dikemas sesuai jadwal " + cookingSlot
    });

    // 5. CRM + ERP: Update statistik & riwayat pelanggan serta catat pemasukan bila lunas
    customer.totalOrders += 1;
    customer.lastOrderCode = orderCode;
    customer.lastOrderStatus = orderStatus;
    customer.lastOrderAt = nowIso;
    customer.updatedAt = nowIso;
    if (isPaid) {
      customer.totalSpent += totalAmount;
      bookOrderIncomeTx(
        state,
        newOrder,
        nowIso,
        (channelName === "shopee" ? "Penjualan Shopee #" + shopeeOrderId : "Penjualan " + Config.CHANNELS[channelName].label) +
          " (" +
          orderCode +
          ")"
      );
    }

    saveState(state, true);
    if (typeof Utils.saveLastOrder === "function") {
      Utils.saveLastOrder(newOrder, state.products);
    }
    return clone(newOrder);
  }

  // --------------------------------------------------------------------------
  // Payment Gateway Callback / Konfirmasi Pembayaran -> Update CRM & ERP
  // --------------------------------------------------------------------------
  function confirmPaymentGateway(orderId, actorLabel) {
    var state = loadState();
    var nowIso = new Date().toISOString();
    var order = state.orders.find(function (o) {
      return o.id === orderId || o.orderCode === orderId;
    });
    if (!order) throw new Error("Pesanan tidak ditemukan.");
    if (order.orderStatus === "cancelled") throw new Error("Pesanan sudah dibatalkan.");
    if (order.paymentStatus === "paid") return clone(order);

    order.paymentStatus = "paid";
    order.paidAt = nowIso;
    order.updatedAt = nowIso;
    if (order.orderStatus === "new") {
      order.orderStatus = "confirmed";
    }
    order.logs.push({
      status: order.orderStatus,
      actor: actorLabel || order.paymentGatewayProvider || "Payment Gateway",
      note: "Pembayaran " + Utils.formatRupiah(order.totalAmount) + " terkonfirmasi lunas",
      createdAt: nowIso
    });

    var pgTx = state.paymentGatewayTransactions.find(function (t) {
      return t.orderId === order.id;
    });
    if (pgTx) {
      pgTx.status = "paid";
      pgTx.paidAt = nowIso;
    }

    var customer = state.customers.find(function (c) {
      return c.id === order.customerId;
    });
    if (customer) {
      customer.totalSpent += order.totalAmount;
      if (customer.lastOrderCode === order.orderCode) {
        customer.lastOrderStatus = order.orderStatus;
      }
      customer.updatedAt = nowIso;
    }

    bookOrderIncomeTx(
      state,
      order,
      nowIso,
      "Pelunasan " + order.paymentGatewayProvider + " (" + order.orderCode + ")"
    );

    saveState(state, true);
    return clone(order);
  }

  // --------------------------------------------------------------------------
  // Pembatalan Order -> Kembalikan Stok SCM, Sesuaikan Kas ERP & Riwayat CRM
  // --------------------------------------------------------------------------
  function cancelOrder(orderId, reason) {
    var state = loadState();
    var nowIso = new Date().toISOString();
    var order = state.orders.find(function (o) {
      return o.id === orderId || o.orderCode === orderId;
    });
    if (!order) throw new Error("Pesanan tidak ditemukan.");
    if (order.orderStatus === "cancelled") return clone(order);
    if (order.orderStatus === "delivered") {
      throw new Error("Pesanan yang sudah selesai diterima tidak dapat dibatalkan.");
    }

    var safeReason = Utils.sanitizeText(reason || "Dibatalkan admin", 200);
    var wasPaid = order.paymentStatus === "paid";

    order.orderStatus = "cancelled";
    order.paymentStatus = wasPaid ? "refunded" : "expired";
    order.updatedAt = nowIso;
    order.logs.push({
      status: "cancelled",
      actor: "Admin",
      note: safeReason + " — stok dikembalikan ke SCM",
      createdAt: nowIso
    });

    // Kembalikan stok produk ke SCM
    order.items.forEach(function (oi) {
      var prod = state.products.find(function (p) {
        return p.id === oi.productId;
      });
      if (prod) {
        prod.stockQty += oi.qty;
        prod.updatedAt = nowIso;
      }
    });

    // Batalkan delivery di SCM
    var del = state.deliveries.find(function (d) {
      return d.orderId === order.id;
    });
    if (del) {
      del.status = "cancelled";
      del.deliveryNote = "Order dibatalkan: " + safeReason;
    }

    // Sinkronkan status transaksi Payment Gateway di ERP
    var pgTx = state.paymentGatewayTransactions.find(function (t) {
      return t.orderId === order.id;
    });
    if (pgTx) {
      pgTx.status = wasPaid ? "refunded" : "expired";
    }

    // Sinkronkan statistik & riwayat pelanggan di CRM
    var cust = state.customers.find(function (c) {
      return c.id === order.customerId;
    });
    if (cust) {
      cust.totalOrders = Math.max(0, (cust.totalOrders || 0) - 1);
      if (wasPaid) {
        cust.totalSpent = Math.max(0, (cust.totalSpent || 0) - order.totalAmount);
      }
      if (cust.lastOrderCode === order.orderCode) {
        cust.lastOrderStatus = "cancelled";
      }
      cust.updatedAt = nowIso;
    }

    // Jika sudah sempat masuk kas, buat jurnal refund di ERP
    if (wasPaid) {
      state.financialTransactions.unshift({
        id: Utils.generateId("FIN"),
        txCode: generateUniqueCode("FIN", state.financialTransactions, "txCode"),
        txType: "expense",
        category: "refund",
        referenceType: "order",
        referenceId: order.id,
        paymentMethod: order.paymentMethod,
        grossAmount: order.totalAmount,
        feeAmount: 0,
        netAmount: order.totalAmount,
        description: "Refund Pembatalan Order " + order.orderCode + " (" + safeReason + ")",
        recordedAt: nowIso
      });
    }

    saveState(state, true);
    return clone(order);
  }

  // --------------------------------------------------------------------------
  // SCM + ERP: Belanja Bahan Baku (Nota / PO Masuk -> Tambah Stok & Kas Keluar)
  // --------------------------------------------------------------------------
  function recordPurchaseOrder(payload) {
    var state = loadState();
    var nowIso = new Date().toISOString();

    var supplier = state.suppliers.find(function (s) {
      return s.id === payload.supplierId;
    });
    if (!supplier) throw new Error("Pemasok tidak valid.");
    if (!Array.isArray(payload.items) || payload.items.length === 0) {
      throw new Error("Tambahkan minimal 1 bahan baku pada nota belanja.");
    }

    var receiptNo = Utils.sanitizeText(payload.receiptNo || "", 60);
    var notes = Utils.sanitizeText(payload.notes || "", 240);
    var totalCost = 0;
    var poItems = [];

    payload.items.forEach(function (item) {
      var qtyCheck = Utils.validateNumericInput(item.qty, { allowZero: false, min: 0.01 });
      var costCheck = Utils.validateNumericInput(item.unitCost, { allowZero: false, integerOnly: true, min: 1 });
      if (!qtyCheck.valid) {
        throw new Error("Jumlah bahan baku tidak boleh kosong, negatif, atau 0.");
      }
      if (!costCheck.valid) {
        throw new Error("Harga satuan bahan baku harus berupa angka bulat positif (lebih dari Rp 0).");
      }
      var qty = qtyCheck.value;
      var unitCost = costCheck.value;
      var mat = state.rawMaterials.find(function (m) {
        return m.id === item.rawMaterialId;
      });
      if (!mat) throw new Error("Bahan baku tidak ditemukan.");

      var lineTotal = Math.round(qty * unitCost);
      totalCost += lineTotal;

      // Update rata-rata tertimbang & stok SCM
      var prevValue = mat.currentStock * mat.avgUnitCost;
      var newStock = Number((mat.currentStock + qty).toFixed(2));
      mat.avgUnitCost = newStock > 0 ? Math.round((prevValue + lineTotal) / newStock) : Math.round(unitCost);
      mat.currentStock = newStock;
      mat.updatedAt = nowIso;

      poItems.push({
        rawMaterialId: mat.id,
        name: mat.name,
        qty: qty,
        unit: mat.unit,
        unitCost: Math.round(unitCost),
        lineTotal: lineTotal
      });
    });

    var poId = Utils.generateId("PO");
    var poCode = generateUniqueCode("PO-3T", state.purchaseOrders, "poCode");
    var newPo = {
      id: poId,
      poCode: poCode,
      supplierId: supplier.id,
      supplierName: supplier.name,
      receiptNo: receiptNo || "NOTA-" + poCode.slice(-6),
      items: poItems,
      totalCost: totalCost,
      status: "received",
      purchasedAt: nowIso,
      notes: notes || "Belanja bahan baku dapur 3 Tungku"
    };

    state.purchaseOrders.unshift(newPo);
    state.financialTransactions.unshift({
      id: Utils.generateId("FIN"),
      txCode: generateUniqueCode("FIN", state.financialTransactions, "txCode"),
      txType: "expense",
      category: "raw_material_purchase",
      referenceType: "purchase_order",
      referenceId: poId,
      paymentMethod: "transfer_manual",
      grossAmount: totalCost,
      feeAmount: 0,
      netAmount: totalCost,
      description: "Nota Belanja " + newPo.receiptNo + " (" + supplier.name + ")",
      recordedAt: nowIso
    });

    saveState(state, true);
    return clone(newPo);
  }

  // --------------------------------------------------------------------------
  // SCM + ERP: Batch Masak 3 Tungku (Potong Bahan Baku -> Tambah Produk Jadi + HPP)
  // --------------------------------------------------------------------------
  function completeProductionBatch(payload) {
    var state = loadState();
    var nowIso = new Date().toISOString();

    var product = state.products.find(function (p) {
      return p.id === payload.productId;
    });
    if (!product) throw new Error("Produk target masak tidak ditemukan.");

    var qtyCheck = Utils.validateNumericInput(payload.qty, { allowZero: false, integerOnly: true, min: 1 });
    if (!qtyCheck.valid) {
      throw new Error("Jumlah porsi/pouch batch masak harus angka bulat minimal 1 (tidak boleh kosong atau negatif).");
    }
    var qty = qtyCheck.value;
    var tungkuNumber = [1, 2, 3].indexOf(Number(payload.tungkuNumber)) >= 0 ? Number(payload.tungkuNumber) : 1;
    var overheadCheck =
      payload.overheadCost === undefined
        ? { valid: true, value: Config.BUSINESS.cookingOverheadPerBatch }
        : Utils.validateNumericInput(payload.overheadCost, { allowZero: true, integerOnly: true, min: 0 });
    if (!overheadCheck.valid) {
      throw new Error("Biaya overhead tungku tidak boleh kosong, negatif, atau desimal.");
    }
    var overheadCost = overheadCheck.value;
    var cookSlot = Utils.sanitizeText(payload.cookSlot || Config.COOKING_SLOTS[0], 80);
    var notes = Utils.sanitizeText(payload.notes || "", 200);

    var recipeRows = state.productRecipes.filter(function (r) {
      return r.productId === product.id;
    });
    if (recipeRows.length === 0) {
      throw new Error("Resep BOM untuk " + product.name + " belum terdaftar.");
    }

    // Validasi kecukupan seluruh bahan baku sebelum memotong
    var materialCost = 0;
    recipeRows.forEach(function (row) {
      var mat = state.rawMaterials.find(function (m) {
        return m.id === row.rawMaterialId;
      });
      if (!mat) throw new Error("Bahan baku resep hilang.");
      var needed = Number((row.qtyPerUnit * qty).toFixed(2));
      if (mat.currentStock < needed) {
        throw new Error(
          "Stok bahan '" + mat.name + "' kurang (" + mat.currentStock + " " + mat.unit + ", butuh " + needed + " " + mat.unit + ")."
        );
      }
      materialCost += needed * mat.avgUnitCost;
    });

    // Potong bahan baku
    recipeRows.forEach(function (row) {
      var mat = state.rawMaterials.find(function (m) {
        return m.id === row.rawMaterialId;
      });
      var needed = Number((row.qtyPerUnit * qty).toFixed(2));
      mat.currentStock = Math.max(0, Number((mat.currentStock - needed).toFixed(2)));
      mat.updatedAt = nowIso;
    });

    materialCost = Math.round(materialCost);
    var totalBatchHpp = materialCost + Math.round(overheadCost);
    var unitHpp = Math.round(totalBatchHpp / qty);

    // Tambah stok produk jadi & perbarui standar HPP terkini
    product.stockQty += qty;
    product.standardHpp = unitHpp;
    product.updatedAt = nowIso;

    var batchId = Utils.generateId("BATCH");
    var batchCode = generateUniqueCode("BATCH-3T", state.productionBatches, "batchCode");
    var newBatch = {
      id: batchId,
      batchCode: batchCode,
      productId: product.id,
      productName: product.name,
      plannedQty: qty,
      producedQty: qty,
      tungkuNumber: tungkuNumber,
      cookDate: nowIso.slice(0, 10),
      cookSlot: cookSlot,
      materialCost: materialCost,
      overheadCost: Math.round(overheadCost),
      totalBatchHpp: totalBatchHpp,
      unitHpp: unitHpp,
      status: "completed",
      notes: notes || "Masak 3 Tungku selesai & dikemas vakum",
      createdAt: nowIso
    };

    state.productionBatches.unshift(newBatch);

    if (overheadCost > 0) {
      state.financialTransactions.unshift({
        id: Utils.generateId("FIN"),
        txCode: generateUniqueCode("FIN", state.financialTransactions, "txCode"),
        txType: "expense",
        category: "production_overhead",
        referenceType: "production_batch",
        referenceId: batchId,
        paymentMethod: "transfer_manual",
        grossAmount: Math.round(overheadCost),
        feeAmount: 0,
        netAmount: Math.round(overheadCost),
        description: "Biaya Overhead Masak " + batchCode + " (Tungku " + tungkuNumber + ")",
        recordedAt: nowIso
      });
    }

    saveState(state, true);
    return clone(newBatch);
  }

  // --------------------------------------------------------------------------
  // SCM + CRM + ERP: Update Status Kurir & Order (Sinkron ke Tracking & Pelunasan COD)
  // --------------------------------------------------------------------------
  function updateDeliveryStatus(deliveryId, nextStatus, courierName, note, actorLabel) {
    var state = loadState();
    var nowIso = new Date().toISOString();
    var del = state.deliveries.find(function (d) {
      return d.id === deliveryId || d.orderId === deliveryId || d.orderCode === deliveryId;
    });
    if (!del) throw new Error("Tiket pengiriman tidak ditemukan.");
    if (!Config.DELIVERY_STATUS_LABELS[nextStatus]) {
      throw new Error("Status pengiriman tidak valid.");
    }

    var order = state.orders.find(function (o) {
      return o.id === del.orderId;
    });
    if (del.status === "cancelled" || (order && order.orderStatus === "cancelled")) {
      throw new Error("Pengiriman untuk pesanan yang sudah dibatalkan tidak dapat diperbarui.");
    }
    if (del.status === "delivered" && nextStatus === "delivered") {
      return clone(del);
    }

    del.status = nextStatus;
    if (courierName) del.courierName = Utils.sanitizeText(courierName, 80);
    if (note) del.deliveryNote = Utils.sanitizeText(note, 200);
    if (nextStatus === "in_transit" && !del.dispatchedAt) del.dispatchedAt = nowIso;
    if (nextStatus === "delivered") del.deliveredAt = nowIso;

    if (order) {
      order.orderStatus = nextStatus === "waiting_pickup" ? "packed" : nextStatus;
      order.updatedAt = nowIso;
      order.logs.push({
        status: order.orderStatus,
        actor: actorLabel || del.courierName || "Kurir 3 Tungku",
        note: Config.DELIVERY_STATUS_LABELS[nextStatus] + (del.deliveryNote ? " — " + del.deliveryNote : ""),
        createdAt: nowIso
      });

      var customer = state.customers.find(function (c) {
        return c.id === order.customerId;
      });

      if (customer) {
        if (customer.lastOrderCode === order.orderCode) {
          customer.lastOrderStatus = order.orderStatus;
        }
        if (nextStatus === "delivered") {
          customer.completedOrders = (customer.completedOrders || 0) + 1;
        }
        customer.updatedAt = nowIso;
      }

      // Jika pesanan COD selesai diterima, otomatis lunaskan tagihan ke ERP & CRM
      if (nextStatus === "delivered" && order.paymentMethod === "cod" && order.paymentStatus === "pending") {
        order.paymentStatus = "paid";
        order.paidAt = nowIso;
        order.logs.push({
          status: "delivered",
          actor: "Kurir COD / ERP",
          note: "Pembayaran COD " + Utils.formatRupiah(order.totalAmount) + " diterima & dicatat ke Buku Kas ERP",
          createdAt: nowIso
        });

        var pgTx = state.paymentGatewayTransactions.find(function (t) {
          return t.orderId === order.id;
        });
        if (pgTx) {
          pgTx.status = "paid";
          pgTx.paidAt = nowIso;
        }

        if (customer) {
          customer.totalSpent += order.totalAmount;
        }

        bookOrderIncomeTx(
          state,
          order,
          nowIso,
          "Pelunasan COD Kurir Lokal (" + order.orderCode + ")"
        );
      }
    }

    saveState(state, true);
    return clone(del);
  }

  function completeCustomerOrder(orderId) {
    var state = loadState();
    var order = state.orders.find(function (o) {
      return o.id === orderId || o.orderCode === orderId;
    });
    if (!order) throw new Error("Pesanan tidak ditemukan.");
    if (order.orderStatus === "cancelled") {
      throw new Error("Pesanan sudah dibatalkan.");
    }
    if (order.orderStatus === "delivered") {
      return clone(order);
    }
    var canComplete =
      order.orderStatus === "in_transit" ||
      (order.fulfillmentType === "pickup" && (order.orderStatus === "confirmed" || order.orderStatus === "packed"));
    if (!canComplete) {
      throw new Error("Pesanan hanya dapat diselesaikan setelah dalam pengantaran atau siap diambil.");
    }

    updateDeliveryStatus(
      order.id,
      "delivered",
      "",
      "Dikonfirmasi selesai diterima oleh pelanggan",
      "Pelanggan (Tracking)"
    );

    var updated = loadState().orders.find(function (o) {
      return o.id === order.id;
    });
    return clone(updated);
  }

  function recordManualExpense(payload) {
    var state = loadState();
    var amountCheck = Utils.validateNumericInput(payload.amount, { allowZero: false, integerOnly: true, min: 1 });
    var category = Utils.sanitizeText(payload.category || "operational", 60);
    var description = Utils.sanitizeText(payload.description || "", 240);
    var paymentMethod = payload.paymentMethod || "transfer_manual";

    if (!amountCheck.valid) {
      throw new Error("Nominal pengeluaran harus berupa angka bulat lebih dari Rp 0 (tidak boleh kosong atau negatif).");
    }
    var amount = amountCheck.value;
    if (description.length < 4) throw new Error("Deskripsi pengeluaran minimal 4 karakter.");

    var entry = {
      id: Utils.generateId("FIN"),
      txCode: generateUniqueCode("FIN", state.financialTransactions, "txCode"),
      txType: "expense",
      category: category,
      referenceType: "manual",
      referenceId: "",
      paymentMethod: paymentMethod,
      grossAmount: amount,
      feeAmount: 0,
      netAmount: amount,
      description: description,
      recordedAt: new Date().toISOString()
    };

    state.financialTransactions.unshift(entry);
    saveState(state, true);
    return clone(entry);
  }

  function submitContactMessage(payload) {
    var state = loadState();
    var senderName = Utils.sanitizeText(payload.senderName, 100);
    var rawPhone = String(payload.phone || "").trim();
    var phone = Utils.normalizePhone(rawPhone);
    var message = Utils.sanitizeText(payload.message, 600);

    if (senderName.length < 2) throw new Error("Masukkan nama Anda (minimal 2 karakter).");
    if (!Utils.isValidIndonesianPhone(rawPhone)) throw new Error("Masukkan nomor WhatsApp yang valid.");
    if (message.length < 5) throw new Error("Pesan terlalu singkat (minimal 5 karakter).");

    var entry = {
      id: Utils.generateId("MSG"),
      senderName: senderName,
      phone: phone,
      message: message,
      status: "unread",
      createdAt: new Date().toISOString()
    };

    state.contactMessages.unshift(entry);
    saveState(state, true);
    return clone(entry);
  }

  function getDashboardSummary() {
    var state = loadState();
    var grossIncome = 0;
    var gatewayFees = 0;
    var netCashIn = 0;
    var totalExpense = 0;
    var refundTotal = 0;

    state.financialTransactions.forEach(function (tx) {
      if (tx.txType === "income") {
        grossIncome += tx.grossAmount;
        gatewayFees += tx.feeAmount || 0;
        netCashIn += tx.netAmount;
      } else {
        totalExpense += tx.netAmount;
        if (tx.category === "refund") {
          refundTotal += tx.netAmount;
        }
      }
    });

    var estimatedSoldHpp = 0;
    var totalOmzet = 0;
    var completedPaidOrdersCount = 0;
    state.orders.forEach(function (o) {
      if (o.orderStatus !== "cancelled" && (o.paymentStatus === "paid" || o.orderStatus === "delivered")) {
        totalOmzet += Number(o.totalAmount != null ? o.totalAmount : o.subtotal) || 0;
        completedPaidOrdersCount += 1;
      }
      if (o.orderStatus !== "cancelled" && o.paymentStatus === "paid") {
        estimatedSoldHpp += o.estimatedHpp || 0;
      }
    });

    var scmRestockCost = 0;
    var scmRestockCount = 0;
    (state.purchaseOrders || []).forEach(function (po) {
      if (po.status !== "cancelled") {
        scmRestockCost += Number(po.totalCost) || 0;
        scmRestockCount += 1;
      }
    });

    var lowStockMaterials = state.rawMaterials.filter(function (m) {
      return m.currentStock <= m.minStock;
    });
    var lowStockProducts = state.products.filter(function (p) {
      return p.stockQty <= p.minStock;
    });

    return {
      totalOrders: state.orders.length,
      paidOrders: state.orders.filter(function (o) {
        return o.paymentStatus === "paid" && o.orderStatus !== "cancelled";
      }).length,
      shopeeOrders: state.orders.filter(function (o) {
        return o.channel === "shopee" && o.orderStatus !== "cancelled";
      }).length,
      activeDeliveries: state.deliveries.filter(function (d) {
        return d.status === "waiting_pickup" || d.status === "in_transit";
      }).length,
      totalCustomers: state.customers.length,
      grossIncome: grossIncome,
      gatewayFees: gatewayFees,
      netCashIn: netCashIn,
      totalExpense: totalExpense,
      refundTotal: refundTotal,
      netCashBalance: netCashIn - totalExpense,
      estimatedSoldHpp: estimatedSoldHpp,
      grossProfitFromSales: netCashIn - refundTotal - estimatedSoldHpp,
      totalOmzet: totalOmzet,
      completedPaidOrdersCount: completedPaidOrdersCount,
      scmRestockCost: scmRestockCost,
      scmRestockCount: scmRestockCount,
      lowStockMaterialsCount: lowStockMaterials.length,
      lowStockProductsCount: lowStockProducts.length
    };
  }

  global.R3TStore = {
    getState: getState,
    subscribe: subscribe,
    resetToSeed: resetToSeed,
    exportStateJson: exportStateJson,
    importStateJson: importStateJson,
    createOrder: createOrder,
    confirmPaymentGateway: confirmPaymentGateway,
    cancelOrder: cancelOrder,
    recordPurchaseOrder: recordPurchaseOrder,
    completeProductionBatch: completeProductionBatch,
    updateDeliveryStatus: updateDeliveryStatus,
    completeCustomerOrder: completeCustomerOrder,
    recordManualExpense: recordManualExpense,
    submitContactMessage: submitContactMessage,
    getDashboardSummary: getDashboardSummary
  };
})(window);
