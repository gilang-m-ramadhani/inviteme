import React from "react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 md:py-24 text-center">
      <div className="gl-card p-8 space-y-4">
        <span className="gl-status-chip gl-status-neutral">404</span>
        <h1 className="font-serif-heading text-2xl sm:text-3xl font-bold text-[var(--gl-text)]">
          Halaman Tidak Ditemukan
        </h1>
        <p className="text-sm text-[var(--gl-text-secondary)] max-w-md mx-auto leading-relaxed">
          Tautan yang Anda buka tidak tersedia atau mungkin sudah berubah. Kembali ke beranda untuk menjelajahi katalog undangan.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/" className="gl-btn-primary text-sm">
            Kembali ke Beranda
          </Link>
          <Link href="/dashboard" className="gl-btn-ghost text-sm">
            Buka Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
