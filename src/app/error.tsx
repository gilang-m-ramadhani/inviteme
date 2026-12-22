"use client";

import React from "react";
import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 md:py-24 text-center">
      <div className="gl-card p-8 space-y-4">
        <span className="gl-status-chip gl-status-error">Kendala Sistem</span>
        <h1 className="font-serif-heading text-2xl sm:text-3xl font-bold text-[var(--gl-text)]">
          Terjadi Kesalahan Saat Memuat Halaman
        </h1>
        <p className="text-sm text-[var(--gl-text-secondary)] max-w-md mx-auto leading-relaxed">
          Mohon coba muat ulang halaman ini. Data draf Anda tetap tersimpan dengan aman.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="gl-btn-primary text-sm"
          >
            Coba Muat Ulang
          </button>
          <Link href="/" className="gl-btn-ghost text-sm">
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
