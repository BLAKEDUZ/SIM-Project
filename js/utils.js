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
    showToast: showToast
  };
})(window);
