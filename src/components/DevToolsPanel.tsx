"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useInvitme } from "@/context/InvitmeContext";
import { UIStateMode } from "@/types/invitme";

export function DevToolsPanel() {
  const isDevToolsEnabled = process.env.NEXT_PUBLIC_DEV_TOOLS === "true";
  const {
    theme,
    toggleTheme,
    uiStateMode,
    setUiStateMode,
    users,
    currentUser,
    switchUser,
    getUserCoinBalance,
    getUserFreeQuotaRemaining,
    settings,
    resetAllDemoData,
  } = useInvitme();

  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isDevToolsEnabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDevToolsEnabled]);

  if (!isDevToolsEnabled) {
    return null;
  }

  const coinBalance = currentUser ? getUserCoinBalance(currentUser.id) : 0;
  const freeQuotaLeft = currentUser ? getUserFreeQuotaRemaining(currentUser.id) : 0;

  return (
    <aside
      aria-label="Panel Pengembang"
      className="fixed bottom-4 right-4 z-50 max-w-md"
    >
      {!isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="gl-card px-3.5 py-2 text-xs font-medium text-[var(--gl-text)] flex items-center gap-2 cursor-pointer"
        >
          <span
            aria-hidden="true"
            className="w-2 h-2 rounded-full bg-[var(--gl-primary)]"
          />
          <span>Panel Pengembang</span>
        </button>
      ) : (
        <div className="gl-card-elevated p-4 w-[calc(100vw-2rem)] max-w-[380px] space-y-4 text-xs">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--gl-border-card)] pb-2.5">
            <span className="font-semibold text-[var(--gl-text)]">
              Panel Pengembang
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-[var(--gl-text-secondary)] hover:text-[var(--gl-text)] px-2 py-1 rounded cursor-pointer"
            >
              Tutup
            </button>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="dev-persona-select"
              className="block font-medium text-[var(--gl-text-secondary)]"
            >
              Akun aktif
            </label>
            <select
              id="dev-persona-select"
              value={currentUser?.id || ""}
              onChange={(e) => switchUser(e.target.value)}
              className="gl-input text-xs py-1.5 min-h-[38px]"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.personaRole})
                </option>
              ))}
            </select>
            {currentUser && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="gl-status-chip gl-status-success">
                  Kuota gratis: {freeQuotaLeft}/{settings.defaultFreeQuota}
                </span>
                <span className="gl-status-chip gl-status-warn">
                  Saldo: {coinBalance} koin
                </span>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <span className="block font-medium text-[var(--gl-text-secondary)]">
              Status tampilan data
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {(["normal", "loading", "empty", "error"] as UIStateMode[]).map(
                (mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setUiStateMode(mode)}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer text-left ${
                      uiStateMode === mode
                        ? "bg-[var(--gl-primary-soft)] text-[var(--gl-primary-text)] border-[var(--gl-primary)] font-semibold"
                        : "bg-[var(--gl-surface)] text-[var(--gl-text)] border-[var(--gl-border-card)]"
                    }`}
                  >
                    {mode === "normal" && "Normal"}
                    {mode === "loading" && "Memuat"}
                    {mode === "empty" && "Kosong"}
                    {mode === "error" && "Gangguan"}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--gl-border-card)]">
            <button
              type="button"
              onClick={toggleTheme}
              className="px-2.5 py-1.5 rounded-lg border border-[var(--gl-border-card)] bg-[var(--gl-bg)] text-[var(--gl-text)] font-medium cursor-pointer"
            >
              Tema: {theme === "light" ? "Terang" : "Gelap"}
            </button>

            <Link
              href="/admin"
              onClick={() => setIsOpen(false)}
              className="px-2.5 py-1.5 rounded-lg border border-[var(--gl-border-card)] bg-[var(--gl-bg)] text-[var(--gl-text)] font-medium hover:underline"
            >
              Halaman Admin
            </Link>

            <button
              type="button"
              onClick={resetAllDemoData}
              className="px-2.5 py-1.5 rounded-lg border border-[var(--gl-chip-error-border)] bg-[var(--gl-chip-error-bg)] text-[var(--gl-chip-error-text)] font-medium cursor-pointer"
            >
              Reset Data
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
