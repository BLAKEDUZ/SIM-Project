/* ============================================================================
   Rendang Daging 3 Tungku — Controller Halaman Order, CRM & Payment Gateway
   ============================================================================ */
(function () {
  "use strict";

  var Config = window.R3TConfig;
  var Utils = window.R3TUtils;
  var Store = window.R3TStore;
  var I18n = window.R3Ti18n;

  var selectedChannel = "web";
  var cartQuantities = {};
  var activeInvoiceOrderId = null;
  var activeReorderState = null;

  function setupNavigation() {
    var toggle = document.getElementById("navToggle");
    var nav = document.getElementById("mainNav");
    if (!toggle || !nav) return;
    toggle.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  function populateSelectOptions() {
    var slotSelect = document.getElementById("cookingSlot");
    if (slotSelect) {
      var prevSlot = slotSelect.value;
      slotSelect.innerHTML = Config.COOKING_SLOTS.map(function (slot) {
        return '<option value="' + Utils.escapeHtml(slot) + '">' + Utils.escapeHtml(I18n.tSlot(slot)) + "</option>";
      }).join("");
      if (prevSlot) slotSelect.value = prevSlot;
    }

    var pgSelect = document.getElementById("paymentMethod");
    var cardsList = document.getElementById("paymentCardsList");
    var logoMap = {
      qris:
        '<span class="pg-brand pg-brand-qris">' +
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
            '<path d="M3 3h8v8H3V3zm2 2v4h4V5H5zm8-2h8v8h-8V3zm2 2v4h4V5h-4zM3 13h8v8H3v-8zm2 2v4h4v-4H5zm10-2h2v2h-2v-2zm4 0h2v2h-2v-2zm-4 4h2v2h-2v-2zm2-2h2v2h-2v-2zm2 2h2v4h-4v-2h2v-2zm-4 2h2v2h-2v-2z"/>' +
          "</svg><span>QRIS</span>" +
        "</span>",
      va_bca:
        '<span class="pg-brand pg-brand-bca">' +
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M8 10v11M16 10v11M20 10v11"/></svg>' +
          "<span>BCA</span>" +
        "</span>",
      va_bri:
        '<span class="pg-brand pg-brand-bri">' +
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M8 10v11M16 10v11M20 10v11"/></svg>' +
          "<span>BRI</span>" +
        "</span>",
      va_mandiri:
        '<span class="pg-brand pg-brand-mandiri">' +
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M8 10v11M16 10v11M20 10v11"/></svg>' +
          "<span>mandiri</span>" +
        "</span>",
      ewallet_ovo:
        '<span class="pg-brand pg-brand-ewallet">' +
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="2" y="6" width="20" height="14" rx="2"/><path d="M16 13h4"/></svg>' +
          "<span>OVO • DANA</span>" +
        "</span>",
      shopee_pay:
        '<span class="pg-brand pg-brand-shopee">' +
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2c-2.2 0-4 1.8-4 4H5.5L4 20.2C3.9 21.2 4.7 22 5.7 22h12.6c1 0 1.8-.8 1.7-1.8L18.5 6H16c0-2.2-1.8-4-4-4zm0 1.8c1.2 0 2.2 1 2.2 2.2H9.8c0-1.2 1-2.2 2.2-2.2z"/></svg>' +
          "<span>ShopeePay</span>" +
        "</span>",
      transfer_manual:
        '<span class="pg-brand pg-brand-bank">' +
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>' +
          "<span>BANK</span>" +
        "</span>",
      cod:
        '<span class="pg-brand pg-brand-cod">' +
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/></svg>' +
          "<span>COD</span>" +
        "</span>"
    };

    if (pgSelect) {
      var prevPg = pgSelect.value || "qris";
      var codes = Object.keys(Config.PAYMENT_GATEWAYS);
      pgSelect.innerHTML = codes
        .map(function (code) {
          var gw = Config.PAYMENT_GATEWAYS[code];
          return '<option value="' + Utils.escapeHtml(code) + '">' + Utils.escapeHtml(I18n.tPaymentLabel(code, gw.label)) + "</option>";
        })
        .join("");
      pgSelect.value = prevPg;

      if (cardsList) {
        cardsList.innerHTML = codes
          .map(function (code) {
            var gw = Config.PAYMENT_GATEWAYS[code];
            var isActive = code === pgSelect.value;
            var label = I18n.tPaymentLabel(code, gw.label);
            return (
              '<button type="button" class="payment-card-option' + (isActive ? " active" : "") + '" data-pg-code="' + Utils.escapeHtml(code) + '" role="radio" aria-checked="' + String(isActive) + '">' +
                "<span>" +
                  '<span class="payment-card-title">' + Utils.escapeHtml(label) + "</span>" +
                  '<span class="payment-card-sub">' + Utils.escapeHtml(gw.provider) + "</span>" +
                "</span>" +
                (logoMap[code] || '<span class="pg-brand">PAY</span>') +
              "</button>"
            );
          })
          .join("");
      }
    }
  }

  function syncPaymentCardsActive() {
    var pgSelect = document.getElementById("paymentMethod");
    var cardsList = document.getElementById("paymentCardsList");
    if (!pgSelect || !cardsList) return;
    var activeCode = pgSelect.value;
    cardsList.querySelectorAll(".payment-card-option").forEach(function (card) {
      var match = card.getAttribute("data-pg-code") === activeCode;
      card.classList.toggle("active", match);
      card.setAttribute("aria-checked", String(match));
    });
  }

  function renderReorderNotice() {
    var box = document.getElementById("reorderNoticeBox");
    if (!box) return;
    if (!activeReorderState) {
      box.hidden = true;
      box.textContent = "";
      box.className = "reorder-notice";
      return;
    }

    var text = "";
    var isWarn = false;
    if (activeReorderState.mode === "empty") {
      text = I18n.t("reorder.emptyNotice");
      isWarn = true;
    } else if (activeReorderState.issues.length > 0) {
      var details = activeReorderState.issues
        .map(function (issue) {
          if (issue.kind === "not_matched") {
            return I18n.t("reorder.notMatchedItem", { name: issue.name });
          }
          if (issue.kind === "out_of_stock") {
            return I18n.t("reorder.outOfStockItem", { name: issue.name });
          }
          return I18n.t("reorder.adjustedItem", { name: issue.name, qty: issue.qty });
        })
        .join("; ");
      text = I18n.t("reorder.loadedWarn", {
        code: activeReorderState.orderCode,
        details: details
      });
      isWarn = true;
    } else {
      text = I18n.t("reorder.loadedOk", { code: activeReorderState.orderCode });
    }

    box.className = "reorder-notice " + (isWarn ? "reorder-notice-warn" : "reorder-notice-ok");
    box.textContent = text;
    box.hidden = false;
  }

  function applyInitialQuerySku(state) {
    var params = new URLSearchParams(window.location.search);
    var reorderParam = params.get("reorder");
    if (reorderParam === "1" || reorderParam === "true") {
      var lastOrder = Utils.getLastOrder();
      if (!lastOrder) {
        activeReorderState = { mode: "empty", orderCode: "", issues: [] };
        renderReorderNotice();
        return;
      }

      var issues = [];
      var matchedCount = 0;

      lastOrder.items.forEach(function (savedItem) {
        var prod = state.products.find(function (p) {
          if (p.isActive === false) return false;
          if (savedItem.id && p.id === savedItem.id) return true;
          if (savedItem.sku && p.sku === savedItem.sku) return true;
          if (savedItem.name && p.name === savedItem.name) return true;
          return false;
        });

        var displayName = savedItem.name || savedItem.id || "-";
        if (!prod) {
          issues.push({ kind: "not_matched", name: displayName });
          return;
        }
        if (prod.stockQty <= 0) {
          issues.push({ kind: "out_of_stock", name: prod.name });
          return;
        }

        var desiredQty = Math.max(1, parseInt(savedItem.qty, 10) || 1);
        var prevQty = cartQuantities[prod.id] || 0;
        var nextQty = prevQty + desiredQty;
        if (nextQty > prod.stockQty) {
          nextQty = prod.stockQty;
          issues.push({ kind: "adjusted", name: prod.name, qty: prod.stockQty });
        }
        cartQuantities[prod.id] = nextQty;
        matchedCount += 1;
      });

      var notesEl = document.getElementById("orderNotes");
      if (notesEl && lastOrder.note) {
        notesEl.value = Utils.sanitizeInputText(lastOrder.note, 240);
      }

      activeReorderState = {
        mode: "loaded",
        orderCode: lastOrder.orderCode || "-",
        issues: issues
      };
      renderReorderNotice();

      if (matchedCount > 0) {
        Utils.showToast(I18n.t("reorder.toastLoaded"), "ok");
      }
      return;
    }

    var sku = params.get("sku");
    if (!sku) return;
    var match = state.products.find(function (p) {
      return p.sku === sku && p.stockQty > 0;
    });
    if (match) {
      cartQuantities[match.id] = 1;
    }
  }

  function setChannel(channelName) {
    selectedChannel = channelName;
    document.querySelectorAll("#channelTabs .channel-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-channel") === channelName);
    });

    var shopeeBox = document.getElementById("shopeeFields");
    var fulfillment = document.getElementById("fulfillmentType");
    var payment = document.getElementById("paymentMethod");
    var badge = document.getElementById("summaryChannelBadge");

    if (shopeeBox) shopeeBox.hidden = channelName !== "shopee";

    if (channelName === "shopee") {
      if (fulfillment) fulfillment.value = "shopee_courier";
      if (payment) payment.value = "shopee_pay";
      if (badge) {
        badge.className = "pill pill-shopee";
        badge.textContent = "Shopee Official";
      }
    } else if (channelName === "whatsapp") {
      if (fulfillment && fulfillment.value === "shopee_courier") fulfillment.value = "delivery";
      if (payment && payment.value === "shopee_pay") payment.value = "qris";
      if (badge) {
        badge.className = "pill pill-stock-ok";
        badge.textContent = "WhatsApp";
      }
    } else if (channelName === "direct") {
      if (fulfillment) fulfillment.value = "pickup";
      if (payment && payment.value === "shopee_pay") payment.value = "qris";
      if (badge) {
        badge.className = "pill pill-stock-ok";
        badge.textContent = I18n.t("order.chDirect");
      }
    } else {
      if (fulfillment && fulfillment.value === "shopee_courier") fulfillment.value = "delivery";
      if (payment && payment.value === "shopee_pay") payment.value = "qris";
      if (badge) {
        badge.className = "pill pill-gold";
        badge.textContent = I18n.t("order.chWeb");
      }
    }

    syncPaymentCardsActive();
    var state = Store.getState();
    renderProductSelector(state);
    recalculateSummary(state);
  }

  function renderProductSelector(state) {
    var container = document.getElementById("productSelectorList");
    if (!container) return;

    container.innerHTML = state.products
      .filter(function (p) {
        return p.isActive !== false;
      })
      .map(function (product) {
        var rawQty = cartQuantities[product.id];
        var currentQty = Utils.isValidQuantity(rawQty, 0) ? Number(rawQty) : 0;
        if (currentQty > product.stockQty) {
          currentQty = product.stockQty;
        }
        cartQuantities[product.id] = currentQty;
        var unitPrice = selectedChannel === "shopee" ? product.shopeePrice : product.sellingPrice;
        var outOfStock = product.stockQty <= 0;
        var stockText = outOfStock ? I18n.t("order.stockOut") : I18n.t("order.stockCount", { qty: product.stockQty });
        var localized = I18n.tProduct(product);

        return (
          '<div class="order-product-row">' +
            '<img src="' + Utils.escapeHtml(product.imagePath) + '" alt="' + Utils.escapeHtml(localized.name) + '">' +
            "<div>" +
              '<div style="font-weight:700; color:var(--ink-900); font-size:0.93rem;">' + Utils.escapeHtml(localized.name) + "</div>" +
              '<div style="font-size:0.8rem; color:var(--ink-500);">' +
                '<span class="tnum" style="font-weight:700; color:var(--maroon-700);">' + Utils.escapeHtml(Utils.formatRupiah(unitPrice)) + "</span>" +
                " &bull; SKU: " + Utils.escapeHtml(product.sku) +
                " &bull; <strong>" + Utils.escapeHtml(stockText) + "</strong>" +
              "</div>" +
            "</div>" +
            '<div class="qty-stepper">' +
              '<button type="button" data-action="dec" data-id="' + Utils.escapeHtml(product.id) + '" ' + (currentQty <= 0 ? "disabled" : "") + ">-</button>" +
              '<input type="number" class="qty-input tnum" min="0" max="' + Utils.escapeHtml(String(product.stockQty)) + '" step="1" inputmode="numeric" value="' + currentQty + '" data-qty-id="' + Utils.escapeHtml(product.id) + '" aria-label="Kuantitas ' + Utils.escapeHtml(localized.name) + '"' + (outOfStock ? " disabled" : "") + ">" +
              '<button type="button" data-action="inc" data-id="' + Utils.escapeHtml(product.id) + '" ' + (outOfStock || currentQty >= product.stockQty ? "disabled" : "") + ">+</button>" +
            "</div>" +
          "</div>"
        );
      })
      .join("");
  }

  function getShippingCost() {
    var val = document.getElementById("fulfillmentType").value;
    if (val === "delivery") return 15000;
    return 0;
  }

  function recalculateSummary(state) {
    var itemsBox = document.getElementById("summaryItemsBox");
    var subEl = document.getElementById("summarySubtotal");
    var shipEl = document.getElementById("summaryShipping");
    var totalEl = document.getElementById("summaryTotal");
    var feeHint = document.getElementById("gatewayFeeHint");

    var lines = [];
    var subtotal = 0;

    state.products.forEach(function (p) {
      var qty = cartQuantities[p.id] || 0;
      if (qty > 0) {
        var price = selectedChannel === "shopee" ? p.shopeePrice : p.sellingPrice;
        var lineTotal = price * qty;
        subtotal += lineTotal;
        lines.push(
          '<div class="summary-line"><span>' +
            Utils.escapeHtml(I18n.tProduct(p).name) +
            " x" +
            qty +
            '</span><span class="tnum">' +
            Utils.escapeHtml(Utils.formatRupiah(lineTotal)) +
            "</span></div>"
        );
      }
    });

    itemsBox.innerHTML = lines.length > 0 ? lines.join("") : Utils.escapeHtml(I18n.t("order.noItems"));

    var shipping = lines.length > 0 ? getShippingCost() : 0;
    var total = subtotal + shipping;
    var methodCode = document.getElementById("paymentMethod").value;
    var gw = Config.PAYMENT_GATEWAYS[methodCode];
    var fee = total > 0 ? Utils.calculateGatewayFee(methodCode, total) : 0;

    subEl.textContent = Utils.formatRupiah(subtotal);
    shipEl.textContent = Utils.formatRupiah(shipping);
    totalEl.textContent = Utils.formatRupiah(total);

    if (gw && feeHint) {
      feeHint.textContent = I18n.t("order.gatewayFeeHint", {
        provider: gw.provider,
        fee: Utils.formatRupiah(fee),
        net: Utils.formatRupiah(Math.max(0, total - fee))
      });
    }
  }

  function buildDeterministicQrSvg(seedText) {
    var size = 21;
    var cell = 6;
    var hash = 2166136261;
    for (var i = 0; i < seedText.length; i++) {
      hash ^= seedText.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    var rects = [];
    for (var r = 0; r < size; r++) {
      for (var c = 0; c < size; c++) {
        var inTopLeft = r < 7 && c < 7;
        var inTopRight = r < 7 && c >= size - 7;
        var inBottomLeft = r >= size - 7 && c < 7;
        var filled = false;

        if (inTopLeft || inTopRight || inBottomLeft) {
          var lr = inBottomLeft ? r - (size - 7) : r;
          var lc = inTopRight ? c - (size - 7) : c;
          filled =
            lr === 0 ||
            lr === 6 ||
            lc === 0 ||
            lc === 6 ||
            (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);
        } else {
          hash ^= (r * 31 + c * 17) & 0xff;
          hash = Math.imul(hash, 16777619);
          filled = ((hash >>> 0) % 10) < 5;
        }

        if (filled) {
          rects.push('<rect x="' + c * cell + '" y="' + r * cell + '" width="' + cell + '" height="' + cell + '" fill="#231815"/>');
        }
      }
    }

    var dim = size * cell;
    return (
      '<svg width="144" height="144" viewBox="0 0 ' + dim + " " + dim + '" role="img" aria-label="QRIS Dinamis">' +
      '<rect width="' + dim + '" height="' + dim + '" fill="#FFFFFF"/>' +
      rects.join("") +
      "</svg>"
    );
  }

  function renderInvoiceBox(state, orderId) {
    var box = document.getElementById("gatewayInvoiceBox");
    if (!box || !orderId) return;

    var order = state.orders.find(function (o) {
      return o.id === orderId;
    });
    if (!order) {
      box.hidden = true;
      return;
    }

    var pgTx = state.paymentGatewayTransactions.find(function (t) {
      return t.orderId === order.id;
    });

    box.hidden = false;
    document.getElementById("invOrderCode").textContent = order.orderCode;
    document.getElementById("invGatewayRef").textContent = order.paymentGatewayRef;
    document.getElementById("invProvider").textContent = order.paymentGatewayProvider;
    document.getElementById("invTotalAmount").textContent = Utils.formatRupiah(order.totalAmount);

    var pill = document.getElementById("invStatusPill");
    var btnSim = document.getElementById("btnSimulatePaid");
    if (order.paymentStatus === "paid") {
      pill.className = "pill pill-stock-ok";
      pill.textContent = "Lunas (Tercatat di ERP)";
      btnSim.hidden = true;
    } else if (order.orderStatus === "cancelled") {
      pill.className = "pill pill-stock-empty";
      pill.textContent = "Dibatalkan / Refund";
      btnSim.hidden = true;
    } else {
      pill.className = "pill pill-stock-low";
      pill.textContent = "Menunggu Pembayaran";
      btnSim.hidden = false;
    }

    var visualBox = document.getElementById("invVisualCodeBox");
    var codeStr = (pgTx && pgTx.vaOrQrisCode) || order.paymentGatewayRef;
    if (order.paymentMethod === "qris") {
      visualBox.innerHTML =
        buildDeterministicQrSvg(codeStr) +
        '<div style="font-size:0.75rem; color:var(--ink-500);">Scan QRIS Dinamis • NMID: RENDANG-3-TUNGKU</div>';
    } else {
      visualBox.innerHTML =
        '<div style="font-size:0.78rem; color:var(--ink-500);">Nomor Virtual Account / Kode Pembayaran</div>' +
        '<div class="va-code-box">' + Utils.escapeHtml(codeStr) + "</div>";
    }

    document.getElementById("invTrackingLink").href = "tracking.html?code=" + encodeURIComponent(order.orderCode);

    var waMessage =
      "Halo Rendang Daging 3 Tungku, saya konfirmasi pesanan *" +
      order.orderCode +
      "* a.n. " +
      order.customerName +
      " total " +
      Utils.formatRupiah(order.totalAmount) +
      " (" +
      order.paymentGatewayProvider +
      ").";
    document.getElementById("invWhatsappLink").href =
      "https://wa.me/" + Config.BUSINESS.whatsappNumber + "?text=" + encodeURIComponent(waMessage);
  }

  function renderRecentOrders(state) {
    var tbody = document.getElementById("recentOrdersBody");
    if (!tbody) return;

    var rows = state.orders.slice(0, 6).map(function (order) {
      var ch = Config.CHANNELS[order.channel] || { label: order.channel, badgeClass: "pill-gold" };
      var payPill =
        order.paymentStatus === "paid"
          ? '<span class="pill pill-stock-ok">' + Utils.escapeHtml(I18n.t("order.invPaid")) + "</span>"
          : order.paymentStatus === "refunded"
          ? '<span class="pill pill-stock-empty">' + Utils.escapeHtml(I18n.t("order.invRefunded")) + "</span>"
          : '<span class="pill pill-stock-low">Pending</span>';

      var shopeeTag = order.shopeeOrderId
        ? '<div style="font-size:0.76rem; color:var(--shopee-orange); font-weight:700;">ID: ' + Utils.escapeHtml(order.shopeeOrderId) + "</div>"
        : "";

      var mapsAction = order.mapsUrl
        ? '<a href="' + Utils.escapeHtml(Utils.formatMapsHref(order.mapsUrl, order.deliveryAddress)) + '" target="_blank" rel="noopener noreferrer" style="color:var(--maps-blue); font-size:0.77rem; font-weight:700;">Shareloc Maps</a>'
        : "";

      return (
        "<tr>" +
          '<td><strong class="tnum">' + Utils.escapeHtml(order.orderCode) + '</strong><div style="font-size:0.75rem; color:var(--ink-500);">' + Utils.escapeHtml(Utils.formatDateTimeID(order.createdAt)) + "</div></td>" +
          '<td><span class="pill ' + ch.badgeClass + '">' + Utils.escapeHtml(I18n.tChannel(order.channel)) + "</span>" + shopeeTag + "</td>" +
          "<td><strong>" + Utils.escapeHtml(order.customerName) + '</strong><div style="font-size:0.78rem; color:var(--ink-500);">' + Utils.escapeHtml(order.customerPhone) + "</div>" + mapsAction + "</td>" +
          '<td><strong class="tnum">' + Utils.escapeHtml(Utils.formatRupiah(order.totalAmount)) + '</strong><div style="font-size:0.76rem; color:var(--ink-500);">' + Utils.escapeHtml(order.paymentGatewayProvider) + "</div>" + payPill + "</td>" +
          '<td><span style="font-weight:700; font-size:0.82rem;">' + Utils.escapeHtml(I18n.tStatus(order.orderStatus)) + "</span></td>" +
          '<td><div style="display:flex; flex-wrap:wrap; gap:0.35rem;">' +
            '<button type="button" class="btn btn-ghost btn-sm" data-view-inv="' + Utils.escapeHtml(order.id) + '">Invoice</button>' +
            '<a href="tracking.html?code=' + encodeURIComponent(order.orderCode) + '" class="btn btn-maroon btn-sm">' + Utils.escapeHtml(I18n.t("order.trackLink")) + "</a>" +
          "</div></td>" +
        "</tr>"
      );
    });

    tbody.innerHTML = rows.join("");
  }

  function lookupCustomerByPhone(silent) {
    var phoneInput = document.getElementById("customerPhone");
    var banner = document.getElementById("crmMatchBanner");
    var normalized = Utils.normalizePhone(phoneInput.value);
    if (!normalized) {
      banner.hidden = true;
      return;
    }

    var state = Store.getState();
    var found = state.customers.find(function (c) {
      return c.phone === normalized;
    });

    if (found) {
      document.getElementById("customerName").value = found.name;
      document.getElementById("deliveryAddress").value = found.address;
      document.getElementById("customerDistrict").value = found.district || "";
      document.getElementById("mapsUrl").value = found.mapsUrl || "";
      if (found.shopeeUsername && !document.getElementById("shopeeUsername").value) {
        document.getElementById("shopeeUsername").value = found.shopeeUsername;
      }
      updateMapsPreview();
      banner.hidden = false;
      banner.textContent =
        "Pelanggan Terdaftar (" +
        found.name +
        " • " +
        found.totalOrders +
        "x order • Total: " +
        Utils.formatRupiah(found.totalSpent || 0) +
        "): Alamat & link Shareloc Google Maps terisi otomatis.";
    } else {
      banner.hidden = true;
      if (!silent) {
        Utils.showToast("Pelanggan baru — data & shareloc akan disimpan otomatis setelah order dibuat.", "ok");
      }
    }
  }

  function updateMapsPreview() {
    var mapsInput = document.getElementById("mapsUrl").value;
    var addrInput = document.getElementById("deliveryAddress").value;
    var link = document.getElementById("previewMapsLink");
    if (link) {
      link.href = Utils.formatMapsHref(mapsInput, addrInput);
    }
  }

  function setupEvents() {
    document.querySelectorAll("#channelTabs .channel-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setChannel(btn.getAttribute("data-channel"));
      });
    });

    var productSelector = document.getElementById("productSelectorList");
    productSelector.addEventListener("click", function (ev) {
      var btn = ev.target.closest("button[data-action]");
      if (!btn) return;
      var id = btn.getAttribute("data-id");
      var action = btn.getAttribute("data-action");
      var state = Store.getState();
      var prod = state.products.find(function (p) {
        return p.id === id;
      });
      if (!prod) return;

      var cur = Utils.isValidQuantity(cartQuantities[id], 0) ? Number(cartQuantities[id]) : 0;
      if (action === "inc" && cur < prod.stockQty) {
        cartQuantities[id] = cur + 1;
      } else if (action === "dec" && cur > 0) {
        cartQuantities[id] = cur - 1;
      }
      document.getElementById("errProductSelection").textContent = "";
      renderProductSelector(state);
      recalculateSummary(state);
    });

    productSelector.addEventListener("keydown", function (ev) {
      if (!ev.target.classList || !ev.target.classList.contains("qty-input")) return;
      if (["-", "+", "e", "E", ".", ","].indexOf(ev.key) >= 0) {
        ev.preventDefault();
      }
    });

    productSelector.addEventListener("input", function (ev) {
      var inputEl = ev.target;
      if (!inputEl.classList || !inputEl.classList.contains("qty-input")) return;
      var id = inputEl.getAttribute("data-qty-id");
      var state = Store.getState();
      var prod = state.products.find(function (p) {
        return p.id === id;
      });
      if (!prod) return;

      var raw = String(inputEl.value || "").trim();
      var errEl = document.getElementById("errProductSelection");
      if (raw === "") {
        cartQuantities[id] = 0;
        errEl.textContent = "Kuantitas produk tidak boleh kosong (isi 0 atau minimal 1).";
        recalculateSummary(state);
        return;
      }

      if (!/^\d+$/.test(raw)) {
        cartQuantities[id] = 0;
        inputEl.value = "0";
        errEl.textContent = "Kuantitas produk tidak boleh bernilai negatif atau desimal.";
        recalculateSummary(state);
        return;
      }

      var parsed = Number(raw);
      if (parsed > prod.stockQty) {
        parsed = prod.stockQty;
        inputEl.value = String(parsed);
        errEl.textContent = "Maksimal stok " + prod.name + " tersisa " + prod.stockQty + " pouch.";
      } else {
        errEl.textContent = "";
      }
      cartQuantities[id] = parsed;

      var stepper = inputEl.closest(".qty-stepper");
      if (stepper) {
        var decBtn = stepper.querySelector('button[data-action="dec"]');
        var incBtn = stepper.querySelector('button[data-action="inc"]');
        if (decBtn) decBtn.disabled = parsed <= 0;
        if (incBtn) incBtn.disabled = prod.stockQty <= 0 || parsed >= prod.stockQty;
      }
      recalculateSummary(state);
    });

    productSelector.addEventListener("change", function (ev) {
      var inputEl = ev.target;
      if (!inputEl.classList || !inputEl.classList.contains("qty-input")) return;
      var id = inputEl.getAttribute("data-qty-id");
      var state = Store.getState();
      var prod = state.products.find(function (p) {
        return p.id === id;
      });
      if (!prod) return;

      var raw = String(inputEl.value || "").trim();
      var nextQty = Utils.isValidQuantity(raw, 0) ? Number(raw) : 0;
      if (nextQty > prod.stockQty) nextQty = prod.stockQty;
      cartQuantities[id] = nextQty;
      inputEl.value = String(nextQty);
      renderProductSelector(state);
      recalculateSummary(state);
    });

    document.getElementById("fulfillmentType").addEventListener("change", function () {
      recalculateSummary(Store.getState());
    });
    document.getElementById("paymentMethod").addEventListener("change", function () {
      syncPaymentCardsActive();
      recalculateSummary(Store.getState());
    });

    document.getElementById("btnLookupCustomer").addEventListener("click", function () {
      lookupCustomerByPhone(false);
    });
    document.getElementById("customerPhone").addEventListener("input", function () {
      var errEl = document.getElementById("errCustomerPhone");
      if (errEl.textContent && Utils.isValidIndonesianPhone(this.value)) {
        errEl.textContent = "";
      }
    });
    document.getElementById("customerPhone").addEventListener("blur", function () {
      var raw = String(this.value || "").trim();
      var errEl = document.getElementById("errCustomerPhone");
      if (raw && !Utils.isValidIndonesianPhone(raw)) {
        errEl.textContent = "Format WA tidak valid (08... atau +628..., 10–15 digit angka).";
        document.getElementById("crmMatchBanner").hidden = true;
        return;
      }
      errEl.textContent = "";
      lookupCustomerByPhone(true);
    });

    ["customerName", "customerDistrict", "deliveryAddress", "shopeeUsername", "orderNotes"].forEach(function (fieldId) {
      var el = document.getElementById(fieldId);
      if (!el) return;
      el.addEventListener("blur", function () {
        if (Utils.containsUnsafeHtml(el.value)) {
          el.value = Utils.sanitizeInputText(el.value, el.maxLength > 0 ? el.maxLength : 300);
          Utils.showToast("Karakter HTML/XSS pada input telah dibersihkan.", "err");
        }
      });
    });
    document.getElementById("mapsUrl").addEventListener("input", updateMapsPreview);
    document.getElementById("deliveryAddress").addEventListener("input", updateMapsPreview);

    document.getElementById("btnUseGps").addEventListener("click", function () {
      if (!navigator.geolocation) {
        Utils.showToast("Browser tidak mendukung geolocation.", "err");
        return;
      }
      navigator.geolocation.getCurrentPosition(
        function (pos) {
          var coord = pos.coords.latitude.toFixed(6) + "," + pos.coords.longitude.toFixed(6);
          document.getElementById("mapsUrl").value = "https://maps.google.com/?q=" + coord;
          updateMapsPreview();
          Utils.showToast("Koordinat GPS berhasil diambil.", "ok");
        },
        function () {
          Utils.showToast("Izin lokasi GPS ditolak atau tidak tersedia.", "err");
        }
      );
    });

    document.getElementById("checkoutForm").addEventListener("submit", function (ev) {
      ev.preventDefault();
      ["errShopeeOrderId", "errCustomerPhone", "errCustomerName", "errMapsUrl", "errDeliveryAddress", "errProductSelection"].forEach(function (id) {
        document.getElementById(id).textContent = "";
      });

      var state = Store.getState();
      var items = [];
      var hasInvalidQtyInput = false;

      document.querySelectorAll("#productSelectorList .qty-input").forEach(function (qtyInput) {
        if (qtyInput.disabled) return;
        var rawQty = String(qtyInput.value || "").trim();
        var prodId = qtyInput.getAttribute("data-qty-id");
        var prod = state.products.find(function (p) {
          return p.id === prodId;
        });
        if (!Utils.isValidQuantity(rawQty, 0, prod ? prod.stockQty : undefined)) {
          hasInvalidQtyInput = true;
        }
      });

      state.products.forEach(function (p) {
        var q = cartQuantities[p.id];
        if (Utils.isValidQuantity(q, 1, p.stockQty)) {
          items.push({ productId: p.id, qty: Number(q) });
        }
      });

      var rawPhoneVal = String(document.getElementById("customerPhone").value || "").trim();
      var rawNameVal = document.getElementById("customerName").value;
      var rawDistrictVal = document.getElementById("customerDistrict").value;
      var rawAddrVal = document.getElementById("deliveryAddress").value;
      var rawMapsVal = document.getElementById("mapsUrl").value;
      var rawShopeeIdVal = document.getElementById("shopeeOrderId").value;
      var rawShopeeUserVal = document.getElementById("shopeeUsername").value;
      var rawNotesVal = document.getElementById("orderNotes").value;

      var hadUnsafeHtml = [rawNameVal, rawDistrictVal, rawAddrVal, rawMapsVal, rawShopeeIdVal, rawShopeeUserVal, rawNotesVal].some(function (v) {
        return Utils.containsUnsafeHtml(v);
      });

      var nameVal = Utils.sanitizeInputText(rawNameVal, 100);
      var districtVal = Utils.sanitizeInputText(rawDistrictVal, 80);
      var addrVal = Utils.sanitizeInputText(rawAddrVal, 300);
      var mapsVal = Utils.sanitizeInputText(rawMapsVal, 400);
      var shopeeIdVal = Utils.sanitizeInputText(rawShopeeIdVal, 32).toUpperCase();
      var shopeeUserVal = Utils.sanitizeInputText(rawShopeeUserVal, 60);
      var notesVal = Utils.sanitizeInputText(rawNotesVal, 240);

      document.getElementById("customerName").value = nameVal;
      document.getElementById("customerDistrict").value = districtVal;
      document.getElementById("deliveryAddress").value = addrVal;
      document.getElementById("mapsUrl").value = mapsVal;
      document.getElementById("shopeeOrderId").value = shopeeIdVal;
      document.getElementById("shopeeUsername").value = shopeeUserVal;
      document.getElementById("orderNotes").value = notesVal;

      if (hadUnsafeHtml) {
        Utils.showToast("Karakter HTML/XSS berbahaya terdeteksi dan telah dibersihkan.", "err");
      }

      var hasErr = false;
      if (selectedChannel === "shopee" && !Utils.isValidShopeeOrderId(shopeeIdVal)) {
        document.getElementById("errShopeeOrderId").textContent = "Wajib isi 12–20 karakter huruf/angka Shopee Order ID.";
        hasErr = true;
      }
      if (!Utils.isValidIndonesianPhone(rawPhoneVal)) {
        document.getElementById("errCustomerPhone").textContent = "Format WA tidak valid (08... atau +628..., 10–15 digit angka).";
        hasErr = true;
      }
      if (nameVal.length < 2) {
        document.getElementById("errCustomerName").textContent = "Nama minimal 2 karakter (tanpa karakter HTML).";
        hasErr = true;
      }
      if (mapsVal && !Utils.isValidMapsUrl(mapsVal)) {
        document.getElementById("errMapsUrl").textContent = "Gunakan link Google Maps atau koordinat lat,lng.";
        hasErr = true;
      }
      if (addrVal.length < 8) {
        document.getElementById("errDeliveryAddress").textContent = "Alamat minimal 8 karakter (tanpa karakter HTML).";
        hasErr = true;
      }
      if (hasInvalidQtyInput) {
        document.getElementById("errProductSelection").textContent = "Kuantitas produk tidak boleh kosong, negatif, desimal, atau melebihi stok.";
        hasErr = true;
      } else if (items.length === 0) {
        document.getElementById("errProductSelection").textContent = "Pilih minimal 1 pouch rendang (kuantitas minimal 1).";
        hasErr = true;
      }

      if (hasErr) return;

      try {
        var created = Store.createOrder({
          channel: selectedChannel,
          shopeeOrderId: shopeeIdVal,
          shopeeUsername: shopeeUserVal,
          customerPhone: rawPhoneVal,
          customerName: nameVal,
          district: districtVal,
          mapsUrl: mapsVal,
          deliveryAddress: addrVal,
          fulfillmentType: document.getElementById("fulfillmentType").value,
          shippingCost: getShippingCost(),
          cookingSlot: document.getElementById("cookingSlot").value,
          notes: notesVal,
          paymentMethod: document.getElementById("paymentMethod").value,
          markPaidImmediately: document.getElementById("markPaidImmediately").checked,
          items: items
        });

        activeInvoiceOrderId = created.id;
        Utils.saveLastOrder(created, state.products);
        activeReorderState = null;
        renderReorderNotice();
        cartQuantities = {};
        document.getElementById("orderNotes").value = "";
        document.getElementById("shopeeOrderId").value = "";
        Utils.showToast("Order " + created.orderCode + " dibuat! Stok SCM & antrean kurir terbarui.", "ok");
        renderAll(Store.getState());
      } catch (err) {
        Utils.showToast(err.message || "Gagal membuat order.", "err");
      }
    });

    document.getElementById("btnSimulatePaid").addEventListener("click", function () {
      if (!activeInvoiceOrderId) return;
      try {
        var paid = Store.confirmPaymentGateway(activeInvoiceOrderId, "Webhook Simulasi Gateway");
        Utils.showToast("Pembayaran " + paid.orderCode + " lunas & masuk Buku Kas ERP!", "ok");
        renderAll(Store.getState());
      } catch (err) {
        Utils.showToast(err.message || "Gagal konfirmasi pembayaran.", "err");
      }
    });

    document.getElementById("recentOrdersBody").addEventListener("click", function (ev) {
      var btn = ev.target.closest("button[data-view-inv]");
      if (!btn) return;
      activeInvoiceOrderId = btn.getAttribute("data-view-inv");
      renderInvoiceBox(Store.getState(), activeInvoiceOrderId);
      document.getElementById("gatewayInvoiceBox").scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    var cardsList = document.getElementById("paymentCardsList");
    if (cardsList) {
      cardsList.addEventListener("click", function (ev) {
        var card = ev.target.closest("button[data-pg-code]");
        if (!card) return;
        var pgSelect = document.getElementById("paymentMethod");
        if (pgSelect) {
          pgSelect.value = card.getAttribute("data-pg-code");
          syncPaymentCardsActive();
          recalculateSummary(Store.getState());
        }
      });
    }

    var copyBtn = document.getElementById("btnCopyOrderCode");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var code = document.getElementById("invOrderCode").textContent.trim();
        if (!code || code === "-") return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).then(function () {
            Utils.showToast(I18n.t("order.copyCodeOk", { code: code }), "ok");
          });
        }
      });
    }
  }

  function renderAll(state) {
    renderProductSelector(state);
    recalculateSummary(state);
    renderRecentOrders(state);
    if (activeInvoiceOrderId) {
      renderInvoiceBox(state, activeInvoiceOrderId);
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    setupNavigation();
    populateSelectOptions();
    var initialState = Store.getState();
    applyInitialQuerySku(initialState);
    setupEvents();
    updateMapsPreview();
    renderAll(initialState);
    Store.subscribe(renderAll);
    I18n.onChange(function () {
      populateSelectOptions();
      renderReorderNotice();
      renderAll(Store.getState());
    });
  });
})();
