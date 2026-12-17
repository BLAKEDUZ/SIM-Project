/* ============================================================================
   Rendang Daging 3 Tungku — Controller Panel ERP (Kas, HPP, Gateway, Laba Rugi) & CRM
   ============================================================================ */
(function () {
  "use strict";

  var Config = window.R3TConfig;
  var Utils = window.R3TUtils;
  var Store = window.R3TStore;
  var I18n = window.R3Ti18n;

  var OPS_COST_STORAGE_KEY = "r3t_erp_ops_cost";
  var ledgerFilter = "all";
  var crmChannelFilter = "all";
  var crmSearchQuery = "";

  function getSavedOperationalCost() {
    try {
      var raw = window.localStorage.getItem(OPS_COST_STORAGE_KEY);
      var parsed = Number(raw);
      return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : 0;
    } catch (e) {
      return 0;
    }
  }

  function saveOperationalCost(val) {
    try {
      window.localStorage.setItem(OPS_COST_STORAGE_KEY, String(Math.max(0, Math.round(Number(val) || 0))));
    } catch (e) {
      // Abaikan jika storage tidak tersedia
    }
  }

  function formatMarginPercent(pct) {
    var num = Number(pct);
    if (!Number.isFinite(num)) return "0%";
    var rounded = Number(num.toFixed(2));
    if (Object.is(rounded, -0) || rounded === 0) return "0%";
    return rounded.toFixed(2).replace(/\.?0+$/, "") + "%";
  }

  function getProfitStatusColor(val) {
    if (val > 0) return "var(--ok-text)";
    if (val < 0) return "var(--err-text)";
    return "var(--maroon-700)";
  }

  function renderNetProfitSummary() {
    var section = document.getElementById("erpNetProfitSection");
    if (!section) return;

    var isEn = I18n && I18n.getLang() === "en";
    var summary = Store.getDashboardSummary();
    var opsInput = document.getElementById("erpOperationalCostInput");
    var opsCost = opsInput ? Math.max(0, Math.round(Number(opsInput.value) || 0)) : getSavedOperationalCost();

    var totalOmzet = Number(summary.totalOmzet) || 0;
    var restockCost = Number(summary.scmRestockCost) || 0;
    var totalHppAndCost = restockCost + opsCost;
    var estimatedNetProfit = totalOmzet - totalHppAndCost;

    // Pengaman agar tidak muncul NaN% atau Infinity% jika omzet masih 0
    var marginPct = totalOmzet > 0 ? (estimatedNetProfit / totalOmzet) * 100 : 0;
    var safeMargin = Number.isFinite(marginPct) ? marginPct : 0;
    var marginText = formatMarginPercent(safeMargin);

    var omzetEl = document.getElementById("erpSummaryOmzet");
    var omzetSubEl = document.getElementById("erpSummaryOmzetSub");
    var hppEl = document.getElementById("erpSummaryHppCost");
    var hppSubEl = document.getElementById("erpSummaryHppCostSub");
    var profitEl = document.getElementById("erpSummaryNetProfit");
    var profitSubEl = document.getElementById("erpSummaryNetProfitSub");
    var marginEl = document.getElementById("erpSummaryMarginPct");
    var marginSubEl = document.getElementById("erpSummaryMarginSub");

    if (omzetEl) omzetEl.textContent = Utils.formatRupiah(totalOmzet);
    if (omzetSubEl) {
      omzetSubEl.textContent = isEn
        ? summary.completedPaidOrdersCount + " completed/paid orders"
        : summary.completedPaidOrdersCount + " transaksi selesai/lunas";
    }

    if (hppEl) hppEl.textContent = Utils.formatRupiah(totalHppAndCost);
    if (hppSubEl) {
      hppSubEl.textContent = isEn
        ? "SCM Restock: " + Utils.formatRupiah(restockCost) + " + Ops: " + Utils.formatRupiah(opsCost)
        : "Restock SCM: " + Utils.formatRupiah(restockCost) + " + Ops: " + Utils.formatRupiah(opsCost);
    }

    if (profitEl) {
      profitEl.textContent = Utils.formatRupiah(estimatedNetProfit);
      profitEl.style.color = getProfitStatusColor(estimatedNetProfit);
    }
    if (profitSubEl) {
      profitSubEl.textContent = estimatedNetProfit < 0
        ? (isEn ? "Deficit (costs exceed revenue)" : "Defisit (biaya melebihi omzet)")
        : (isEn ? "Revenue minus total costs" : "Omzet dikurangi total biaya");
    }

    if (marginEl) {
      marginEl.textContent = marginText;
      marginEl.style.color = getProfitStatusColor(safeMargin);
    }
    if (marginSubEl) {
      marginSubEl.textContent = totalOmzet > 0
        ? (isEn ? "Net profit ratio to revenue" : "Rasio laba bersih terhadap omzet")
        : (isEn ? "No revenue recorded yet" : "Belum ada omzet tercatat");
    }
  }

  function renderErpPanel(state) {
    renderNetProfitSummary();
    var root = document.getElementById("erpPanelRoot");
    if (!root) return;

    var summary = Store.getDashboardSummary();
    var marginPctText = formatMarginPercent(
      summary.netCashIn > 0
        ? (summary.grossProfitFromSales / summary.netCashIn) * 100
        : 0
    );

    var filteredLedger = state.financialTransactions.filter(function (tx) {
      if (ledgerFilter === "all") return true;
      return tx.txType === ledgerFilter;
    });

    var pgRows = state.paymentGatewayTransactions
      .map(function (pg) {
        var statusPill =
          pg.status === "paid"
            ? '<span class="pill pill-stock-ok">' + (I18n.getLang() === "en" ? "Paid" : "Lunas") + "</span>"
            : pg.status === "refunded"
            ? '<span class="pill pill-stock-empty">' + (I18n.getLang() === "en" ? "Refunded" : "Refund") + "</span>"
            : '<span class="pill pill-stock-low">Pending</span>';

        var actionBtn =
          pg.status === "pending"
            ? '<button type="button" class="btn btn-gold btn-sm" data-erp-confirm-pg="' + Utils.escapeHtml(pg.orderId) + '">' + (I18n.getLang() === "en" ? "Confirm Paid" : "Konfirmasi Lunas") + "</button>"
            : '<span style="font-size:0.76rem; color:var(--ink-500);">' + (I18n.getLang() === "en" ? "Reconciled" : "Terekonsiliasi") + "</span>";

        return (
          "<tr>" +
            '<td><strong class="tnum">' + Utils.escapeHtml(pg.gatewayRef) + '</strong><div style="font-size:0.75rem; color:var(--ink-500);">Order: ' + Utils.escapeHtml(pg.orderCode) + "</div></td>" +
            "<td>" + Utils.escapeHtml(pg.provider) + "</td>" +
            '<td class="tnum">' + Utils.escapeHtml(Utils.formatRupiah(pg.grossAmount)) + "</td>" +
            '<td class="tnum" style="color:var(--warn-text);">-' + Utils.escapeHtml(Utils.formatRupiah(pg.feeAmount)) + "</td>" +
            '<td class="tnum"><strong>' + Utils.escapeHtml(Utils.formatRupiah(pg.netAmount)) + "</strong></td>" +
            "<td>" + statusPill + "</td>" +
            "<td>" + actionBtn + "</td>" +
          "</tr>"
        );
      })
      .join("");

    var ledgerRows = filteredLedger
      .map(function (tx) {
        var isIncome = tx.txType === "income";
        var pill = isIncome
          ? '<span class="pill pill-stock-ok">Kas Masuk</span>'
          : '<span class="pill pill-stock-empty">Kas Keluar</span>';
        return (
          "<tr>" +
            '<td><strong class="tnum">' + Utils.escapeHtml(tx.txCode) + '</strong><div style="font-size:0.74rem; color:var(--ink-500);">' + Utils.escapeHtml(Utils.formatDateTimeID(tx.recordedAt)) + "</div></td>" +
            "<td>" + pill + "</td>" +
            "<td><div>" + Utils.escapeHtml(tx.description) + '</div><div style="font-size:0.75rem; color:var(--ink-500);">Kategori: ' + Utils.escapeHtml(tx.category) + "</div></td>" +
            '<td class="tnum">' + Utils.escapeHtml(Utils.formatRupiah(tx.grossAmount)) + "</td>" +
            '<td class="tnum">' + (tx.feeAmount ? "-" + Utils.escapeHtml(Utils.formatRupiah(tx.feeAmount)) : "-") + "</td>" +
            '<td class="tnum"><strong style="color:' + (isIncome ? "var(--ok-text)" : "var(--err-text)") + ';">' + (isIncome ? "+" : "-") + Utils.escapeHtml(Utils.formatRupiah(tx.netAmount)) + "</strong></td>" +
          "</tr>"
        );
      })
      .join("");

    var isEn = I18n && I18n.getLang() === "en";
    root.innerHTML =
      '<div class="checkout-grid" style="grid-template-columns: 1.2fr 1fr; margin-bottom:1.6rem;">' +
        '<div class="panel-card">' +
          '<div class="panel-card-header">' +
            '<h2 class="panel-card-title">' + (isEn ? "Automated P&amp;L &amp; COGS Summary (ERP)" : "Ringkasan Laba Rugi &amp; HPP Otomatis (ERP)") + "</h2>" +
            '<span class="pill pill-gold">' + (isEn ? "Real-Time Accounting" : "Real-Time Akuntansi") + "</span>" +
          "</div>" +
          '<div class="summary-line"><span>' + (isEn ? "Gross Sales Revenue" : "Pendapatan Kotor Penjualan (Gross)") + '</span><strong class="tnum">' + Utils.escapeHtml(Utils.formatRupiah(summary.grossIncome)) + "</strong></div>" +
          '<div class="summary-line"><span>' + (isEn ? "Total Payment Gateway Fees" : "Total Potongan Fee Payment Gateway") + '</span><strong class="tnum" style="color:var(--warn-text);">-' + Utils.escapeHtml(Utils.formatRupiah(summary.gatewayFees)) + "</strong></div>" +
          '<div class="summary-line"><span>' + (isEn ? "Net Sales Cash Inflow" : "Kas Masuk Bersih Penjualan (Net)") + '</span><strong class="tnum" style="color:var(--ok-text);">' + Utils.escapeHtml(Utils.formatRupiah(summary.netCashIn)) + "</strong></div>" +
          '<div class="summary-line"><span>' + (isEn ? "Estimated COGS of Goods Sold" : "Estimasi HPP Produk Terjual") + '</span><strong class="tnum">-' + Utils.escapeHtml(Utils.formatRupiah(summary.estimatedSoldHpp)) + "</strong></div>" +
          '<div class="summary-line total"><span>' + (isEn ? "Gross Profit (Margin " : "Laba Kotor Penjualan (Margin ") + marginPctText + ')</span><span class="tnum">' + Utils.escapeHtml(Utils.formatRupiah(summary.grossProfitFromSales)) + "</span></div>" +
          '<div class="summary-line" style="margin-top:0.65rem;"><span>' + (isEn ? "Total Cash Outflow (PO + Overhead + Refunds)" : "Total Arus Kas Keluar (Belanja PO + Overhead + Refund)") + '</span><strong class="tnum" style="color:var(--err-text);">-' + Utils.escapeHtml(Utils.formatRupiah(summary.totalExpense)) + "</strong></div>" +
          '<div class="summary-line"><span><strong>' + (isEn ? "Current Net Cash Balance" : "Posisi Saldo Kas Bersih Saat Ini") + '</strong></span><strong class="tnum" style="font-size:1.08rem; color:var(--maroon-700);">' + Utils.escapeHtml(Utils.formatRupiah(summary.netCashBalance)) + "</strong></div>" +
        "</div>" +

        '<div class="panel-card">' +
          '<div class="panel-card-header">' +
            '<h2 class="panel-card-title">Catat Biaya Operasional Lainnya</h2>' +
            '<span class="pill pill-stock-low">Masuk Kas Keluar</span>' +
          "</div>" +
          '<form id="manualExpenseForm" novalidate>' +
            '<div class="form-field">' +
              '<label for="expCategory">Kategori Biaya</label>' +
              '<select id="expCategory" class="select">' +
                '<option value="operational">Operasional Dapur / Kurir Lokal</option>' +
                '<option value="marketing_shopee">Iklan &amp; Promosi Shopee / Sosmed</option>' +
                '<option value="packaging_misc">Perlengkapan Kebersihan &amp; Lakban</option>' +
              "</select>" +
            "</div>" +
            '<div class="form-field">' +
              '<label for="expAmount">Nominal Pengeluaran (Rp)</label>' +
              '<input type="number" id="expAmount" class="input tnum" min="1" step="1000" placeholder="50000" required>' +
              '<span class="field-error" id="errExpAmount"></span>' +
            "</div>" +
            '<div class="form-field">' +
              '<label for="expDesc">Keterangan Pengeluaran</label>' +
              '<input type="text" id="expDesc" class="input" placeholder="Contoh: Uang bensin kurir &amp; es batu kemasan" minlength="4" maxlength="200" required>' +
              '<span class="field-error" id="errExpDesc"></span>' +
            "</div>" +
            '<button type="submit" class="btn btn-maroon" style="width:100%;">Catat Pengeluaran ke Buku Kas</button>' +
          "</form>" +
        "</div>" +
      "</div>" +

      '<div class="panel-card" style="margin-bottom:1.6rem;">' +
        '<div class="panel-card-header">' +
          '<h2 class="panel-card-title">Rekonsiliasi Payment Gateway (QRIS • VA • ShopeePay)</h2>' +
        "</div>" +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>Ref Gateway</th><th>Provider</th><th>Gross</th><th>Fee Gateway</th><th>Net Kas</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' +
        pgRows +
        "</tbody></table></div>" +
      "</div>" +

      '<div class="panel-card">' +
        '<div class="panel-card-header">' +
          '<h2 class="panel-card-title">' + (isEn ? "Automated Cashbook (Income &amp; Expenses)" : "Buku Kas Otomatis (Pemasukan &amp; Pengeluaran)") + "</h2>" +
          '<div style="display:flex; flex-wrap:wrap; gap:0.4rem;">' +
            '<button type="button" class="btn btn-sm ' + (ledgerFilter === "all" ? "btn-maroon" : "btn-ghost") + '" data-ledger-filter="all">' + (isEn ? "All" : "Semua") + "</button>" +
            '<button type="button" class="btn btn-sm ' + (ledgerFilter === "income" ? "btn-maroon" : "btn-ghost") + '" data-ledger-filter="income">' + (isEn ? "Cash In" : "Kas Masuk") + "</button>" +
            '<button type="button" class="btn btn-sm ' + (ledgerFilter === "expense" ? "btn-maroon" : "btn-ghost") + '" data-ledger-filter="expense">' + (isEn ? "Cash Out" : "Kas Keluar") + "</button>" +
            '<button type="button" class="btn btn-gold btn-sm" data-erp-export-csv="1">' + (isEn ? "Export CSV" : "Export CSV") + "</button>" +
          "</div>" +
        "</div>" +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>' + (isEn ? "Code &amp; Time" : "Kode &amp; Waktu") + "</th><th>" + (isEn ? "Type" : "Jenis") + "</th><th>" + (isEn ? "Description" : "Deskripsi") + "</th><th>Gross</th><th>Fee</th><th>" + (isEn ? "Net Cash" : "Net Kas") + "</th></tr></thead><tbody>" +
        ledgerRows +
        "</tbody></table></div>" +
      "</div>";
  }

  function renderCrmPanel(state) {
    var root = document.getElementById("crmPanelRoot");
    if (!root) return;
    var isEn = I18n && I18n.getLang() === "en";

    var q = crmSearchQuery.trim().toLowerCase();
    var filteredOrders = state.orders.filter(function (o) {
      if (crmChannelFilter !== "all" && o.channel !== crmChannelFilter) return false;
      if (!q) return true;
      return (
        o.orderCode.toLowerCase().indexOf(q) >= 0 ||
        o.customerName.toLowerCase().indexOf(q) >= 0 ||
        o.customerPhone.toLowerCase().indexOf(q) >= 0 ||
        (o.shopeeOrderId && o.shopeeOrderId.toLowerCase().indexOf(q) >= 0)
      );
    });

    var orderRows = filteredOrders
      .map(function (o) {
        var ch = Config.CHANNELS[o.channel] || { label: o.channel, badgeClass: "pill-gold" };
        var chLabel = I18n ? I18n.tChannel(o.channel) : ch.label;
        var stLabel = I18n ? I18n.tStatus(o.orderStatus) : (Config.ORDER_STATUS_LABELS[o.orderStatus] || o.orderStatus);
        var canPay = o.paymentStatus === "pending" && o.orderStatus !== "cancelled";
        var canCancel = o.orderStatus !== "cancelled" && o.orderStatus !== "delivered";
        return (
          "<tr>" +
            '<td><strong class="tnum">' + Utils.escapeHtml(o.orderCode) + '</strong><div style="font-size:0.75rem; color:var(--ink-500);">' + Utils.escapeHtml(Utils.formatDateTimeID(o.createdAt)) + "</div></td>" +
            '<td><span class="pill ' + ch.badgeClass + '">' + Utils.escapeHtml(chLabel) + "</span>" + (o.shopeeOrderId ? '<div style="font-size:0.75rem; color:var(--shopee-orange); font-weight:700;">Shopee #' + Utils.escapeHtml(o.shopeeOrderId) + "</div>" : "") + "</td>" +
            "<td><strong>" + Utils.escapeHtml(o.customerName) + '</strong><div style="font-size:0.76rem; color:var(--ink-500);">' + Utils.escapeHtml(o.customerPhone) + "</div></td>" +
            '<td class="tnum"><strong>' + Utils.escapeHtml(Utils.formatRupiah(o.totalAmount)) + '</strong><div style="font-size:0.75rem;">' + Utils.escapeHtml(o.paymentGatewayProvider) + " (" + Utils.escapeHtml(o.paymentStatus) + ")</div></td>" +
            "<td>" + Utils.escapeHtml(stLabel) + "</td>" +
            '<td><div style="display:flex; flex-wrap:wrap; gap:0.35rem;">' +
              (canPay ? '<button type="button" class="btn btn-gold btn-sm" data-crm-pay="' + Utils.escapeHtml(o.id) + '">' + (isEn ? "Mark Paid" : "Lunaskan") + "</button>" : "") +
              (canCancel ? '<button type="button" class="btn btn-ghost btn-sm" data-crm-cancel="' + Utils.escapeHtml(o.id) + '">' + (isEn ? "Cancel" : "Batalkan") + "</button>" : "") +
              '<a href="tracking.html?code=' + encodeURIComponent(o.orderCode) + '" class="btn btn-maroon btn-sm">' + (isEn ? "Track" : "Lacak") + "</a>" +
            "</div></td>" +
          "</tr>"
        );
      })
      .join("");

    var customerRows = state.customers
      .map(function (c) {
        var lastOrderBadge = c.lastOrderCode
          ? '<div style="font-size:0.74rem; color:var(--ink-500); margin-top:0.15rem;">Terakhir: <span class="tnum">' +
            Utils.escapeHtml(c.lastOrderCode) +
            "</span> (" +
            Utils.escapeHtml(I18n ? I18n.tStatus(c.lastOrderStatus || "new") : (c.lastOrderStatus || "-")) +
            ")</div>"
          : "";
        var completedCount = c.completedOrders || 0;
        return (
          "<tr>" +
            "<td><strong>" + Utils.escapeHtml(c.name) + "</strong>" + (c.shopeeUsername ? '<div style="font-size:0.75rem; color:var(--shopee-orange);">Shopee: @' + Utils.escapeHtml(c.shopeeUsername) + "</div>" : "") + lastOrderBadge + "</td>" +
            '<td class="tnum">' + Utils.escapeHtml(c.phone) + "</td>" +
            '<td><div style="font-size:0.8rem; max-width:250px;">' + Utils.escapeHtml(c.address) + '</div><a href="' + Utils.escapeHtml(Utils.formatMapsHref(c.mapsUrl, c.address)) + '" target="_blank" rel="noopener noreferrer" style="color:var(--maps-blue); font-size:0.76rem; font-weight:700;">' + (isEn ? "Saved Pin &rarr;" : "Shareloc Tersimpan &rarr;") + "</a></td>" +
            '<td class="tnum"><strong>' + c.totalOrders + 'x</strong><div style="font-size:0.73rem; color:var(--ink-500);">' + completedCount + " " + (isEn ? "done" : "selesai") + "</div></td>" +
            '<td class="tnum"><strong>' + Utils.escapeHtml(Utils.formatRupiah(c.totalSpent)) + "</strong></td>" +
          "</tr>"
        );
      })
      .join("");

    var msgRows = (state.contactMessages || [])
      .map(function (m) {
        return (
          "<tr>" +
            "<td><strong>" + Utils.escapeHtml(m.senderName) + '</strong><div style="font-size:0.75rem; color:var(--ink-500);">' + Utils.escapeHtml(m.phone) + "</div></td>" +
            "<td>" + Utils.escapeHtml(m.message) + "</td>" +
            '<td style="font-size:0.76rem; color:var(--ink-500);">' + Utils.escapeHtml(Utils.formatDateTimeID(m.createdAt)) + "</td>" +
            '<td><a href="https://wa.me/' + encodeURIComponent(m.phone) + '" target="_blank" rel="noopener noreferrer" class="btn btn-maps btn-sm">' + (isEn ? "Reply WA" : "Balas WA") + "</a></td>" +
          "</tr>"
        );
      })
      .join("");

    root.innerHTML =
      '<div class="panel-card" style="margin-bottom:1.6rem;">' +
        '<div class="panel-card-header">' +
          '<h2 class="panel-card-title">' + (isEn ? "Unified Orders (WA • Shopee • Web)" : "Semua Pesanan Terpusat (WA • Shopee • Web)") + "</h2>" +
          '<div style="display:flex; flex-wrap:wrap; gap:0.5rem;">' +
            '<input type="search" id="crmSearchInput" class="input" style="width:220px; padding:0.42rem 0.7rem;" placeholder="' + (isEn ? "Search code / Shopee ID / name" : "Cari kode / Shopee ID / nama") + '" value="' + Utils.escapeHtml(crmSearchQuery) + '">' +
            '<select id="crmChannelSelect" class="select" style="width:160px; padding:0.42rem 0.7rem;">' +
              '<option value="all"' + (crmChannelFilter === "all" ? " selected" : "") + ">" + (isEn ? "All Channels" : "Semua Kanal") + "</option>" +
              '<option value="shopee"' + (crmChannelFilter === "shopee" ? " selected" : "") + ">Shopee</option>" +
              '<option value="whatsapp"' + (crmChannelFilter === "whatsapp" ? " selected" : "") + ">WhatsApp</option>" +
              '<option value="web"' + (crmChannelFilter === "web" ? " selected" : "") + ">Web</option>" +
              '<option value="direct"' + (crmChannelFilter === "direct" ? " selected" : "") + ">" + (isEn ? "Walk-In / POS" : "Kasir Langsung") + "</option>" +
            "</select>" +
          "</div>" +
        "</div>" +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>' + (isEn ? "Order Code" : "Kode Order") + "</th><th>" + (isEn ? "Channel / Shopee ID" : "Kanal / Shopee ID") + "</th><th>" + (isEn ? "Customer" : "Pelanggan") + "</th><th>" + (isEn ? "Total &amp; Payment" : "Total &amp; Bayar") + "</th><th>Status</th><th>" + (isEn ? "Action" : "Aksi") + "</th></tr></thead><tbody>" +
        (orderRows || '<tr><td colspan="6" style="color:var(--ink-500);">' + (isEn ? "No matching orders." : "Tidak ada pesanan cocok.") + "</td></tr>") +
        "</tbody></table></div>" +
      "</div>" +

      '<div class="checkout-grid" style="grid-template-columns: 1.15fr 0.85fr;">' +
        '<div class="panel-card">' +
          '<div class="panel-card-header"><h2 class="panel-card-title">' + (isEn ? "Customer Database &amp; 1-Click Saved Pin" : "Database Pelanggan &amp; Shareloc 1x Simpan") + "</h2></div>" +
          '<div class="table-wrap"><table class="data-table"><thead><tr><th>' + (isEn ? "Customer" : "Pelanggan") + "</th><th>WhatsApp</th><th>" + (isEn ? "Address &amp; Maps" : "Alamat &amp; Maps") + "</th><th>Orders</th><th>" + (isEn ? "Total Spent" : "Total Belanja") + "</th></tr></thead><tbody>" +
          customerRows +
          "</tbody></table></div>" +
        "</div>" +

        '<div class="panel-card">' +
          '<div class="panel-card-header"><h2 class="panel-card-title">' + (isEn ? "Incoming Messages (Contact Us)" : "Pesan Masuk (Hubungi Kami)") + "</h2></div>" +
          '<div class="table-wrap"><table class="data-table"><thead><tr><th>' + (isEn ? "Sender" : "Pengirim") + "</th><th>" + (isEn ? "Message" : "Pesan") + "</th><th>" + (isEn ? "Time" : "Waktu") + "</th><th>" + (isEn ? "Action" : "Aksi") + "</th></tr></thead><tbody>" +
          (msgRows || '<tr><td colspan="4" style="color:var(--ink-500);">' + (isEn ? "No new messages." : "Belum ada pesan baru.") + "</td></tr>") +
          "</tbody></table></div>" +
        "</div>" +
      "</div>";
  }

  function setupDelegatedEvents() {
    var opsCostInput = document.getElementById("erpOperationalCostInput");
    if (opsCostInput) {
      var savedOps = getSavedOperationalCost();
      if (savedOps > 0) {
        opsCostInput.value = String(savedOps);
      }
      opsCostInput.addEventListener("keydown", function (ev) {
        if (["-", "+", "e", "E", ".", ","].indexOf(ev.key) >= 0) {
          ev.preventDefault();
        }
      });
      opsCostInput.addEventListener("input", function () {
        var val = Math.max(0, Math.round(Number(opsCostInput.value) || 0));
        if (opsCostInput.value !== "" && Number(opsCostInput.value) < 0) {
          opsCostInput.value = "0";
        }
        saveOperationalCost(val);
        renderNetProfitSummary();
      });
    }

    var erpRoot = document.getElementById("erpPanelRoot");
    if (erpRoot) {
      erpRoot.addEventListener("click", function (ev) {
        var filterBtn = ev.target.closest("button[data-ledger-filter]");
        if (filterBtn) {
          ledgerFilter = filterBtn.getAttribute("data-ledger-filter");
          renderErpPanel(Store.getState());
          return;
        }

        var csvBtn = ev.target.closest("button[data-erp-export-csv]");
        if (csvBtn) {
          var txs = Store.getState().financialTransactions || [];
          var header = ["TxCode", "Date", "Type", "Category", "Description", "GrossAmount", "FeeAmount", "NetAmount"];
          var lines = [header.join(",")];
          txs.forEach(function (tx) {
            var row = [
              tx.txCode,
              tx.recordedAt,
              tx.txType,
              tx.category,
              '"' + String(tx.description || "").replace(/"/g, '""') + '"',
              tx.grossAmount,
              tx.feeAmount || 0,
              tx.netAmount
            ];
            lines.push(row.join(","));
          });
          var blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
          var url = URL.createObjectURL(blob);
          var a = document.createElement("a");
          a.href = url;
          a.download = "rendang-3-tungku-erp-ledger-" + new Date().toISOString().slice(0, 10) + ".csv";
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          Utils.showToast(I18n && I18n.getLang() === "en" ? "ERP ledger CSV exported." : "Buku kas ERP berhasil diexport ke CSV.", "ok");
          return;
        }

        var pgBtn = ev.target.closest("button[data-erp-confirm-pg]");
        if (pgBtn) {
          try {
            var ord = Store.confirmPaymentGateway(pgBtn.getAttribute("data-erp-confirm-pg"), "Admin ERP Settlement");
            Utils.showToast("Invoice " + ord.orderCode + " dilunaskan & masuk Buku Kas ERP!", "ok");
          } catch (err) {
            Utils.showToast(err.message || "Gagal konfirmasi gateway.", "err");
          }
        }
      });

      erpRoot.addEventListener("keydown", function (ev) {
        if (ev.target && ev.target.id === "expAmount") {
          if (["-", "+", "e", "E", ".", ","].indexOf(ev.key) >= 0) {
            ev.preventDefault();
          }
        }
      });

      erpRoot.addEventListener("input", function (ev) {
        if (ev.target && ev.target.id === "expAmount") {
          var errAmount = document.getElementById("errExpAmount");
          var check = Utils.validateNumericInput(ev.target.value, { allowZero: false, integerOnly: true, min: 1 });
          if (errAmount) {
            errAmount.textContent = check.valid ? "" : "Nominal pengeluaran harus angka bulat lebih dari Rp 0.";
          }
        }
      });

      erpRoot.addEventListener("submit", function (ev) {
        if (ev.target && ev.target.id === "manualExpenseForm") {
          ev.preventDefault();
          var errAmount = document.getElementById("errExpAmount");
          var errDesc = document.getElementById("errExpDesc");
          if (errAmount) errAmount.textContent = "";
          if (errDesc) errDesc.textContent = "";

          var amountEl = document.getElementById("expAmount");
          var descEl = document.getElementById("expDesc");
          var amountCheck = Utils.validateNumericInput(amountEl.value, { allowZero: false, integerOnly: true, min: 1 });
          var descVal = Utils.sanitizeText(descEl.value, 200);
          descEl.value = descVal;

          var hasErr = false;
          if (!amountCheck.valid) {
            if (errAmount) errAmount.textContent = "Nominal pengeluaran (Rp) tidak boleh kosong, negatif, atau 0.";
            hasErr = true;
          }
          if (descVal.length < 4) {
            if (errDesc) errDesc.textContent = "Keterangan pengeluaran minimal 4 karakter.";
            hasErr = true;
          }
          if (hasErr) {
            Utils.showToast("Periksa kembali nominal dan keterangan pengeluaran.", "err");
            return;
          }

          try {
            var fin = Store.recordManualExpense({
              category: document.getElementById("expCategory").value,
              amount: amountCheck.value,
              description: descVal
            });
            Utils.showToast("Pengeluaran " + fin.txCode + " dicatat di Buku Kas ERP.", "ok");
          } catch (err) {
            Utils.showToast(err.message || "Gagal mencatat pengeluaran.", "err");
          }
        }
      });
    }

    var crmRoot = document.getElementById("crmPanelRoot");
    if (crmRoot) {
      crmRoot.addEventListener("input", function (ev) {
        if (ev.target && ev.target.id === "crmSearchInput") {
          var selStart = ev.target.selectionStart;
          var selEnd = ev.target.selectionEnd;
          crmSearchQuery = ev.target.value;
          renderCrmPanel(Store.getState());
          var nextInput = document.getElementById("crmSearchInput");
          if (nextInput) {
            nextInput.focus();
            if (typeof selStart === "number" && typeof selEnd === "number") {
              nextInput.setSelectionRange(selStart, selEnd);
            }
          }
        }
      });

      crmRoot.addEventListener("change", function (ev) {
        if (ev.target && ev.target.id === "crmChannelSelect") {
          crmChannelFilter = ev.target.value;
          renderCrmPanel(Store.getState());
        }
      });

      crmRoot.addEventListener("click", function (ev) {
        var payBtn = ev.target.closest("button[data-crm-pay]");
        if (payBtn) {
          try {
            var paid = Store.confirmPaymentGateway(payBtn.getAttribute("data-crm-pay"), "Admin CRM");
            Utils.showToast("Pembayaran " + paid.orderCode + " dikonfirmasi.", "ok");
          } catch (err) {
            Utils.showToast(err.message || "Gagal melunaskan.", "err");
          }
          return;
        }

        var cancelBtn = ev.target.closest("button[data-crm-cancel]");
        if (cancelBtn) {
          if (!window.confirm("Batalkan pesanan ini? Stok akan dikembalikan ke SCM dan dana direfund di ERP jika sudah lunas.")) {
            return;
          }
          try {
            var cancelled = Store.cancelOrder(cancelBtn.getAttribute("data-crm-cancel"), "Dibatalkan dari Panel CRM");
            Utils.showToast("Order " + cancelled.orderCode + " dibatalkan & stok kembali ke SCM.", "ok");
          } catch (err) {
            Utils.showToast(err.message || "Gagal membatalkan order.", "err");
          }
        }
      });
    }
  }

  function renderAll(state) {
    renderErpPanel(state);
    renderCrmPanel(state);
  }

  document.addEventListener("DOMContentLoaded", function () {
    setupDelegatedEvents();
    renderAll(Store.getState());
    Store.subscribe(renderAll);
    if (I18n) {
      I18n.onChange(function () {
        renderAll(Store.getState());
      });
    }
  });
})();
