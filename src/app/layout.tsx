import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "SIM Rendang — ERP, SCM & CRM",
  description: "Sistem Informasi Terintegrasi UMKM Rendang",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen antialiased">
        <nav className="border-b bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
            <Link href="/" className="text-lg font-bold text-amber-800">
              RendangFlow
            </Link>
            <div className="flex gap-4 text-sm font-medium text-slate-600">
              <Link href="/" className="hover:text-amber-700">
                Dashboard
              </Link>
              <Link href="/crm" className="hover:text-amber-700">
                CRM (Pelanggan & Order)
              </Link>
              <Link href="/scm" className="hover:text-amber-700">
                SCM (Stok & Pengiriman)
              </Link>
              <Link href="/erp" className="hover:text-amber-700">
                ERP (Kasir & Keuangan)
              </Link>
            </div>
          </div>
        </nav>
        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
