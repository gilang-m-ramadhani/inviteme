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

export function Navbar() {
  const pathname = usePathname();
  const {
    currentUser,
    getUserCoinBalance,
    settings,
    storageError,
    clearStorageError,
    theme,
    toggleTheme,
  } = useInvitme();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  if (isGuestInvitationRoute(pathname)) {
    return null;
  }

  const coinBalance = currentUser ? getUserCoinBalance(currentUser.id) : 0;

  const navLinks = [
    { href: "/", label: "Katalog Template" },
    { href: "/dashboard", label: "Dashboard" },
    { href: "/dashboard/new", label: "Buat Undangan" },
    { href: "/dashboard/coins", label: "Beli Koin" },
    ...(currentUser?.role === "super_admin"
      ? [{ href: "/admin", label: "Admin" }]
      : []),
  ];

  const isLinkActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/dashboard") {
      return pathname === "/dashboard" || pathname.startsWith("/editor/");
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="border-b border-[var(--gl-border-card)] bg-[var(--gl-surface)]">
      {settings.maintenanceMode && (
        <div
          role="status"
          className="bg-[var(--gl-chip-warn-bg)] text-[var(--gl-chip-warn-text)] border-b border-[var(--gl-chip-warn-border)] px-4 py-2 text-xs font-medium text-center"
        >
          Pemeliharaan sistem sedang berlangsung. Pembuatan undangan baru dan pembelian koin ditunda sementara, sedangkan halaman undangan publik tetap aktif.
        </div>
      )}
      {storageError && (
        <div
          role="alert"
          className="bg-[var(--gl-chip-error-bg)] text-[var(--gl-chip-error-text)] border-b border-[var(--gl-chip-error-border)] px-4 py-2 text-xs font-medium flex items-center justify-center gap-3 text-center"
        >
          <span>{storageError}</span>
          <button
            type="button"
            onClick={clearStorageError}
            className="underline hover:opacity-80 font-semibold"
          >
            Tutup
          </button>
        </div>
      )}

      <nav
        aria-label="Navigasi Utama"
        className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-6"
      >
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 py-1 rounded"
        >
          <span
            aria-hidden="true"
            className="w-8 h-8 rounded-lg bg-[var(--gl-primary)] text-white flex items-center justify-center font-serif-heading font-bold text-base"
          >
            im
          </span>
          <span className="font-serif-heading text-lg font-bold tracking-tight text-[var(--gl-text)]">
            inviteme
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((item) => {
            const active = isLinkActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`px-3.5 py-2 min-h-[40px] inline-flex items-center rounded-lg text-sm transition-colors ${
                  active
                    ? "bg-[var(--gl-primary-soft)] text-[var(--gl-primary-text)] font-semibold"
                    : "text-[var(--gl-text-secondary)] hover:text-[var(--gl-text)] hover:bg-[var(--gl-bg)] font-medium"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="hidden sm:flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "dark"
                ? "Ubah ke mode terang"
                : "Ubah ke mode gelap"
            }
            title={theme === "dark" ? "Mode Terang" : "Mode Gelap"}
            className="gl-btn-ghost px-2.5 py-2 min-h-[40px] min-w-[40px] text-[var(--gl-text-secondary)] hover:text-[var(--gl-text)]"
          >
            {theme === "dark" ? (
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            ) : (
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            )}
          </button>
          {currentUser && (
            <Link
              href="/dashboard/coins"
              className="gl-status-chip gl-status-neutral gl-nums hover:border-[var(--gl-border-hover)] transition-colors"
            >
              <span>{coinBalance} koin</span>
            </Link>
          )}
          <Link
            href="/login"
            className="gl-btn-ghost text-sm px-3 py-2 min-h-[40px]"
          >
            {currentUser ? currentUser.name.split(" ")[0] : "Masuk"}
          </Link>
        </div>

        <div className="flex md:hidden items-center gap-1.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "dark"
                ? "Ubah ke mode terang"
                : "Ubah ke mode gelap"
            }
            className="gl-btn-ghost px-2.5 py-2 min-h-[44px] min-w-[44px] text-[var(--gl-text-secondary)]"
          >
            {theme === "dark" ? (
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            ) : (
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            className="gl-btn-ghost text-sm px-3 py-2 min-h-[44px]"
          >
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              {mobileMenuOpen ? (
                <path d="M6 6l12 12M6 18L18 6" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
            <span>{mobileMenuOpen ? "Tutup" : "Menu"}</span>
          </button>
        </div>
      </nav>

      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden border-t border-[var(--gl-border-card)] bg-[var(--gl-surface)] px-4 py-4 space-y-2"
        >
          <div className="flex flex-col gap-1">
            {navLinks.map((item) => {
              const active = isLinkActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`px-3.5 py-2.5 min-h-[44px] rounded-lg text-sm flex items-center justify-between ${
                    active
                      ? "bg-[var(--gl-primary-soft)] text-[var(--gl-primary-text)] font-semibold"
                      : "text-[var(--gl-text)] font-medium hover:bg-[var(--gl-bg)]"
                  }`}
                >
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
          <div className="pt-2 border-t border-[var(--gl-border-card)] flex items-center justify-between gap-2">
            {currentUser && (
              <span className="text-xs gl-nums text-[var(--gl-text-secondary)]">
                Saldo: {coinBalance} koin
              </span>
            )}
            <Link href="/login" className="gl-btn-ghost text-sm min-h-[44px]">
              {currentUser ? `Akun (${currentUser.name.split(" ")[0]})` : "Masuk / Daftar"}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
