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

  function sanitizeText(value, maxLen) {
    var limit = typeof maxLen === "number" ? maxLen : 300;
    var cleaned = String(value === null || value === undefined ? "" : value)
      .replace(/[\u0000-\u001F\u007F]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return cleaned.slice(0, limit);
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
    var normalized = normalizePhone(rawPhone);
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
    var num = Math.floor(Number(val));
    if (!Number.isFinite(num) || num <= 0) {
      return typeof fallback === "number" ? fallback : 1;
    }
    return num;
  }

  function formatRupiah(amount) {
    var num = Math.round(Number(amount) || 0);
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

  global.R3TUtils = {
    escapeHtml: escapeHtml,
    sanitizeText: sanitizeText,
    normalizePhone: normalizePhone,
    isValidIndonesianPhone: isValidIndonesianPhone,
    isValidShopeeOrderId: isValidShopeeOrderId,
    isValidMapsUrl: isValidMapsUrl,
    formatMapsHref: formatMapsHref,
    parseNonNegativeNumber: parseNonNegativeNumber,
    parsePositiveInt: parsePositiveInt,
    formatRupiah: formatRupiah,
    formatNumber: formatNumber,
    formatDateTimeID: formatDateTimeID,
    generateId: generateId,
    generateSequenceCode: generateSequenceCode,
    calculateGatewayFee: calculateGatewayFee,
    showToast: showToast
  };
})(window);
