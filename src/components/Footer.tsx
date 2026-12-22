"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useInvitme } from "@/context/InvitmeContext";

function isGuestInvitationRoute(pathname: string): boolean {
  if (
    pathname === "/" ||
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname.startsWith("/editor/") ||
    pathname === "/admin" ||
    pathname.startsWith("/admin/")
  ) {
    return false;
  }
  return true;
}

export function Footer() {
  const pathname = usePathname();
  const { settings } = useInvitme();
  const [legalModal, setLegalModal] = useState<"tos" | "privacy" | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLegalModal(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (isGuestInvitationRoute(pathname)) {
    return null;
  }

  return (
    <footer className="border-t border-[var(--gl-border-card)] bg-[var(--gl-surface)] mt-16 md:mt-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-6 space-y-3">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="w-7 h-7 rounded-lg bg-[var(--gl-primary)] text-white flex items-center justify-center font-serif-heading font-bold text-sm"
              >
                im
              </span>
              <span className="font-serif-heading text-base font-bold text-[var(--gl-text)]">
                inviteme
              </span>
            </div>
            <p className="text-sm text-[var(--gl-text-secondary)] max-w-md leading-relaxed">
              Undangan digital untuk pernikahan, ulang tahun, aqiqah, wisuda, dan acara kolega. Setiap akun mendapatkan {settings.defaultFreeQuota} kuota undangan gratis dengan draf yang tersimpan otomatis.
            </p>
            <div className="flex flex-wrap gap-6 pt-2 text-sm text-[var(--gl-text-secondary)]">
              <Link href="/" className="hover:text-[var(--gl-text)] hover:underline underline-offset-4">
                Katalog Template
              </Link>
              <Link href="/dashboard" className="hover:text-[var(--gl-text)] hover:underline underline-offset-4">
                Dashboard
              </Link>
              <Link href="/dashboard/coins" className="hover:text-[var(--gl-text)] hover:underline underline-offset-4">
                Beli Koin
              </Link>
              <Link href="/rina-adhi" className="hover:text-[var(--gl-text)] hover:underline underline-offset-4">
                Contoh Undangan Tamu
              </Link>
            </div>
          </div>

          <div className="md:col-span-6 gl-card space-y-2.5">
            <h2 className="font-serif-heading text-sm font-bold text-[var(--gl-text)]">
              Ketentuan Penggunaan & Masa Aktif
            </h2>
            <ul className="text-xs text-[var(--gl-text-secondary)] space-y-1.5 leading-relaxed">
              <li>
                Kuota gratis atau koin hanya digunakan saat Anda menerbitkan undangan, bukan saat menyusun draf.
              </li>
              <li>
                Undangan tetap aktif hingga {settings.activeDaysAfterEvent} hari setelah tanggal acara dan dapat diperpanjang {settings.extensionMonths} bulan dengan {settings.extensionCoinCost} koin.
              </li>
              <li>
                Saldo koin tidak memiliki masa kedaluwarsa.
              </li>
            </ul>
            <div className="pt-2 border-t border-[var(--gl-border-card)] flex flex-wrap items-center gap-4 text-xs">
              <button
                type="button"
                onClick={() => setLegalModal("tos")}
                className="text-[var(--gl-primary-text)] font-medium hover:underline underline-offset-4 cursor-pointer py-1"
              >
                Syarat Layanan
              </button>
              <button
                type="button"
                onClick={() => setLegalModal("privacy")}
                className="text-[var(--gl-primary-text)] font-medium hover:underline underline-offset-4 cursor-pointer py-1"
              >
                Kebijakan Privasi
              </button>
            </div>
          </div>
        </div>
      </div>

      {legalModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          onClick={() => setLegalModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: "var(--gl-scrim)" }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="gl-card-elevated max-w-lg w-full p-6 max-h-[85dvh] overflow-y-auto space-y-4"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--gl-border-card)] pb-3">
              <h3 id="legal-modal-title" className="font-serif-heading text-lg font-bold text-[var(--gl-text)]">
                {legalModal === "tos"
                  ? "Syarat Layanan"
                  : "Kebijakan Privasi"}
              </h3>
              <button
                type="button"
                autoFocus
                onClick={() => setLegalModal(null)}
                className="gl-btn-ghost text-xs px-2.5 py-1.5 min-h-[40px]"
              >
                Tutup
              </button>
            </div>

            {legalModal === "tos" ? (
              <div className="text-sm text-[var(--gl-text-secondary)] space-y-3 leading-relaxed">
                <p>
                  <strong>Kuota Gratis & Saldo Koin:</strong> Setiap akun terverifikasi memperoleh {settings.defaultFreeQuota} kuota undangan gratis. Penghapusan undangan yang telah diterbitkan tidak mengembalikan kuota gratis maupun koin yang telah terpakai.
                </p>
                <p>
                  <strong>Pembayaran & Pengembalian Dana:</strong> Saldo koin bertambah setelah pembayaran terverifikasi. Pembelian koin yang belum digunakan dapat diajukan pengembalian dana dalam waktu 7 hari kalender sejak transaksi.
                </p>
                <p>
                  <strong>Ketentuan Konten:</strong> Undangan tidak boleh memuat konten yang melanggar hukum atau merugikan pihak lain.
                </p>
              </div>
            ) : (
              <div className="text-sm text-[var(--gl-text-secondary)] space-y-3 leading-relaxed">
                <p>
                  <strong>Pelindungan Data Tamu:</strong> Data nama tamu, konfirmasi kehadiran, dan ucapan hanya digunakan untuk keperluan penyelenggaraan acara pemilik undangan.
                </p>
                <p>
                  <strong>Masa Aktif Undangan:</strong> Undangan aktif hingga {settings.activeDaysAfterEvent} hari setelah tanggal acara, kemudian diarsipkan secara otomatis.
                </p>
                <p>
                  <strong>Penghapusan Data:</strong> Pemilik akun dapat menghapus undangan maupun akun kapan saja melalui pengaturan akun.
                </p>
              </div>
            )}

            <div className="pt-3 border-t border-[var(--gl-border-card)] flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="gl-btn-secondary text-sm"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
