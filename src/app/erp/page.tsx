export default function ErpPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-slate-900">
        ERP — Kasir &amp; Buku Kas Otomatis
      </h1>
      <p className="text-sm text-slate-600">
        Area kerja Modul ERP: transaksi penjualan, jurnal pemasukan &amp; pengeluaran otomatis (menggantikan buku tulis manual), serta ringkasan laba rugi.
      </p>
      <div className="rounded-xl border bg-white p-6 text-sm text-slate-500">
        Siap dikembangkan pada branch <code className="rounded bg-slate-100 px-1.5 py-0.5">feat/erp</code>.
      </div>
    </div>
  );
}
