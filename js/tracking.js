/* ============================================================================
   Rendang Daging 3 Tungku — Controller Halaman Tracking (tracking.html)
   ============================================================================ */
(function () {
  "use strict";

  var Config = window.R3TConfig;
  var Utils = window.R3TUtils;
  var Store = window.R3TStore;

  var currentQuery = "";

  function setupNavigation() {
    var toggle = document.getElementById("navToggle");
    var nav = document.getElementById("mainNav");
    if (!toggle || !nav) return;
    toggle.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  function findMatchingOrders(state, query) {
    var raw = Utils.sanitizeText(query, 80);
    if (!raw) return [];
    var lower = raw.toLowerCase();
    var normalizedPhone = Utils.normalizePhone(raw);

    return state.orders.filter(function (o) {
      if (o.orderCode.toLowerCase() === lower) return true;
      if (o.shopeeOrderId && o.shopeeOrderId.toLowerCase() === lower) return true;
      if (normalizedPhone && normalizedPhone.length >= 9 && o.customerPhone === normalizedPhone) return true;
      return o.orderCode.toLowerCase().indexOf(lower) >= 0;
    });
  }

  function renderResults(state) {
    var root = document.getElementById("trackingResultRoot");
    if (!root) return;

    if (!currentQuery) {
      root.innerHTML =
        '<div class="panel-card" style="text-align:center; color:var(--ink-500);">' +
          "Masukkan Kode Order, Shopee Order ID, atau Nomor WhatsApp Anda di atas untuk melihat status produksi &amp; pengiriman." +
        "</div>";
      return;
    }

    var matches = findMatchingOrders(state, currentQuery);
    if (matches.length === 0) {
      root.innerHTML =
        '<div class="panel-card">' +
          '<div class="alert-banner alert-warn" style="margin-bottom:0;">Pesanan dengan kata kunci <strong>' +
            Utils.escapeHtml(currentQuery) +
            "</strong> tidak ditemukan. Periksa kembali kode order atau Shopee Order ID Anda." +
          "</div>" +
        "</div>";
      return;
    }

    root.innerHTML = matches
      .map(function (order) {
        var del = state.deliveries.find(function (d) {
          return d.orderId === order.id;
        });
        var ch = Config.CHANNELS[order.channel] || { label: order.channel, badgeClass: "pill-gold" };
        var payBadge =
          order.paymentStatus === "paid"
            ? '<span class="pill pill-stock-ok">Lunas (' + Utils.escapeHtml(order.paymentGatewayProvider) + ")</span>"
            : order.paymentStatus === "refunded"
            ? '<span class="pill pill-stock-empty">Refund</span>'
            : '<span class="pill pill-stock-low">Menunggu Pembayaran</span>';

        var itemRows = order.items
          .map(function (it) {
            return (
              '<div class="summary-line"><span>' +
                Utils.escapeHtml(it.productName) +
                " x" +
                it.qty +
                '</span><strong class="tnum">' +
                Utils.escapeHtml(Utils.formatRupiah(it.lineTotal)) +
                "</strong></div>"
            );
          })
          .join("");

        var logsHtml = (order.logs || [])
          .slice()
          .reverse()
          .map(function (lg) {
            return (
              '<li class="timeline-item">' +
                '<div style="font-weight:700; font-size:0.9rem; color:var(--maroon-700);">' +
                  Utils.escapeHtml(Config.ORDER_STATUS_LABELS[lg.status] || lg.status) +
                "</div>" +
                '<div style="font-size:0.84rem; color:var(--ink-700);">' + Utils.escapeHtml(lg.note) + "</div>" +
                '<div style="font-size:0.75rem; color:var(--ink-500);">' +
                  Utils.escapeHtml(lg.actor) +
                  " &bull; " +
                  Utils.escapeHtml(Utils.formatDateTimeID(lg.createdAt)) +
                "</div>" +
              "</li>"
            );
          })
          .join("");

        var mapsHref = Utils.formatMapsHref(order.mapsUrl, order.deliveryAddress);

        return (
          '<article class="panel-card" style="margin-bottom:1.5rem;">' +
            '<div class="panel-card-header">' +
              "<div>" +
                '<h2 class="panel-card-title tnum" style="margin-bottom:0.25rem;">' + Utils.escapeHtml(order.orderCode) + "</h2>" +
                '<div style="display:flex; flex-wrap:wrap; gap:0.45rem; align-items:center;">' +
                  '<span class="pill ' + ch.badgeClass + '">' + Utils.escapeHtml(ch.label) + "</span>" +
                  (order.shopeeOrderId ? '<span class="pill pill-shopee">Shopee #' + Utils.escapeHtml(order.shopeeOrderId) + "</span>" : "") +
                  payBadge +
                "</div>" +
              "</div>" +
              '<div style="text-align:right;">' +
                '<div style="font-size:0.78rem; color:var(--ink-500);">Status Terkini</div>' +
                '<strong style="color:var(--maroon-700); font-size:1.05rem;">' +
                  Utils.escapeHtml(Config.ORDER_STATUS_LABELS[order.orderStatus] || order.orderStatus) +
                "</strong>" +
              "</div>" +
            "</div>" +

            '<div class="checkout-grid" style="grid-template-columns: 1fr 1fr; gap:1.4rem;">' +
              "<div>" +
                '<h3 style="margin:0 0 0.65rem; font-size:0.95rem; color:var(--maroon-700);">Rincian Pesanan &amp; Pengiriman</h3>' +
                itemRows +
                '<div class="summary-line"><span>Ongkos Kirim</span><span class="tnum">' + Utils.escapeHtml(Utils.formatRupiah(order.shippingCost)) + "</span></div>" +
                '<div class="summary-line total" style="font-size:1.02rem; margin-bottom:1rem;"><span>Total</span><span class="tnum">' + Utils.escapeHtml(Utils.formatRupiah(order.totalAmount)) + "</span></div>" +
                '<div style="background:#FDF9F3; border:1px solid var(--border-warm); border-radius:var(--radius-sm); padding:0.9rem; font-size:0.85rem;">' +
                  '<div><strong>Penerima:</strong> ' + Utils.escapeHtml(order.customerName) + " (" + Utils.escapeHtml(order.customerPhone) + ")</div>" +
                  '<div style="margin-top:0.25rem;"><strong>Alamat:</strong> ' + Utils.escapeHtml(order.deliveryAddress) + "</div>" +
                  '<div style="margin-top:0.25rem;"><strong>Kurir:</strong> ' + Utils.escapeHtml((del && del.courierName) || "Dapur 3 Tungku") + "</div>" +
                  '<div style="margin-top:0.65rem;">' +
                    '<a href="' + Utils.escapeHtml(mapsHref) + '" target="_blank" rel="noopener noreferrer" class="btn btn-maps btn-sm">Buka Titik Shareloc di Maps</a>' +
                  "</div>" +
                "</div>" +
              "</div>" +

              "<div>" +
                '<h3 style="margin:0 0 0.75rem; font-size:0.95rem; color:var(--maroon-700);">Timeline Proses &amp; Pengantaran</h3>' +
                '<ul class="timeline-list">' + logsHtml + "</ul>" +
              "</div>" +
            "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  function setupEvents() {
    var form = document.getElementById("trackingSearchForm");
    var input = document.getElementById("trackingQuery");

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      currentQuery = Utils.sanitizeText(input.value, 80);
      renderResults(Store.getState());
    });

    document.querySelectorAll("[data-quick-track]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        currentQuery = btn.getAttribute("data-quick-track");
        input.value = currentQuery;
        renderResults(Store.getState());
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    setupNavigation();
    setupEvents();

    var params = new URLSearchParams(window.location.search);
    var initialCode = params.get("code");
    if (initialCode) {
      currentQuery = Utils.sanitizeText(initialCode, 80);
      document.getElementById("trackingQuery").value = currentQuery;
    } else {
      currentQuery = "R3T-20261212-002";
      document.getElementById("trackingQuery").value = currentQuery;
    }

    renderResults(Store.getState());
    Store.subscribe(renderResults);
  });
})();
