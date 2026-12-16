/* ============================================================================
   Rendang Daging 3 Tungku — Controller Panel SCM (Stok, PO, 3 Tungku & Kurir)
   ============================================================================ */
(function () {
  "use strict";

  var Config = window.R3TConfig;
  var Utils = window.R3TUtils;
  var Store = window.R3TStore;
  var I18n = window.R3Ti18n;

  function setupNavigationAndTabs() {
    var toggle = document.getElementById("navToggle");
    var nav = document.getElementById("mainNav");
    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        var isOpen = nav.classList.toggle("open");
        toggle.setAttribute("aria-expanded", String(isOpen));
      });
    }

    var tabBtns = document.querySelectorAll("#adminWorkspaceTabs .tab-btn");
    var panes = document.querySelectorAll(".tab-pane");
    tabBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = btn.getAttribute("data-tab");
        tabBtns.forEach(function (b) {
          b.classList.toggle("active", b === btn);
        });
        panes.forEach(function (p) {
          p.hidden = p.id !== "tab-" + target;
        });
      });
    });
  }

  function renderKpisAndAlerts(state) {
    var summary = Store.getDashboardSummary();
    document.getElementById("kpiTotalOrders").textContent = summary.totalOrders;
    document.getElementById("kpiShopeeSub").textContent = I18n.t("admin.kpiOrdersSub", {
      shopee: summary.shopeeOrders,
      paid: summary.paidOrders
    });
    document.getElementById("kpiActiveDeliveries").textContent = summary.activeDeliveries;

    var totalAlerts = summary.lowStockMaterialsCount + summary.lowStockProductsCount;
    document.getElementById("kpiLowStock").textContent = totalAlerts;
    document.getElementById("kpiLowStockSub").textContent = I18n.t("admin.kpiStockSub", {
      mats: summary.lowStockMaterialsCount,
      prods: summary.lowStockProductsCount
    });

    document.getElementById("kpiNetCash").textContent = Utils.formatRupiah(summary.netCashBalance);
    document.getElementById("kpiGrossProfitSub").textContent = I18n.t("admin.kpiCashSub", {
      profit: Utils.formatRupiah(summary.grossProfitFromSales)
    });

    var banner = document.getElementById("lowStockAlertBanner");
    var lowMats = state.rawMaterials.filter(function (m) {
      return m.currentStock <= m.minStock;
    });
    var lowProds = state.products.filter(function (p) {
      return p.stockQty <= p.minStock;
    });

    if (lowMats.length === 0 && lowProds.length === 0) {
      banner.hidden = true;
    } else {
      banner.hidden = false;
      var isEn = I18n && I18n.getLang() === "en";
      var parts = [];
      if (lowMats.length > 0) {
        parts.push(
          (isEn ? "Raw materials to restock: " : "Bahan baku perlu restok: ") +
            lowMats
              .map(function (m) {
                return m.name + " (" + m.currentStock + " " + m.unit + ")";
              })
              .join(", ")
        );
      }
      if (lowProds.length > 0) {
        parts.push(
          (isEn ? "Low finished goods: " : "Produk jadi menipis: ") +
            lowProds
              .map(function (p) {
                var pName = I18n ? I18n.tProduct(p).name : p.name;
                return pName + " (" + p.stockQty + " pouch)";
              })
              .join(", ")
        );
      }
      banner.textContent = (isEn ? "SCM Stock Alert — " : "Peringatan Stok SCM — ") + parts.join(" | ");
    }
  }

  function populateScmSelects(state) {
    var supSelect = document.getElementById("poSupplier");
    var matSelect = document.getElementById("poMaterial");
    var prodSelect = document.getElementById("batchProduct");
    var slotSelect = document.getElementById("batchSlot");

    if (supSelect && supSelect.options.length === 0) {
      supSelect.innerHTML = state.suppliers
        .map(function (s) {
          return '<option value="' + Utils.escapeHtml(s.id) + '">' + Utils.escapeHtml(s.name) + "</option>";
        })
        .join("");
    }

    if (matSelect && matSelect.options.length === 0) {
      matSelect.innerHTML = state.rawMaterials
        .map(function (m) {
          return '<option value="' + Utils.escapeHtml(m.id) + '">' + Utils.escapeHtml(m.name) + " (" + Utils.escapeHtml(m.unit) + ")</option>";
        })
        .join("");
      syncPoMaterialDefaults(state);
    }

    if (prodSelect && prodSelect.options.length === 0) {
      prodSelect.innerHTML = state.products
        .map(function (p) {
          return '<option value="' + Utils.escapeHtml(p.id) + '">' + Utils.escapeHtml(p.name) + "</option>";
        })
        .join("");
    }

    if (slotSelect && slotSelect.options.length === 0) {
      slotSelect.innerHTML = Config.COOKING_SLOTS.slice(0, 2)
        .map(function (s) {
          return '<option value="' + Utils.escapeHtml(s) + '">' + Utils.escapeHtml(s) + "</option>";
        })
        .join("");
    }
  }

  function syncPoMaterialDefaults(state) {
    var matId = document.getElementById("poMaterial").value;
    var mat = state.rawMaterials.find(function (m) {
      return m.id === matId;
    });
    if (!mat) return;
    document.getElementById("poQty").value = mat.reorderQty || 5;
    document.getElementById("poUnitCost").value = mat.avgUnitCost || 10000;
    if (mat.preferredSupplierId) {
      document.getElementById("poSupplier").value = mat.preferredSupplierId;
    }
    updatePoTotalPreview();
  }

  function bindNonNegativeKeyGuard(inputEl, allowDecimal) {
    if (!inputEl) return;
    inputEl.addEventListener("keydown", function (ev) {
      var blocked = ["-", "+", "e", "E"];
      if (!allowDecimal) {
        blocked.push(".", ",");
      }
      if (blocked.indexOf(ev.key) >= 0) {
        ev.preventDefault();
      }
    });
  }

  function updatePoTotalPreview() {
    var qtyCheck = Utils.validateNumericInput(document.getElementById("poQty").value, { allowZero: false, min: 0.01 });
    var costCheck = Utils.validateNumericInput(document.getElementById("poUnitCost").value, { allowZero: false, integerOnly: true, min: 1 });
    var qty = qtyCheck.valid ? qtyCheck.value : 0;
    var cost = costCheck.valid ? costCheck.value : 0;
    document.getElementById("poTotalPreview").textContent = Utils.formatRupiah(Math.round(qty * cost));
  }

  function renderMaterialsAndProducts(state) {
    var rmBody = document.getElementById("rawMaterialsBody");
    rmBody.innerHTML = state.rawMaterials
      .map(function (mat) {
        var isLow = mat.currentStock <= mat.minStock;
        var pill = isLow
          ? '<span class="pill pill-stock-low">Restok</span>'
          : '<span class="pill pill-stock-ok">Aman</span>';
        return (
          "<tr>" +
            "<td><strong>" + Utils.escapeHtml(mat.name) + '</strong><div style="font-size:0.75rem; color:var(--ink-500);">' + Utils.escapeHtml(mat.code) + "</div></td>" +
            '<td class="tnum"><strong>' + Utils.escapeHtml(Utils.formatNumber(mat.currentStock)) + " " + Utils.escapeHtml(mat.unit) + "</strong> " + pill + "</td>" +
            '<td class="tnum">' + Utils.escapeHtml(Utils.formatNumber(mat.minStock)) + " " + Utils.escapeHtml(mat.unit) + "</td>" +
            '<td class="tnum">' + Utils.escapeHtml(Utils.formatRupiah(mat.avgUnitCost)) + "/" + Utils.escapeHtml(mat.unit) + "</td>" +
            '<td><button type="button" class="btn btn-ghost btn-sm" data-restock-mat="' + Utils.escapeHtml(mat.id) + '">Restok</button></td>' +
          "</tr>"
        );
      })
      .join("");

    var prodBody = document.getElementById("finishedProductsBody");
    prodBody.innerHTML = state.products
      .map(function (p) {
        var pillClass = p.stockQty <= 0 ? "pill-stock-empty" : p.stockQty <= p.minStock ? "pill-stock-low" : "pill-stock-ok";
        return (
          "<tr>" +
            "<td><strong>" + Utils.escapeHtml(p.name) + '</strong><div style="font-size:0.75rem; color:var(--ink-500);">SKU: ' + Utils.escapeHtml(p.sku) + "</div></td>" +
            '<td class="tnum">' + Utils.escapeHtml(Utils.formatRupiah(p.sellingPrice)) + "</td>" +
            '<td class="tnum">' + Utils.escapeHtml(Utils.formatRupiah(p.standardHpp)) + "</td>" +
            '<td><span class="pill ' + pillClass + '">' + p.stockQty + " pouch</span></td>" +
          "</tr>"
        );
      })
      .join("");

    var poBody = document.getElementById("poHistoryBody");
    poBody.innerHTML = state.purchaseOrders
      .slice(0, 8)
      .map(function (po) {
        var itemsText = po.items
          .map(function (it) {
            return it.name + " (" + it.qty + " " + it.unit + ")";
          })
          .join(", ");
        return (
          "<tr>" +
            '<td><strong class="tnum">' + Utils.escapeHtml(po.poCode) + '</strong><div style="font-size:0.75rem; color:var(--ink-500);">' + Utils.escapeHtml(po.receiptNo) + "</div></td>" +
            "<td><strong>" + Utils.escapeHtml(po.supplierName) + '</strong><div style="font-size:0.76rem; color:var(--ink-500);">' + Utils.escapeHtml(itemsText) + "</div></td>" +
            '<td class="tnum"><strong>' + Utils.escapeHtml(Utils.formatRupiah(po.totalCost)) + '</strong><div style="font-size:0.74rem; color:var(--ink-500);">' + Utils.escapeHtml(Utils.formatDateTimeID(po.purchasedAt)) + "</div></td>" +
          "</tr>"
        );
      })
      .join("");
  }

  function renderBatchBomPreview(state) {
    var box = document.getElementById("batchBomPreview");
    var btn = document.getElementById("btnSubmitBatch");
    if (!box) return;

    var productId = document.getElementById("batchProduct").value;
    var qty = Utils.parsePositiveInt(document.getElementById("batchQty").value, 1);
    var overhead = Utils.parseNonNegativeNumber(document.getElementById("batchOverhead").value, 0);

    var recipes = state.productRecipes.filter(function (r) {
      return r.productId === productId;
    });
    if (recipes.length === 0) {
      box.textContent = "Resep BOM belum tersedia.";
      return;
    }

    var totalMatCost = 0;
    var missingAny = false;
    var lines = recipes.map(function (r) {
      var mat = state.rawMaterials.find(function (m) {
        return m.id === r.rawMaterialId;
      });
      if (!mat) return "";
      var needed = Number((r.qtyPerUnit * qty).toFixed(2));
      var ok = mat.currentStock >= needed;
      if (!ok) missingAny = true;
      totalMatCost += needed * mat.avgUnitCost;
      return (
        '<div style="display:flex; justify-content:space-between; gap:0.5rem; color:' + (ok ? "var(--ink-700)" : "var(--err-text)") + ';">' +
          "<span>" + Utils.escapeHtml(mat.name) + "</span>" +
          '<span class="tnum"><strong>' + needed + " " + Utils.escapeHtml(mat.unit) + "</strong> (Stok: " + mat.currentStock + ")</span>" +
        "</div>"
      );
    });

    var estUnitHpp = Math.round((totalMatCost + overhead) / qty);
    box.innerHTML =
      lines.join("") +
      '<div style="margin-top:0.55rem; padding-top:0.45rem; border-top:1px dashed #D6C6B4; display:flex; justify-content:space-between; font-weight:700; color:var(--maroon-700);">' +
        "<span>Estimasi HPP / Pouch</span>" +
        '<span class="tnum">' + Utils.escapeHtml(Utils.formatRupiah(estUnitHpp)) + "</span>" +
      "</div>";

    if (btn) btn.disabled = missingAny;
  }

  function renderDeliveriesAndBatches(state) {
    var delBody = document.getElementById("deliveriesBody");
    delBody.innerHTML = state.deliveries
      .map(function (del) {
        var order = state.orders.find(function (o) {
          return o.id === del.orderId;
        });
        var pillClass =
          del.status === "delivered"
            ? "pill-stock-ok"
            : del.status === "in_transit"
            ? "pill-gold"
            : del.status === "cancelled"
            ? "pill-stock-empty"
            : "pill-stock-low";

        var payTag = "";
        if (order) {
          if (order.paymentStatus === "paid") {
            payTag = '<span class="pill pill-stock-ok" style="margin-top:0.2rem;">Lunas</span>';
          } else if (order.paymentMethod === "cod") {
            payTag = '<span class="pill pill-gold" style="margin-top:0.2rem;">COD</span>';
          } else if (order.paymentStatus !== "refunded" && order.paymentStatus !== "expired") {
            payTag = '<span class="pill pill-stock-low" style="margin-top:0.2rem;">Belum Bayar</span>';
          }
        }

        var shopeeBadge = del.shopeeOrderId
          ? '<span class="pill pill-shopee" style="margin-top:0.2rem;">Shopee #' + Utils.escapeHtml(del.shopeeOrderId) + "</span>"
          : "";

        var mapsHref = Utils.formatMapsHref(del.mapsUrl, del.deliveryAddress);
        var actionsHtml = "";
        if (del.status === "waiting_pickup") {
          var packBtn =
            order && order.orderStatus !== "packed"
              ? '<button type="button" class="btn btn-ghost btn-sm" data-del-action="waiting_pickup" data-del-id="' +
                Utils.escapeHtml(del.id) +
                '">Kemas Vakum</button> '
              : "";
          actionsHtml =
            packBtn +
            '<button type="button" class="btn btn-maroon btn-sm" data-del-action="in_transit" data-del-id="' +
            Utils.escapeHtml(del.id) +
            '">Berangkatkan</button>';
        } else if (del.status === "in_transit") {
          actionsHtml =
            '<button type="button" class="btn btn-gold btn-sm" data-del-action="delivered" data-del-id="' +
            Utils.escapeHtml(del.id) +
            '">Tandai Diterima</button>';
        } else {
          actionsHtml = '<span style="font-size:0.78rem; color:var(--ink-500);">' + (del.status === "cancelled" ? "Dibatalkan" : "Selesai") + "</span>";
        }

        return (
          "<tr>" +
            '<td><strong class="tnum">' + Utils.escapeHtml(del.orderCode) + "</strong><div>" + Utils.escapeHtml(del.recipientName) + "</div>" + shopeeBadge + " " + payTag + "</td>" +
            '<td><div style="font-size:0.8rem; max-width:230px;">' + Utils.escapeHtml(del.deliveryAddress) + '</div><a href="' + Utils.escapeHtml(mapsHref) + '" target="_blank" rel="noopener noreferrer" class="btn btn-maps btn-sm" style="margin-top:0.35rem; padding:0.28rem 0.6rem; font-size:0.75rem;">Rute Google Maps</a></td>' +
            '<td><span class="pill ' + pillClass + '">' + Utils.escapeHtml(Config.DELIVERY_STATUS_LABELS[del.status] || del.status) + '</span><div style="font-size:0.75rem; color:var(--ink-500); margin-top:0.2rem;">' + Utils.escapeHtml(del.courierName || "-") + "</div></td>" +
            "<td>" + actionsHtml + "</td>" +
          "</tr>"
        );
      })
      .join("");

    var batchBody = document.getElementById("batchHistoryBody");
    batchBody.innerHTML = state.productionBatches
      .map(function (b) {
        return (
          "<tr>" +
            '<td><strong class="tnum">' + Utils.escapeHtml(b.batchCode) + '</strong><div style="font-size:0.75rem; color:var(--ink-500);">' + Utils.escapeHtml(b.cookDate) + "</div></td>" +
            "<td><strong>" + Utils.escapeHtml(b.productName) + '</strong><div style="font-size:0.76rem; color:var(--ink-500);">Tungku ' + b.tungkuNumber + " &bull; " + Utils.escapeHtml(b.cookSlot) + "</div></td>" +
            '<td class="tnum"><strong>' + b.producedQty + " pouch</strong></td>" +
            '<td class="tnum">' + Utils.escapeHtml(Utils.formatRupiah(b.materialCost)) + "</td>" +
            '<td class="tnum">' + Utils.escapeHtml(Utils.formatRupiah(b.overheadCost)) + "</td>" +
            '<td class="tnum"><strong style="color:var(--maroon-700);">' + Utils.escapeHtml(Utils.formatRupiah(b.unitHpp)) + "</strong></td>" +
          "</tr>"
        );
      })
      .join("");
  }

  function setupScmEvents() {
    var poQtyEl = document.getElementById("poQty");
    var poUnitCostEl = document.getElementById("poUnitCost");
    var batchQtyEl = document.getElementById("batchQty");
    var batchOverheadEl = document.getElementById("batchOverhead");

    bindNonNegativeKeyGuard(poQtyEl, true);
    bindNonNegativeKeyGuard(poUnitCostEl, false);
    bindNonNegativeKeyGuard(batchQtyEl, false);
    bindNonNegativeKeyGuard(batchOverheadEl, false);

    document.getElementById("poMaterial").addEventListener("change", function () {
      syncPoMaterialDefaults(Store.getState());
    });
    poQtyEl.addEventListener("input", function () {
      var errEl = document.getElementById("errPoQty");
      var check = Utils.validateNumericInput(poQtyEl.value, { allowZero: false, min: 0.01 });
      if (errEl) {
        errEl.textContent = check.valid ? "" : "Jumlah beli harus lebih dari 0 (tidak boleh kosong atau negatif).";
      }
      updatePoTotalPreview();
    });
    poUnitCostEl.addEventListener("input", function () {
      var errEl = document.getElementById("errPoUnitCost");
      var check = Utils.validateNumericInput(poUnitCostEl.value, { allowZero: false, integerOnly: true, min: 1 });
      if (errEl) {
        errEl.textContent = check.valid ? "" : "Harga satuan harus angka bulat lebih dari Rp 0.";
      }
      updatePoTotalPreview();
    });

    document.getElementById("rawMaterialsBody").addEventListener("click", function (ev) {
      var btn = ev.target.closest("button[data-restock-mat]");
      if (!btn) return;
      var matId = btn.getAttribute("data-restock-mat");
      document.getElementById("poMaterial").value = matId;
      syncPoMaterialDefaults(Store.getState());
      document.getElementById("poForm").scrollIntoView({ behavior: "smooth", block: "center" });
    });

    document.getElementById("poForm").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var errQty = document.getElementById("errPoQty");
      var errCost = document.getElementById("errPoUnitCost");
      if (errQty) errQty.textContent = "";
      if (errCost) errCost.textContent = "";

      var qtyCheck = Utils.validateNumericInput(poQtyEl.value, { allowZero: false, min: 0.01 });
      var costCheck = Utils.validateNumericInput(poUnitCostEl.value, { allowZero: false, integerOnly: true, min: 1 });
      var hasErr = false;

      if (!qtyCheck.valid) {
        if (errQty) errQty.textContent = "Jumlah beli tidak boleh kosong, negatif, atau 0.";
        hasErr = true;
      }
      if (!costCheck.valid) {
        if (errCost) errCost.textContent = "Harga satuan (Rp) harus lebih dari 0 dan tidak boleh negatif atau kosong.";
        hasErr = true;
      }
      if (hasErr) {
        Utils.showToast("Periksa kembali jumlah beli dan harga satuan bahan baku.", "err");
        return;
      }

      try {
        var po = Store.recordPurchaseOrder({
          supplierId: document.getElementById("poSupplier").value,
          receiptNo: document.getElementById("poReceiptNo").value,
          notes: document.getElementById("poNotes").value,
          items: [
            {
              rawMaterialId: document.getElementById("poMaterial").value,
              qty: qtyCheck.value,
              unitCost: costCheck.value
            }
          ]
        });
        document.getElementById("poReceiptNo").value = "";
        document.getElementById("poNotes").value = "";
        Utils.showToast("Nota " + po.poCode + " dicatat! Stok SCM bertambah & pengeluaran masuk ERP.", "ok");
      } catch (err) {
        Utils.showToast(err.message || "Gagal mencatat nota belanja.", "err");
      }
    });

    ["batchProduct", "batchQty", "batchOverhead"].forEach(function (id) {
      document.getElementById(id).addEventListener("input", function () {
        var errBatchQty = document.getElementById("errBatchQty");
        var errBatchOver = document.getElementById("errBatchOverhead");
        if (id === "batchQty" && errBatchQty) {
          var qCheck = Utils.validateNumericInput(batchQtyEl.value, { allowZero: false, integerOnly: true, min: 1 });
          errBatchQty.textContent = qCheck.valid ? "" : "Target hasil minimal 1 pouch (tidak boleh kosong atau negatif).";
        }
        if (id === "batchOverhead" && errBatchOver) {
          var oCheck = Utils.validateNumericInput(batchOverheadEl.value, { allowZero: true, integerOnly: true, min: 0 });
          errBatchOver.textContent = oCheck.valid ? "" : "Biaya overhead tidak boleh kosong atau negatif.";
        }
        renderBatchBomPreview(Store.getState());
      });
    });

    document.getElementById("batchForm").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var errBatchQty = document.getElementById("errBatchQty");
      var errBatchOver = document.getElementById("errBatchOverhead");
      if (errBatchQty) errBatchQty.textContent = "";
      if (errBatchOver) errBatchOver.textContent = "";

      var qCheck = Utils.validateNumericInput(batchQtyEl.value, { allowZero: false, integerOnly: true, min: 1 });
      var oCheck = Utils.validateNumericInput(batchOverheadEl.value, { allowZero: true, integerOnly: true, min: 0 });
      var hasErr = false;

      if (!qCheck.valid) {
        if (errBatchQty) errBatchQty.textContent = "Target hasil batch masak minimal 1 pouch (tidak boleh kosong/negatif).";
        hasErr = true;
      }
      if (!oCheck.valid) {
        if (errBatchOver) errBatchOver.textContent = "Biaya overhead tungku tidak boleh kosong atau negatif.";
        hasErr = true;
      }
      if (hasErr) {
        Utils.showToast("Periksa kembali jumlah target masak dan biaya overhead.", "err");
        return;
      }

      try {
        var batch = Store.completeProductionBatch({
          productId: document.getElementById("batchProduct").value,
          qty: qCheck.value,
          tungkuNumber: document.getElementById("batchTungku").value,
          cookSlot: document.getElementById("batchSlot").value,
          overheadCost: oCheck.value,
          notes: document.getElementById("batchNotes").value
        });
        document.getElementById("batchNotes").value = "";
        Utils.showToast(
          "Batch " + batch.batchCode + " selesai! +" + batch.producedQty + " pouch masuk stok (HPP " + Utils.formatRupiah(batch.unitHpp) + ").",
          "ok"
        );
      } catch (err) {
        Utils.showToast(err.message || "Gagal menjalankan batch masak.", "err");
      }
    });

    document.getElementById("deliveriesBody").addEventListener("click", function (ev) {
      var btn = ev.target.closest("button[data-del-action]");
      if (!btn) return;
      var delId = btn.getAttribute("data-del-id");
      var nextStatus = btn.getAttribute("data-del-action");
      var courierName = nextStatus === "in_transit" ? "Ahmad (Kurir 3 Tungku)" : "";
      var note = nextStatus === "waiting_pickup" ? "Dikemas vakum & siap dijemput kurir" : "";
      try {
        Store.updateDeliveryStatus(delId, nextStatus, courierName, note, "Admin SCM");
        Utils.showToast("Status pengiriman diperbarui & tersinkron ke tracking, CRM & ERP.", "ok");
      } catch (err) {
        Utils.showToast(err.message || "Gagal memperbarui kurir.", "err");
      }
    });

    document.getElementById("adminBtnExport").addEventListener("click", function () {
      var blob = new Blob([Store.exportStateJson()], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "rendang-3-tungku-backup-" + new Date().toISOString().slice(0, 10) + ".json";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      Utils.showToast("Backup JSON berhasil diexport.", "ok");
    });

    document.getElementById("adminBtnReset").addEventListener("click", function () {
      if (!window.confirm("Reset seluruh data ke data demo awal Rendang 3 Tungku?")) return;
      Store.resetToSeed();
      Utils.showToast("Data demo berhasil dikembalikan.", "ok");
    });
  }

  function renderAllScm(state) {
    populateScmSelects(state);
    renderKpisAndAlerts(state);
    renderMaterialsAndProducts(state);
    renderBatchBomPreview(state);
    renderDeliveriesAndBatches(state);
  }

  document.addEventListener("DOMContentLoaded", function () {
    setupNavigationAndTabs();
    setupScmEvents();
    renderAllScm(Store.getState());
    Store.subscribe(renderAllScm);
    I18n.onChange(function () {
      renderAllScm(Store.getState());
    });
  });
})();
