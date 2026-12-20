/* ============================================================================
   Rendang Daging 3 Tungku — Utilitas Sanitasi XSS, Validasi & Format
   ============================================================================ */
(function (global) {
  "use strict";

  function escapeHtml(value) {
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function containsUnsafeHtml(value) {
    if (value === null || value === undefined) return false;
    var raw = String(value);
    return (
      /[<>]/.test(raw) ||
      /(?:javascript|vbscript|data)\s*:/i.test(raw) ||
      /\bon[a-z]+\s*=/i.test(raw)
    );
  }

  function sanitizeText(value, maxLen) {
    var limit = typeof maxLen === "number" ? maxLen : 300;
    var cleaned = String(value === null || value === undefined ? "" : value)
      // Hapus blok <script> / <style> beserta isinya
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
      // Hapus tag HTML dan karakter sudut < > untuk mencegah injeksi XSS
      .replace(/<[^>]*>/g, " ")
      .replace(/[<>]/g, "")
      // Netralkan skema berbahaya dan event handler inline
      .replace(/(?:javascript|vbscript|data)\s*:/gi, "")
      .replace(/\bon[a-z]+\s*=/gi, "")
      // Hapus karakter kontrol & rapikan spasi
      .replace(/[\u0000-\u001F\u007F]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return cleaned.slice(0, limit);
  }

  function sanitizeInputText(value, maxLen) {
    return sanitizeText(value, maxLen);
  }

  function normalizePhone(rawPhone) {
    var digits = String(rawPhone || "").replace(/[^0-9]/g, "");
    if (!digits) return "";
    if (digits.indexOf("0") === 0) {
      digits = "62" + digits.slice(1);
    } else if (digits.indexOf("8") === 0) {
      digits = "62" + digits;
    }
    return digits;
  }

  function isValidIndonesianPhone(rawPhone) {
    var trimmed = String(rawPhone === null || rawPhone === undefined ? "" : rawPhone).trim();
    if (!trimmed) return false;
    // Tolak jika mengandung huruf, simbol HTML, atau karakter selain angka dan pemisah telepon standar
    if (!/^[+0-9\s\-().]+$/.test(trimmed)) return false;
    var normalized = normalizePhone(trimmed);
    return /^628[0-9]{7,12}$/.test(normalized);
  }

  function isValidShopeeOrderId(rawId) {
    var cleaned = sanitizeText(rawId, 32).toUpperCase();
    // Format umum Shopee Order ID: 12-20 karakter alfanumerik tanpa spasi
    return /^[A-Z0-9]{12,20}$/.test(cleaned);
  }

  function isValidMapsUrl(rawUrl) {
    if (!rawUrl) return false;
    var trimmed = String(rawUrl).trim();
    // Izinkan koordinat langsung "lat,lng" atau link Google Maps resmi
    if (/^-?\d{1,2}\.\d+,\s*-?\d{1,3}\.\d+$/.test(trimmed)) {
      return true;
    }
    try {
      var parsed = new URL(trimmed);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return false;
      var host = parsed.hostname.toLowerCase();
      return (
        host === "maps.google.com" ||
        host === "www.google.com" ||
        host === "google.com" ||
        host === "maps.app.goo.gl" ||
        host === "goo.gl"
      );
    } catch (e) {
      return false;
    }
  }

  function formatMapsHref(rawUrl, fallbackAddress) {
    var trimmed = sanitizeText(rawUrl, 500);
    if (/^-?\d{1,2}\.\d+,\s*-?\d{1,3}\.\d+$/.test(trimmed)) {
      return "https://maps.google.com/?q=" + encodeURIComponent(trimmed);
    }
    if (isValidMapsUrl(trimmed)) {
      return trimmed;
    }
    if (fallbackAddress) {
      return "https://maps.google.com/?q=" + encodeURIComponent(fallbackAddress);
    }
    return "https://maps.google.com";
  }

  function parseNonNegativeNumber(val, fallback) {
    var num = Number(val);
    if (!Number.isFinite(num) || num < 0) {
      return typeof fallback === "number" ? fallback : 0;
    }
    return num;
  }

  function parsePositiveInt(val, fallback) {
    var fb = typeof fallback === "number" ? fallback : 1;
    if (val === "" || val === null || val === undefined || typeof val === "boolean") {
      return fb;
    }
    var num = Number(val);
    if (!Number.isFinite(num) || !Number.isInteger(num) || num <= 0) {
      return fb;
    }
    return num;
  }

  function isValidQuantity(val, minQty, maxQty) {
    if (val === "" || val === null || val === undefined || typeof val === "boolean") {
      return false;
    }
    var trimmed = String(val).trim();
    if (!/^\d+$/.test(trimmed)) return false;
    var num = Number(trimmed);
    var min = typeof minQty === "number" ? minQty : 1;
    if (!Number.isInteger(num) || num < min) return false;
    if (typeof maxQty === "number" && num > maxQty) return false;
    return true;
  }

  function validateNumericInput(val, opts) {
    var options = opts || {};
    var allowZero = Boolean(options.allowZero);
    var integerOnly = Boolean(options.integerOnly);
    var min = typeof options.min === "number" ? options.min : allowZero ? 0 : 1;
    if (val === "" || val === null || val === undefined || typeof val === "boolean") {
      return { valid: false, value: null, reason: "empty" };
    }
    var trimmed = String(val).trim();
    if (!trimmed) {
      return { valid: false, value: null, reason: "empty" };
    }
    var num = Number(trimmed);
    if (!Number.isFinite(num)) {
      return { valid: false, value: null, reason: "nan" };
    }
    if (num < 0) {
      return { valid: false, value: null, reason: "negative" };
    }
    if (integerOnly && !Number.isInteger(num)) {
      return { valid: false, value: null, reason: "decimal" };
    }
    if (allowZero ? num < min : num <= 0 || num < min) {
      return { valid: false, value: null, reason: "min" };
    }
    return { valid: true, value: num, reason: "" };
  }

  function formatRupiah(amount) {
    var parsed = Number(amount);
    var num = Number.isFinite(parsed) ? Math.round(parsed) : 0;
    if (Object.is(num, -0)) num = 0;
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(num);
  }

  function formatNumber(val) {
    var num = Number(val) || 0;
    return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(num);
  }

  function formatDateTimeID(isoString) {
    if (!isoString) return "-";
    var date = new Date(isoString);
    if (isNaN(date.getTime())) return "-";
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    }).format(date);
  }

  function generateId(prefix) {
    var rand = Math.random().toString(36).slice(2, 7).toUpperCase();
    var ts = Date.now().toString(36).toUpperCase();
    return (prefix || "ID") + "-" + ts + "-" + rand;
  }

  function generateSequenceCode(prefix, count) {
    var now = new Date();
    var y = now.getFullYear();
    var m = String(now.getMonth() + 1).padStart(2, "0");
    var d = String(now.getDate()).padStart(2, "0");
    var seq = String((count || 0) + 1).padStart(3, "0");
    return prefix + "-" + y + m + d + "-" + seq;
  }

  function calculateGatewayFee(methodCode, grossAmount) {
    var gw = (global.R3TConfig && global.R3TConfig.PAYMENT_GATEWAYS[methodCode]) || null;
    if (!gw) return 0;
    if (gw.feeType === "percent") {
      return Math.round(grossAmount * gw.feeValue);
    }
    return Math.round(gw.feeValue || 0);
  }

  function showToast(message, type) {
    var stack = document.getElementById("r3t-toast-stack");
    if (!stack) {
      stack = document.createElement("div");
      stack.id = "r3t-toast-stack";
      stack.className = "toast-stack";
      stack.setAttribute("aria-live", "polite");
      document.body.appendChild(stack);
    }
    var toast = document.createElement("div");
    toast.className = "toast " + (type === "err" ? "toast-err" : "toast-ok");
    toast.textContent = String(message || "");
    stack.appendChild(toast);
    setTimeout(function () {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 3800);
  }

  function getLastOrderKey() {
    return (global.R3TConfig && global.R3TConfig.LAST_ORDER_KEY) || "r3t_last_order";
  }

  function getLastOrderDismissedKey() {
    return getLastOrderKey() + "_dismissed";
  }

  function getStoreKey() {
    return (global.R3TConfig && global.R3TConfig.STORAGE_KEY) || "r3t_erp_scm_crm_v1";
  }

  function buildOrderSummary(order, products) {
    if (!order || !Array.isArray(order.items) || order.items.length === 0) return null;
    var productList = Array.isArray(products) ? products : [];
    return {
      orderCode: sanitizeText(order.orderCode || "", 40),
      createdAt: order.createdAt || new Date().toISOString(),
      items: order.items.map(function (it) {
        var prodId = it.id || it.productId || "";
        var prod = productList.find(function (p) {
          return (prodId && p.id === prodId) || (it.sku && p.sku === it.sku);
        });
        var variant = it.variant || (prod && prod.weightGrams ? prod.weightGrams + " gr" : "");
        return {
          id: sanitizeText(prodId, 40),
          sku: sanitizeText(it.sku || (prod ? prod.sku : ""), 40),
          name: sanitizeText(it.name || it.productName || (prod ? prod.name : ""), 120),
          variant: sanitizeText(variant, 40),
          qty: Math.max(1, parseInt(it.qty, 10) || 1),
          price: Math.max(0, Number(it.price !== undefined ? it.price : it.unitPrice) || 0)
        };
      }),
      note: sanitizeText(order.note !== undefined ? order.note : order.notes || "", 240),
      totalAmount: Math.max(0, Number(order.totalAmount) || 0)
    };
  }

  function getLatestOrderFromStore() {
    try {
      var raw = global.localStorage.getItem(getStoreKey());
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.orders) || parsed.orders.length === 0) {
        return null;
      }

      var validOrders = parsed.orders.filter(function (o) {
        return o && Array.isArray(o.items) && o.items.length > 0 && o.orderStatus !== "cancelled";
      });
      var candidates = validOrders.length > 0 ? validOrders : parsed.orders.filter(function (o) {
        return o && Array.isArray(o.items) && o.items.length > 0;
      });
      if (candidates.length === 0) return null;

      var latest = candidates[0];
      var latestTs = Date.parse(latest.createdAt || "") || 0;
      for (var i = 1; i < candidates.length; i++) {
        var ts = Date.parse(candidates[i].createdAt || "") || 0;
        if (ts > latestTs) {
          latest = candidates[i];
          latestTs = ts;
        }
      }

      return buildOrderSummary(latest, parsed.products);
    } catch (e) {
      return null;
    }
  }

  function saveLastOrder(summary, products) {
    var payload = buildOrderSummary(summary, products);
    if (!payload) return null;
    try {
      global.localStorage.setItem(getLastOrderKey(), JSON.stringify(payload));
      global.localStorage.removeItem(getLastOrderDismissedKey());
    } catch (e) {
      // Ignore storage quota errors
    }
    return payload;
  }

  function getLastOrder() {
    try {
      var raw = global.localStorage.getItem(getLastOrderKey());
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && Array.isArray(parsed.items) && parsed.items.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      // Fall back to orders in main store
    }

    var fallback = getLatestOrderFromStore();
    if (!fallback) return null;

    try {
      var dismissedCode = global.localStorage.getItem(getLastOrderDismissedKey());
      if (dismissedCode && fallback.orderCode && dismissedCode === fallback.orderCode) {
        return null;
      }
    } catch (e) {
      // Ignore storage errors
    }

    return fallback;
  }

  function clearLastOrder() {
    var current = getLastOrder();
    try {
      global.localStorage.removeItem(getLastOrderKey());
      if (current && current.orderCode) {
        global.localStorage.setItem(getLastOrderDismissedKey(), current.orderCode);
      }
    } catch (e) {
      // Ignore storage errors
    }
  }

  function renderQuickReorderBanner(containerId) {
    var container = document.getElementById(containerId);
    if (!container) return;

    var lastOrder = getLastOrder();
    if (!lastOrder) {
      container.hidden = true;
      container.innerHTML = "";
      return;
    }

    var i18n = global.R3Ti18n;
    var t = function (key, vars, fallback) {
      return i18n ? i18n.t(key, vars) : fallback || key;
    };

    var computedTotal = lastOrder.items.reduce(function (sum, item) {
      return sum + (Number(item.qty) || 0) * (Number(item.price) || 0);
    }, 0);
    var estTotal = Number(lastOrder.totalAmount) > 0 ? Number(lastOrder.totalAmount) : computedTotal;

    var itemsHtml = lastOrder.items
      .map(function (item) {
        var label = item.name || item.id || "-";
        if (item.variant && label.toLowerCase().indexOf(item.variant.toLowerCase()) < 0) {
          label += " (" + item.variant + ")";
        }
        return (
          '<span class="quick-reorder-pill">' +
            escapeHtml(label) +
            ' <strong class="tnum">&times; ' +
            escapeHtml(String(item.qty || 1)) +
            "</strong>" +
          "</span>"
        );
      })
      .join("");

    var noteHtml = lastOrder.note
      ? '<div class="quick-reorder-note"><strong>' +
          escapeHtml(t("reorder.noteLabel", null, "Catatan:")) +
          "</strong> " +
          escapeHtml(lastOrder.note) +
        "</div>"
      : "";

    container.innerHTML =
      '<div class="quick-reorder-banner" role="region" aria-label="' +
      escapeHtml(t("reorder.badge", null, "Quick Reorder")) +
      '">' +
        '<div class="quick-reorder-body">' +
          '<div class="quick-reorder-top">' +
            '<span class="quick-reorder-eyebrow">' + escapeHtml(t("reorder.badge", null, "Quick Reorder")) + "</span>" +
            '<span class="quick-reorder-meta tnum">' +
              escapeHtml(lastOrder.orderCode || "-") +
              " &bull; " +
              escapeHtml(formatDateTimeID(lastOrder.createdAt)) +
            "</span>" +
          "</div>" +
          '<h3 class="quick-reorder-title">' +
            escapeHtml(t("reorder.heading", null, "Mau order lagi? Tinggal klik tombol 'Pesan Ulang'")) +
          "</h3>" +
          '<div class="quick-reorder-items">' + itemsHtml + "</div>" +
          noteHtml +
        "</div>" +
        '<div class="quick-reorder-side">' +
          '<div class="quick-reorder-total">' +
            '<span>' + escapeHtml(t("reorder.totalLabel", null, "Estimasi Total")) + "</span>" +
            '<strong class="tnum">' + escapeHtml(formatRupiah(estTotal)) + "</strong>" +
          "</div>" +
          '<div class="quick-reorder-actions">' +
            '<a href="order.html?reorder=1" class="btn btn-gold btn-sm">' +
              escapeHtml(t("reorder.btnReorder", null, "Pesan Ulang")) +
            "</a>" +
            '<button type="button" class="btn-reorder-clear" data-clear-last-order="1">' +
              escapeHtml(t("reorder.btnClear", null, "Hapus")) +
            "</button>" +
          "</div>" +
        "</div>" +
      "</div>";

    container.hidden = false;

    var clearBtn = container.querySelector("[data-clear-last-order]");
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        clearLastOrder();
        container.hidden = true;
        container.innerHTML = "";
        showToast(t("reorder.clearedToast", null, "Riwayat pesanan terakhir dihapus."), "ok");
      });
    }
  }

  global.R3TUtils = {
    escapeHtml: escapeHtml,
    containsUnsafeHtml: containsUnsafeHtml,
    sanitizeText: sanitizeText,
    sanitizeInputText: sanitizeInputText,
    normalizePhone: normalizePhone,
    isValidIndonesianPhone: isValidIndonesianPhone,
    isValidShopeeOrderId: isValidShopeeOrderId,
    isValidMapsUrl: isValidMapsUrl,
    formatMapsHref: formatMapsHref,
    parseNonNegativeNumber: parseNonNegativeNumber,
    parsePositiveInt: parsePositiveInt,
    isValidQuantity: isValidQuantity,
    validateNumericInput: validateNumericInput,
    formatRupiah: formatRupiah,
    formatNumber: formatNumber,
    formatDateTimeID: formatDateTimeID,
    generateId: generateId,
    generateSequenceCode: generateSequenceCode,
    calculateGatewayFee: calculateGatewayFee,
    showToast: showToast,
    saveLastOrder: saveLastOrder,
    getLastOrder: getLastOrder,
    clearLastOrder: clearLastOrder,
    renderQuickReorderBanner: renderQuickReorderBanner
  };
})(window);
