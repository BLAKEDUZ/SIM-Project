# Audit Keamanan & Validasi Sistem — Rendang Daging 3 Tungku

Dokumen ini merangkum hasil audit keamanan, sanitasi input, proteksi sesi autentikasi, serta validasi nilai stok dan transaksi pada modul **CRM, SCM, dan ERP** pada branch `feat/security-dan-validasi`.

---

## 1. Cakupan Audit & Kontrol Keamanan

### A. Sanitasi XSS & Validasi Form Pemesanan (`order.html`, `js/order.js`, `js/utils.js`, `js/store.js`)
1. **Sanitasi Input Teks & Pencegahan XSS:**
   - Fungsi `containsUnsafeHtml()`, `sanitizeText()`, dan `sanitizeInputText()` di `js/utils.js` mendeteksi dan membersihkan blok `<script>`/`<style>`, tag HTML (`<...>`), karakter sudut `< >`, skema `javascript:`/`vbscript:`/`data:`, serta atribut event inline (`on...=`).
   - Seluruh render dinamis di `order.html`, `tracking.html`, `admin.html`, dan `index.html` menggunakan `escapeHtml()`.
   - Input teks pada `order.html` dibersihkan otomatis saat `blur` maupun sebelum diproses pada `submit`, disertai notifikasi toast apabila payload berbahaya terdeteksi.
2. **Validasi Format Nomor WhatsApp:**
   - `isValidIndonesianPhone()` menolak input yang mengandung huruf, tag HTML, atau simbol tidak sah dan mewajibkan format nomor Indonesia `08...` atau `+628...` (10–15 digit angka setelah normalisasi ke `628...`).
3. **Validasi Kuantitas Produk (`>= 1`):**
   - Stepper dan input angka `.qty-input` memblokir tombol `-`, `+`, `e`, `E`, `.`, dan `,` pada `keydown`, menolak nilai kosong, negatif, desimal, atau melebihi stok tersedia (`products.stockQty`), serta mewajibkan minimal 1 pouch (`isValidQuantity(q, 1, p.stockQty)`) saat checkout.

### B. Proteksi Sesi Login & Logout Panel Admin (`admin.html`, `js/admin-auth.js`)
1. **Proteksi Akses Langsung (`admin.html`):**
   - Konten utama panel admin (`#adminProtectedMain`) disembunyikan (`hidden`) secara default hingga sesi valid `r3t_admin_session_v1` terverifikasi di `sessionStorage` (memiliki token acak, username terdaftar, dan `expiresAt > Date.now()`).
   - Tanpa sesi sah, modal login wajib (`#adminLoginModal`) langsung ditampilkan dan memblokir akses ke modul SCM, ERP, dan CRM.
2. **Fungsi Logout Bersih (`R3TAdminAuth.logout`):**
   - Tombol **Logout** (`#btnAdminLogout`) menghapus kunci sesi `r3t_admin_session_v1` dari `sessionStorage` maupun `localStorage`, mereset form login, menyembunyikan `#adminProtectedMain` dan `#adminSessionBar`, lalu memunculkan kembali `#adminLoginModal`.

### C. Validasi Nilai Stok & Transaksi ERP–SCM (`admin.html`, `js/admin-scm.js`, `js/admin-erp.js`, `js/store.js`, `js/utils.js`)
1. **Helper Terpusat `validateNumericInput(val, opts)`:**
   - Memeriksa kondisi kosong (`empty`), bukan angka (`nan`), negatif (`negative`), desimal saat wajib bilangan bulat (`decimal`), serta batas minimum (`min` / `allowZero`).
2. **Form Nota Belanja Bahan Baku (`#poForm` — SCM + ERP):**
   - `#poQty`: memblokir `-`, `+`, `e`, `E` pada `keydown`; menolak nilai kosong, negatif, atau `<= 0` di UI dan `Store.recordPurchaseOrder()`.
   - `#poUnitCost`: memblokir `-`, `+`, `e`, `E`, `.`, `,`; wajib bilangan bulat `> 0` (Rp).
