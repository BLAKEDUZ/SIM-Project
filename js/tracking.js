/* ============================================================================
   Rendang Daging 3 Tungku — Controller Halaman Tracking (tracking.html)
   ============================================================================ */
(function () {
  "use strict";

  var Config = window.R3TConfig;
  var Utils = window.R3TUtils;
  var Store = window.R3TStore;
  var I18n = window.R3Ti18n;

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
          I18n.t("track.emptyPrompt") +
        "</div>";
      return;
    }

    var matches = findMatchingOrders(state, currentQuery);
    if (matches.length === 0) {
      root.innerHTML =
        '<div class="panel-card">' +
          '<div class="alert-banner alert-warn" style="margin-bottom:0;">' +
            I18n.t("track.notFound", { query: Utils.escapeHtml(currentQuery) }) +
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
        var chLabel = I18n.tChannel(order.channel);
        var payBadge =
          order.paymentStatus === "paid"
            ? '<span class="pill pill-stock-ok">' + Utils.escapeHtml(I18n.t("track.paid", { provider: order.paymentGatewayProvider })) + "</span>"
            : order.paymentStatus === "refunded"
            ? '<span class="pill pill-stock-empty">' + Utils.escapeHtml(I18n.t("track.refunded")) + "</span>"
            : '<span class="pill pill-stock-low">' + Utils.escapeHtml(I18n.t("track.pendingPay")) + "</span>";

        var itemRows = order.items
          .map(function (it) {
            var matchedProd = state.products.find(function (p) { return p.id === it.productId || p.name === it.productName; });
            var itemName = matchedProd ? I18n.tProduct(matchedProd).name : it.productName;
            return (
              '<div class="summary-line"><span>' +
                Utils.escapeHtml(itemName) +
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
                  Utils.escapeHtml(I18n.tStatus(lg.status)) +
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
        var canCustomerPay =
          order.orderStatus !== "cancelled" &&
          order.paymentStatus === "pending" &&
          order.paymentMethod !== "cod";
        var canCustomerComplete =
          order.orderStatus === "in_transit" ||
          (order.fulfillmentType === "pickup" &&
            (order.orderStatus === "confirmed" || order.orderStatus === "packed"));
        var codNoteHtml =
          order.paymentMethod === "cod" &&
          order.paymentStatus === "pending" &&
          order.orderStatus !== "cancelled"
            ? '<div style="margin-top:0.55rem; font-size:0.78rem; color:var(--ink-500);">' +
              Utils.escapeHtml(I18n.t("track.codNote")) +
              "</div>"
            : "";

        return (
          '<article class="panel-card" style="margin-bottom:1.5rem;">' +
            '<div class="panel-card-header">' +
              "<div>" +
                '<h2 class="panel-card-title tnum" style="margin-bottom:0.25rem;">' + Utils.escapeHtml(order.orderCode) + "</h2>" +
                '<div style="display:flex; flex-wrap:wrap; gap:0.45rem; align-items:center;">' +
                  '<span class="pill ' + ch.badgeClass + '">' + Utils.escapeHtml(chLabel) + "</span>" +
                  (order.shopeeOrderId ? '<span class="pill pill-shopee">Shopee #' + Utils.escapeHtml(order.shopeeOrderId) + "</span>" : "") +
                  payBadge +
                "</div>" +
              "</div>" +
              '<div style="text-align:right;">' +
                '<div style="font-size:0.78rem; color:var(--ink-500);">' + Utils.escapeHtml(I18n.t("track.currentStatus")) + "</div>" +
                '<strong style="color:var(--maroon-700); font-size:1.05rem;">' +
                  Utils.escapeHtml(I18n.tStatus(order.orderStatus)) +
                "</strong>" +
              "</div>" +
            "</div>" +

            '<div class="checkout-grid" style="grid-template-columns: 1fr 1fr; gap:1.4rem;">' +
              "<div>" +
                '<h3 style="margin:0 0 0.65rem; font-size:0.95rem; color:var(--maroon-700);">' + Utils.escapeHtml(I18n.t("track.detailsTitle")) + "</h3>" +
                itemRows +
                '<div class="summary-line"><span>' + Utils.escapeHtml(I18n.t("track.shipping")) + '</span><span class="tnum">' + Utils.escapeHtml(Utils.formatRupiah(order.shippingCost)) + "</span></div>" +
                '<div class="summary-line total" style="font-size:1.02rem; margin-bottom:1rem;"><span>' + Utils.escapeHtml(I18n.t("track.total")) + '</span><span class="tnum">' + Utils.escapeHtml(Utils.formatRupiah(order.totalAmount)) + "</span></div>" +
                '<div style="background:#FDF9F3; border:1px solid var(--border-warm); border-radius:var(--radius-sm); padding:0.9rem; font-size:0.85rem;">' +
                  "<div><strong>" + Utils.escapeHtml(I18n.t("track.recipient")) + "</strong> " + Utils.escapeHtml(order.customerName) + " (" + Utils.escapeHtml(order.customerPhone) + ")</div>" +
                  '<div style="margin-top:0.25rem;"><strong>' + Utils.escapeHtml(I18n.t("track.address")) + "</strong> " + Utils.escapeHtml(order.deliveryAddress) + "</div>" +
                  '<div style="margin-top:0.25rem;"><strong>' + Utils.escapeHtml(I18n.t("track.courier")) + "</strong> " + Utils.escapeHtml((del && del.courierName) || "Dapur 3 Tungku") + "</div>" +
                  '<div style="margin-top:0.65rem; display:flex; flex-wrap:wrap; gap:0.45rem;">' +
                    '<a href="' + Utils.escapeHtml(mapsHref) + '" target="_blank" rel="noopener noreferrer" class="btn btn-maps btn-sm">' + Utils.escapeHtml(I18n.t("track.openMaps")) + "</a>" +
                    (canCustomerPay
                      ? '<button type="button" class="btn btn-gold btn-sm" data-track-pay="' + Utils.escapeHtml(order.id) + '">' + Utils.escapeHtml(I18n.t("track.btnConfirmPay")) + "</button>"
                      : "") +
                    (canCustomerComplete
                      ? '<button type="button" class="btn btn-maroon btn-sm" data-track-complete="' + Utils.escapeHtml(order.id) + '">' + Utils.escapeHtml(I18n.t("track.btnConfirmReceived")) + "</button>"
                      : "") +
                  "</div>" +
                  codNoteHtml +
                "</div>" +
              "</div>" +

              "<div>" +
                '<h3 style="margin:0 0 0.75rem; font-size:0.95rem; color:var(--maroon-700);">' + Utils.escapeHtml(I18n.t("track.timelineTitle")) + "</h3>" +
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

    var root = document.getElementById("trackingResultRoot");
    if (root) {
      root.addEventListener("click", function (ev) {
        var payBtn = ev.target.closest("button[data-track-pay]");
        if (payBtn) {
          try {
            var paid = Store.confirmPaymentGateway(
              payBtn.getAttribute("data-track-pay"),
              "Pelanggan (Tracking Portal)"
            );
            Utils.showToast(I18n.t("track.paySuccessToast", { code: paid.orderCode }), "ok");
          } catch (err) {
            Utils.showToast(err.message || "Gagal konfirmasi pembayaran.", "err");
          }
          return;
        }

        var completeBtn = ev.target.closest("button[data-track-complete]");
        if (completeBtn) {
          try {
            var completed = Store.completeCustomerOrder(completeBtn.getAttribute("data-track-complete"));
            Utils.showToast(I18n.t("track.completeSuccessToast", { code: completed.orderCode }), "ok");
          } catch (err) {
            Utils.showToast(err.message || "Gagal menyelesaikan pesanan.", "err");
          }
        }
      });
    }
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
    Utils.renderQuickReorderBanner("quickReorderBanner");
    Store.subscribe(function (nextState) {
      renderResults(nextState);
      Utils.renderQuickReorderBanner("quickReorderBanner");
    });
    I18n.onChange(function () {
      renderResults(Store.getState());
      Utils.renderQuickReorderBanner("quickReorderBanner");
    });
  });
})();
