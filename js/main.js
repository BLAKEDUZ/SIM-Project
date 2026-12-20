/* ============================================================================
   Rendang Daging 3 Tungku — Controller Halaman Utama (index.html)
   ============================================================================ */
(function () {
  "use strict";

  var Config = window.R3TConfig;
  var Utils = window.R3TUtils;
  var Store = window.R3TStore;
  var I18n = window.R3Ti18n;

  function setupNavigation() {
    var toggle = document.getElementById("navToggle");
    var nav = document.getElementById("mainNav");
    if (!toggle || !nav) return;

    toggle.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  function populateBusinessInfo() {
    var biz = Config.BUSINESS;
    var elAddr = document.getElementById("bizAddress");
    var elFooterAddr = document.getElementById("footerAddress");
    var elWa = document.getElementById("bizWhatsapp");
    var elFooterPhone = document.getElementById("footerPhone");
    var elMapsBtn = document.getElementById("btnMapsRoute");
    var elShopee = document.getElementById("bizShopeeLink");
    var elIgLink = document.getElementById("bizIgLink");
    var elFooterWa = document.getElementById("footerWaLink");
    var elFooterIgLink = document.getElementById("footerIgLink");
    var elIg = document.getElementById("footerIg");
    var elWaFloat = document.getElementById("waFloatLink");

    if (elAddr) elAddr.textContent = biz.address;
    if (elFooterAddr) elFooterAddr.textContent = biz.address;
    if (elWa) {
      elWa.textContent = biz.whatsappDisplay;
      if (elWa.tagName === "A") {
        elWa.href = "https://wa.me/" + biz.whatsappNumber;
      }
    }
    if (elFooterPhone) elFooterPhone.textContent = biz.whatsappDisplay;
    if (elMapsBtn) elMapsBtn.href = biz.mapsUrl;
    if (elShopee) elShopee.href = biz.shopeeUrl;
    if (elIgLink) {
      elIgLink.href = biz.instagramUrl;
      elIgLink.textContent = biz.instagram;
    }
    if (elFooterWa) elFooterWa.href = "https://wa.me/" + biz.whatsappNumber;
    if (elFooterIgLink) elFooterIgLink.href = biz.instagramUrl;
    if (elIg) elIg.textContent = biz.instagram;
    if (elWaFloat) elWaFloat.href = "https://wa.me/" + biz.whatsappNumber;
  }

  function renderMenuAndMetrics(state) {
    var menuGrid = document.getElementById("menuGrid");
    var metricTotalStock = document.getElementById("metricTotalStock");
    var statusText = document.getElementById("storeStatusText");

    var totalPouch = state.products.reduce(function (sum, item) {
      return sum + (item.stockQty || 0);
    }, 0);

    if (metricTotalStock) {
      metricTotalStock.textContent = totalPouch + " Pouch";
    }

    if (statusText) {
      statusText.textContent = I18n.t("menu.syncStatus", {
        orders: state.orders.length,
        customers: state.customers.length,
        stock: totalPouch
      });
    }

    if (!menuGrid) return;

    var cardsHtml = state.products
      .filter(function (p) {
        return p.isActive !== false;
      })
      .map(function (product) {
        var localized = I18n.tProduct(product);
        var stockPillClass = "pill-stock-ok";
        var stockLabel = I18n.t("menu.available", { qty: product.stockQty });
        if (product.stockQty <= 0) {
          stockPillClass = "pill-stock-empty";
          stockLabel = I18n.t("menu.outOfStock");
        } else if (product.stockQty <= product.minStock) {
          stockPillClass = "pill-stock-low";
          stockLabel = I18n.t("menu.lowStock", { qty: product.stockQty });
        }

        return (
          '<article class="product-card">' +
            '<div class="product-media">' +
              '<img src="' + Utils.escapeHtml(product.imagePath) + '" alt="' + Utils.escapeHtml(localized.name) + '" loading="lazy">' +
              '<div class="product-badge-row">' +
                '<span class="pill ' + stockPillClass + '">' + Utils.escapeHtml(stockLabel) + "</span>" +
                '<span class="pill pill-shopee">★ ' + Utils.escapeHtml(String(product.shopeeRating || "5.0")) + " Shopee</span>" +
              "</div>" +
            "</div>" +
            '<div class="product-body">' +
              '<h3 class="product-title">' + Utils.escapeHtml(localized.name) + "</h3>" +
              '<p class="product-desc">' + Utils.escapeHtml(localized.description) + "</p>" +
              '<div class="product-price-row">' +
                '<span class="product-price tnum">' + Utils.escapeHtml(Utils.formatRupiah(product.sellingPrice)) + "</span>" +
                '<span class="product-weight">/ ' + Utils.escapeHtml(String(product.weightGrams)) + "g</span>" +
              "</div>" +
              '<div class="product-actions">' +
                '<a href="order.html?sku=' + encodeURIComponent(product.sku) + '" class="btn btn-maroon btn-sm">' +
                  (product.stockQty > 0 ? I18n.t("menu.orderBtn") : I18n.t("menu.scheduleBtn")) +
                "</a>" +
              "</div>" +
            "</div>" +
          "</article>"
        );
      })
      .join("");

    menuGrid.innerHTML = cardsHtml;
  }

  function setupContactForm() {
    var form = document.getElementById("contactForm");
    if (!form) return;

    var nameInput = document.getElementById("contactName");
    var phoneInput = document.getElementById("contactPhone");
    var msgInput = document.getElementById("contactMessage");

    var errName = document.getElementById("errContactName");
    var errPhone = document.getElementById("errContactPhone");
    var errMsg = document.getElementById("errContactMessage");

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      errName.textContent = "";
      errPhone.textContent = "";
      errMsg.textContent = "";

      var senderName = Utils.sanitizeText(nameInput.value, 100);
      var phone = phoneInput.value;
      var message = Utils.sanitizeText(msgInput.value, 600);
      var hasError = false;

      if (senderName.length < 2) {
        errName.textContent = "Nama minimal 2 karakter.";
        hasError = true;
      }
      if (!Utils.isValidIndonesianPhone(phone)) {
        errPhone.textContent = "Gunakan nomor WhatsApp valid (08... atau 628...).";
        hasError = true;
      }
      if (message.length < 5) {
        errMsg.textContent = "Tulis pesan minimal 5 karakter.";
        hasError = true;
      }

      if (hasError) return;

      try {
        Store.submitContactMessage({
          senderName: senderName,
          phone: phone,
          message: message
        });
        form.reset();
        Utils.showToast("Pesan Anda tersimpan dan siap ditindaklanjuti tim 3 Tungku.", "ok");
      } catch (err) {
        Utils.showToast(err.message || "Gagal mengirim pesan.", "err");
      }
    });
  }

  function setupDataTools() {
    var btnExport = document.getElementById("btnExportJson");
    var btnImport = document.getElementById("btnImportJson");
    var btnReset = document.getElementById("btnResetSeed");
    var fileInput = document.getElementById("importJsonInput");

    if (btnExport) {
      btnExport.addEventListener("click", function () {
        var json = Store.exportStateJson();
        var blob = new Blob([json], { type: "application/json" });
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = "rendang-3-tungku-backup-" + new Date().toISOString().slice(0, 10) + ".json";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        Utils.showToast("Data JSON berhasil diexport.", "ok");
      });
    }

    if (btnImport && fileInput) {
      btnImport.addEventListener("click", function () {
        fileInput.click();
      });

      fileInput.addEventListener("change", function () {
        var file = fileInput.files && fileInput.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function (e) {
          try {
            Store.importStateJson(e.target.result);
            Utils.showToast("Data JSON berhasil diimport & disinkronkan.", "ok");
          } catch (err) {
            Utils.showToast(err.message || "Format JSON tidak sesuai.", "err");
          }
          fileInput.value = "";
        };
        reader.readAsText(file);
      });
    }

    if (btnReset) {
      btnReset.addEventListener("click", function () {
        if (!window.confirm("Reset seluruh data transaksi, stok, dan kas ke data contoh awal UMKM?")) {
          return;
        }
        Store.resetToSeed();
        Utils.showToast("Data demo UMKM Rendang 3 Tungku dikembalikan ke kondisi awal.", "ok");
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    setupNavigation();
    populateBusinessInfo();
    setupContactForm();
    setupDataTools();

    renderMenuAndMetrics(Store.getState());
    Utils.renderQuickReorderBanner("quickReorderBanner");
    Store.subscribe(function (nextState) {
      renderMenuAndMetrics(nextState);
      Utils.renderQuickReorderBanner("quickReorderBanner");
    });
    I18n.onChange(function () {
      renderMenuAndMetrics(Store.getState());
      Utils.renderQuickReorderBanner("quickReorderBanner");
    });
  });
})();
