export default function ScmPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-slate-900">
        SCM — Stok Bahan, Pemasok &amp; Pengiriman
      </h1>
      <p className="text-sm text-slate-600">
        Area kerja Modul SCM: pantau stok bahan baku &amp; rendang kemasan, buat Purchase Order (PO) ke pemasok, serta kelola antrean pengiriman kurir (pengganti shareloc WA).
      </p>
      <div className="rounded-xl border bg-white p-6 text-sm text-slate-500">
        Siap dikembangkan pada branch <code className="rounded bg-slate-100 px-1.5 py-0.5">feat/scm</code>.
      </div>
    </div>
  );
}
