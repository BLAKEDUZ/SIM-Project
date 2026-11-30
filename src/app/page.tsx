import Link from "next/link";

export default function DashboardPage() {
  const modules = [
    {
      title: "Modul CRM",
      href: "/crm",
      desc: "Data pelanggan, simpan titik Google Maps (pengganti shareloc WA), input pesanan & riwayat transaksi.",
      color: "border-blue-200 bg-blue-50/50",
    },
    {
      title: "Modul SCM",
      href: "/scm",
      desc: "Pantau stok daging/bumbu/rendang kemasan, Purchase Order ke pemasok, dan antrean pengiriman kurir.",
      color: "border-emerald-200 bg-emerald-50/50",
    },
    {
      title: "Modul ERP",
      href: "/erp",
      desc: "Kasir (POS), buku kas pemasukan & pengeluaran otomatis pengganti catatan buku manual.",
      color: "border-amber-200 bg-amber-50/50",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Dashboard UMKM Rendang
        </h1>
        <p className="text-sm text-slate-600">
          Sistem terintegrasi ERP, SCM &amp; CRM — pilih modul untuk mulai mengembangkan atau menguji fitur.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {modules.map((mod) => (
          <Link
            key={mod.href}
            href={mod.href}
            className={`block rounded-xl border p-5 transition hover:shadow-md ${mod.color}`}
          >
            <h2 className="text-lg font-semibold text-slate-900">{mod.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{mod.desc}</p>
            <span className="mt-4 inline-block text-sm font-medium text-amber-800">
              Buka Modul &rarr;
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
