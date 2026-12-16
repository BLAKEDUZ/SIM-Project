/* ============================================================================
   Rendang Daging 3 Tungku — Proteksi Sesi Login & Logout Panel Admin
   ============================================================================ */
(function (global) {
  "use strict";

  var SESSION_KEY = "r3t_admin_session_v1";
  var SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 jam

  var ADMIN_ACCOUNTS = {
    admin: {
      password: "rendang3tungku",
      displayName: "Admin Dapur 3 Tungku",
      role: "owner"
    },
    kasir: {
      password: "3tungku2026",
      displayName: "Kasir & Operasional",
      role: "staff"
    }
  };

  function sanitize(val, maxLen) {
    if (global.R3TUtils && typeof global.R3TUtils.sanitizeText === "function") {
      return global.R3TUtils.sanitizeText(val, maxLen || 60);
    }
    return String(val === null || val === undefined ? "" : val).trim().slice(0, maxLen || 60);
  }

  function notify(msg, type) {
    if (global.R3TUtils && typeof global.R3TUtils.showToast === "function") {
      global.R3TUtils.showToast(msg, type);
    }
  }

  function generateSessionToken() {
    if (global.crypto && typeof global.crypto.getRandomValues === "function") {
      var arr = new Uint8Array(16);
      global.crypto.getRandomValues(arr);
      return Array.prototype.map
        .call(arr, function (b) {
          return ("0" + b.toString(16)).slice(-2);
        })
        .join("");
    }
    return "tok_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 10);
  }

  function getSession() {
    try {
      var raw = global.sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (
        !parsed ||
        typeof parsed !== "object" ||
        typeof parsed.token !== "string" ||
        parsed.token.length < 8 ||
        typeof parsed.username !== "string" ||
        !ADMIN_ACCOUNTS[parsed.username] ||
        typeof parsed.expiresAt !== "number" ||
        parsed.expiresAt <= Date.now()
      ) {
        clearSessionStorage();
        return null;
      }
      return parsed;
    } catch (e) {
      clearSessionStorage();
      return null;
    }
  }

  function clearSessionStorage() {
    try {
      global.sessionStorage.removeItem(SESSION_KEY);
    } catch (e) {
      // Ignore storage error
    }
    try {
      global.localStorage.removeItem(SESSION_KEY);
    } catch (e) {
      // Ignore storage error
    }
  }

  function isAuthenticated() {
    return getSession() !== null;
  }

  function login(usernameInput, passwordInput) {
    var username = sanitize(usernameInput, 40).toLowerCase();
    var password = String(passwordInput === null || passwordInput === undefined ? "" : passwordInput);

    if (!username || !password) {
      throw new Error("Username dan kata sandi wajib diisi.");
    }

    var account = ADMIN_ACCOUNTS[username];
    if (!account || account.password !== password) {
      throw new Error("Username atau kata sandi tidak sesuai.");
    }

    var now = Date.now();
    var session = {
      token: generateSessionToken(),
      username: username,
      displayName: account.displayName,
      role: account.role,
      loginAt: new Date(now).toISOString(),
      expiresAt: now + SESSION_TTL_MS
    };

    global.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    applyAuthUiState();
    return session;
  }

  function logout(showMessage) {
    clearSessionStorage();
    var form = document.getElementById("adminLoginForm");
    if (form) form.reset();
    var errEl = document.getElementById("adminLoginError");
    if (errEl) errEl.textContent = "";
    applyAuthUiState();
    if (showMessage !== false) {
      notify("Sesi admin telah dihapus. Silakan login kembali.", "ok");
    }
  }

  function applyAuthUiState() {
    var session = getSession();
    var mainEl = document.getElementById("adminProtectedMain");
    var modalEl = document.getElementById("adminLoginModal");
    var sessionBar = document.getElementById("adminSessionBar");
    var sessionUser = document.getElementById("adminSessionUser");

    if (session) {
      if (mainEl) mainEl.hidden = false;
      if (modalEl) modalEl.hidden = true;
      if (sessionBar) sessionBar.hidden = false;
      if (sessionUser) sessionUser.textContent = session.displayName + " (" + session.username + ")";
      document.body.classList.remove("admin-auth-locked");
    } else {
      if (mainEl) mainEl.hidden = true;
      if (modalEl) modalEl.hidden = false;
      if (sessionBar) sessionBar.hidden = true;
      if (sessionUser) sessionUser.textContent = "-";
      document.body.classList.add("admin-auth-locked");
      var userField = document.getElementById("adminAuthUsername");
      if (userField) {
        setTimeout(function () {
          userField.focus();
        }, 30);
      }
    }
  }

  function setupAuthEvents() {
    var form = document.getElementById("adminLoginForm");
    var errEl = document.getElementById("adminLoginError");
    if (form) {
      form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        if (errEl) errEl.textContent = "";
        var userVal = document.getElementById("adminAuthUsername").value;
        var passVal = document.getElementById("adminAuthPassword").value;
        try {
          var session = login(userVal, passVal);
          notify("Selamat datang, " + session.displayName + ".", "ok");
        } catch (err) {
          if (errEl) errEl.textContent = err.message || "Gagal login.";
          notify(err.message || "Gagal login.", "err");
        }
      });
    }

    var logoutBtn = document.getElementById("btnAdminLogout");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", function () {
        logout(true);
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    setupAuthEvents();
    applyAuthUiState();
  });

  global.R3TAdminAuth = {
    SESSION_KEY: SESSION_KEY,
    isAuthenticated: isAuthenticated,
    getSession: getSession,
    login: login,
    logout: logout
  };
})(window);