3. **Form Batch Masak 3 Tungku (`#batchForm` — SCM + ERP):**
   - `#batchQty`: wajib bilangan bulat `>= 1` pouch (tidak boleh kosong, negatif, atau desimal) di UI dan `Store.completeProductionBatch()`.
   - `#batchOverhead`: wajib bilangan bulat `>= 0` (tidak boleh kosong, negatif, atau desimal).
4. **Form Biaya Operasional Manual (`#manualExpenseForm` — ERP):**
   - `#expAmount`: memblokir `-`, `+`, `e`, `E`, `.`, `,`; wajib bilangan bulat `> 0` (Rp) di UI dan `Store.recordManualExpense()`.
   - `#expDesc`: disanitasi dengan `sanitizeText()` dan wajib minimal 4 karakter.

---

## 2. Matriks Hasil Uji Keamanan & Validasi (Browser End-to-End)

| ID Uji | Halaman / Modul | Skenario Pengujian | Hasil yang Diamati | Status |
| :---: | :--- | :--- | :--- | :---: |
| **SEC-01** | `order.html` | Input nama `<script>alert(1)</script>`, WA `0812abc3456`, qty `0` lalu submit | Tidak ada popup `alert(1)`; submit diblokir; nama dibersihkan menjadi `""`; muncul error format WA, nama min 2 karakter, dan qty min 1. | Lulus |
| **SEC-02** | `order.html` | Input qty negatif `-2` dan kosong `""` pada `.qty-input` | Nilai otomatis di-reset ke `0` dengan pesan error di `#errProductSelection`; saat diisi `2`, ringkasan subtotal & total terhitung akurat (`Rp 215.000`). | Lulus |
| **SEC-03** | `order.html` | Checkout valid dengan payload parsial `<b>Siti</b> <script>alert(1)</script>Aminah` & catatan `<img src=x onerror=alert(1)>Titip satpam` | Tidak ada `alert(1)`; order `R3T-20261217-004` berhasil dibuat; nama pelanggan tersimpan bersih sebagai `Siti Aminah` dan WA ternormalisasi `6281299887766`. | Lulus |
| **SEC-04** | `admin.html` | Buka `admin.html` langsung tanpa sesi login, lalu uji sandi salah | `#adminLoginModal` tampil dan `#adminProtectedMain` tersembunyi; sandi salah menampilkan `"Username atau kata sandi tidak sesuai."` dan panel tetap terkunci. | Lulus |
| **SEC-05** | `admin.html` | Login valid (`admin` / `rendang3tungku`), reload halaman, lalu klik `Logout` | Panel admin terbuka dan bertahan setelah reload; klik `Logout` menghapus sesi, menyembunyikan panel, dan mengunci ulang halaman (tetap terkunci setelah reload). | Lulus |
| **SEC-06** | `admin.html` (SCM) | Submit `#poForm` dengan `#poQty = -5` & `#poUnitCost = ""`, lalu uji input valid (`2` @ `140000`) | Input negatif/kosong diblokir dengan error di `#errPoQty` & `#errPoUnitCost`; input valid mencatat `PO-3T-20261217-003` (`Rp 280.000`). | Lulus |
| **SEC-07** | `admin.html` (SCM) | Submit `#batchForm` dengan `#batchQty = -3` & `#batchOverhead = -1000` | Submit diblokir; `#errBatchQty` dan `#errBatchOverhead` menampilkan pesan error dan tidak ada batch tercatat. | Lulus |
| **SEC-08** | `admin.html` (ERP) | Submit `#manualExpenseForm` dengan `#expAmount = -50000` & `#expDesc = "Tes"`, lalu uji input valid (`25000`, `"Bensin kurir pengantaran"`) | Input negatif/pendek diblokir dengan error di `#errExpAmount` & `#errExpDesc`; input valid mencatat `FIN-20261217-009` (`-Rp 25.000`) di Buku Kas ERP. | Lulus |
