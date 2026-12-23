"use client";

import React, { useEffect, useMemo, useState } from "react";
import { navigateTabs } from "@/components/tab-navigation";
import Link from "next/link";
import { useInvitme } from "@/context/InvitmeContext";
import { EVENT_CATEGORIES } from "@/lib/initial-data";
import {
  InvitationStatus,
  InvitationTemplate,
  TemplateTier,
} from "@/types/invitme";
import { UIStateWrapper } from "@/components/UIStateView";

type AdminModuleTab =
  | "overview"
  | "users"
  | "invitations"
  | "templates"
  | "finance"
  | "settings_audit";

export default function AdminDashboardPage() {
  const {
    currentUser,
    users,
    templates,
    invitations,
    wishes,
    coinPackages,
    orders,
    coinLedger,
    reports,
    refunds,
    auditLogs,
    settings,
    getUserCoinBalance,
    adminToggleTemplateTier,
    adminToggleTemplateActive,
    adminRegisterTemplate,
    adminUpdateCoinPackage,
    adminAdjustUserCoins,
    adminToggleUserSuspend,
    adminSetInvitationStatus,
    adminDeleteSpamWish,
    adminHandleReport,
    adminSyncOrderLedger,
    adminProcessRefund,
    adminUpdateSettings,
  } = useInvitme();

  const [activeTab, setActiveTab] = useState<AdminModuleTab>("overview");
  const [require2faLock, setRequire2faLock] = useState(true);
  const [totpInput, setTotpInput] = useState("");
  const [mfaError, setMfaError] = useState<string | null>(null);
  const [mfaVerifying, setMfaVerifying] = useState(false);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    text: string;
    warning?: string;
  } | null>(null);

  const [userSearch, setUserSearch] = useState("");
  const [adjustUserId, setAdjustUserId] = useState("usr-rina");
  const [adjustDelta, setAdjustDelta] = useState<number>(3);
  const [adjustReason, setAdjustReason] = useState(
    "Kompensasi keterlambatan notifikasi email"
  );
  const [adjustTotp, setAdjustTotp] = useState("654321");

  const [newTplName, setNewTplName] = useState("");
  const [newTplCategory, setNewTplCategory] =
    useState<InvitationTemplate["categorySlug"]>("wedding");
  const [newTplComponent, setNewTplComponent] =
    useState<InvitationTemplate["componentKey"]>("botanical-ivory");
  const [newTplTier, setNewTplTier] = useState<TemplateTier>("premium_1");
  const [newTplDesc, setNewTplDesc] = useState("");
  const [newTplReason] = useState("Menambah variasi template katalog");

  const [editPkgId, setEditPkgId] = useState("pkg-populer");
  const selectedPackage = coinPackages.find((pkg) => pkg.id === editPkgId) ?? coinPackages[0];
  const [priceInput, setEditPkgPrice] = useState<number | null>(null);
  const [coinsInput, setEditPkgCoins] = useState<number | null>(null);
  const editPkgPrice = priceInput ?? selectedPackage?.priceIdr;
  const editPkgCoins = coinsInput ?? selectedPackage?.coins;
  const [editPkgReason, setEditPkgReason] = useState(
    "Penyesuaian harga paket koin"
  );

  const [draftSettings, setDraftSettings] = useState(settings);
  const [settingsReason, setSettingsReason] = useState(
    "Penyesuaian parameter operasional"
  );

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  const uncreditedPaidOrders = useMemo(
    () => orders.filter((o) => o.status === "paid" && !o.creditedToLedger),
    [orders]
  );
  const openReports = useMemo(
    () => reports.filter((r) => r.status === "baru" || r.status === "ditinjau"),
    [reports]
  );
  const pendingRefunds = useMemo(
    () => refunds.filter((r) => r.status === "diajukan"),
    [refunds]
  );
  const activeFreeTemplatesCount = useMemo(
    () => templates.filter((t) => t.tier === "free" && t.isActive).length,
    [templates]
  );

  const totalPaidRevenueIdr = useMemo(
    () =>
      orders
        .filter((o) => o.status === "paid")
        .reduce((sum, o) => sum + o.amountIdr, 0),
    [orders]
  );
  const totalCirculatingCoins = useMemo(
    () => coinLedger.reduce((sum, l) => sum + l.delta, 0),
    [coinLedger]
  );

  const filteredUsers = useMemo(() => {
    if (!userSearch.trim()) return users;
    const q = userSearch.toLowerCase();
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  }, [users, userSearch]);

  const handleExportAuditCsv = () => {
    const headers = [
      "ID",
      "Waktu",
      "Pelaku",
      "Aksi",
      "Target",
      "Sebelum",
      "Sesudah",
      "Alasan",
    ];
    const rows = auditLogs.map((a) => [
      a.id,
      a.createdAt,
      a.actorEmail,
      a.action,
      a.target,
      `"${a.beforeValue.replace(/"/g, '""')}"`,
      `"${a.afterValue.replace(/"/g, '""')}"`,
      `"${a.reason.replace(/"/g, '""')}"`,
    ]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "inviteme-audit-logs.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (require2faLock && currentUser && currentUser.role !== "super_admin") {
    return (
      <div className="studio-gate max-w-md mx-auto px-4 py-16">
        <div className="gl-card p-6 sm:p-8 space-y-6">
          <span className="gl-status-chip gl-status-warn">
            Keamanan Super Admin
          </span>
          <h1 className="font-serif-heading text-2xl font-bold">
            Verifikasi Dua Langkah
          </h1>
          <p className="text-xs text-[var(--gl-text-secondary)]">
            Halaman pengelolaan sistem memerlukan kode autentikator 6 digit.
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setMfaError(null);
              if (totpInput.trim().length !== 6) {
                setMfaError("Masukkan 6 digit kode autentikator.");
                return;
              }
              setMfaVerifying(true);
              try {
                const res = await fetch("/api/admin/mfa/verify", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  credentials: "include",
                  body: JSON.stringify({ code: totpInput.trim() }),
                });
                const payload = await res.json();
                if (!res.ok || !payload?.ok) {
                  setMfaError(
                    payload?.error || "Verifikasi dua langkah ditolak server."
                  );
                } else {
                  setRequire2faLock(false);
                }
              } catch {
                setMfaError("Gagal menghubungi server untuk verifikasi MFA.");
              } finally {
                setMfaVerifying(false);
              }
            }}
            className="space-y-3"
          >
            <div>
              <label
                htmlFor="admin-totp"
                className="block text-xs font-medium mb-1"
              >
                Masukkan 6 Digit Kode Autentikator
              </label>
              <input
                id="admin-totp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={totpInput}
                onChange={(e) => setTotpInput(e.target.value.replace(/\D/g, ""))}
                className="gl-input font-mono-code text-center text-lg tracking-widest"
                required
              />
            </div>
            {mfaError && (
              <p className="text-xs text-[var(--gl-error)] font-medium">
                {mfaError}
              </p>
            )}
            <button
              type="submit"
              disabled={mfaVerifying}
              className="gl-btn-primary text-sm w-full"
            >
              {mfaVerifying ? "Memverifikasi..." : "Verifikasi & Buka Panel"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (!currentUser || currentUser.role !== "super_admin") {
    return (
      <div className="studio-gate max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="gl-card p-8 space-y-4">
          <span className="gl-status-chip gl-status-error">Akses Terbatas</span>
          <h1 className="font-serif-heading text-2xl font-bold text-[var(--gl-text)]">
            Halaman Khusus Super Admin
          </h1>
          <p className="text-sm text-[var(--gl-text-secondary)] max-w-md mx-auto leading-relaxed">
            Akun Anda saat ini tidak memiliki hak akses pengelola platform. Silakan masuk menggunakan akun Super Admin atau kembali ke dashboard undangan.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/login?next=/admin"
              className="gl-btn-primary text-sm"
            >
              Masuk sebagai Admin
            </Link>
            <Link href="/dashboard" className="gl-btn-ghost text-sm">
              Kembali ke Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="studio-page admin-page admin-workspace max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-12 space-y-8">
      {/* Top Operational Header */}
      <div className="studio-heading gl-card p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="gl-status-chip gl-status-success">
              Super Admin
            </span>
          </div>
          <h1 className="font-serif-heading text-2xl sm:text-3xl font-bold text-[var(--gl-text)]">
            Pengelolaan &amp; Moderasi Platform
          </h1>
          <p className="text-xs sm:text-sm text-[var(--gl-text-secondary)] max-w-[60ch] leading-relaxed">
            Setiap tindakan operasional seperti penyesuaian harga, penangguhan undangan, penyesuaian koin manual, dan pengembalian dana wajib menyertakan alasan dan tercatat otomatis di jejak&nbsp;audit.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link href="/dashboard" className="gl-btn-ghost text-xs px-3 py-2">
            ← Dashboard
          </Link>
          <button
            type="button"
            onClick={() => setRequire2faLock(true)}
            className="gl-btn-ghost text-xs px-3 py-2"
          >
            Kunci Layar 2FA
          </button>
          <button
            type="button"
            onClick={handleExportAuditCsv}
            className="gl-btn-secondary text-xs"
          >
            Ekspor Audit Log (CSV)
          </button>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className={`gl-card p-4 space-y-1 text-sm ${
            feedback.ok
              ? "bg-[var(--gl-chip-success-bg)] text-[var(--gl-chip-success-text)] border-[var(--gl-chip-success-border)]"
              : "bg-[var(--gl-chip-error-bg)] text-[var(--gl-chip-error-text)] border-[var(--gl-chip-error-border)]"
          }`}
        >
          <div className="flex items-center justify-between gap-4 font-medium">
            <span>{feedback.text}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-xs underline cursor-pointer"
            >
              Tutup
            </button>
          </div>
          {feedback.warning && (
            <p className="text-xs pt-1 border-t border-current">
              {feedback.warning}
            </p>
          )}
        </div>
      )}

      <div
        role="tablist"
        onKeyDown={navigateTabs}
        aria-label="Modul Pengelolaan"
        className="admin-menu"
      >
        {(
          [
            {
              id: "overview",
              label: `Ringkasan (${
                uncreditedPaidOrders.length +
                openReports.length +
                pendingRefunds.length
              })`,
            },
            { id: "users", label: `Pengguna & Koin (${users.length})` },
            {
              id: "invitations",
              label: `Undangan & Moderasi (${openReports.length})`,
            },
            {
              id: "templates",
              label: `Template (${activeFreeTemplatesCount}/${settings.maxFreeTemplatesWarningLimit} Dasar)`,
            },
            {
              id: "finance",
              label: `Paket Koin & Transaksi (${orders.length})`,
            },
            {
              id: "settings_audit",
              label: `Pengaturan & Audit (${auditLogs.length})`,
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            id={`admin-tab-${tab.id}`}
            role="tab"
            type="button"
            aria-selected={activeTab === tab.id}
            tabIndex={activeTab === tab.id ? 0 : -1}
            aria-controls={`admin-panel-${tab.id}`}
            onClick={() => setActiveTab(tab.id)}
            data-selected={activeTab === tab.id}
            className="gl-filter-chip"
          >
            {tab.label}
          </button>
        ))}
      </div>

      <UIStateWrapper
        loadingText="Memuat data pengelolaan..."
        emptyTitle="Tidak Ada Data"
        emptyDescription="Data sedang kosong pada tampilan ini."
        errorTitle="Gagal Memuat Panel Pengelolaan"
        errorDescription="Terjadi kendala saat mengambil data operasional."
      >
        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && (
          <div
            id="admin-panel-overview"
            role="tabpanel"
            aria-labelledby="admin-tab-overview"
            className="space-y-8"
          >
            <section className="gl-card p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--gl-border-card)] pb-3">
                <div>
                  <h2 className="font-serif-heading text-xl font-bold text-[var(--gl-text)]">
                    Antrean Tindakan Prioritas
                  </h2>
                  <p className="text-xs text-[var(--gl-text-secondary)]">
                    Pesanan lunas yang belum masuk buku besar koin, laporan konten baru, dan pengajuan pengembalian dana.
                  </p>
                </div>
                <span className="gl-status-chip gl-status-warn">
                  {uncreditedPaidOrders.length +
                    openReports.length +
                    pendingRefunds.length}{" "}
                  Item
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-[var(--gl-border-card)]">
                <div className="pb-4 lg:pb-0 lg:pr-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <strong className="text-sm font-serif-heading">
                      Sinkronisasi Koin Tertunda
                    </strong>
                    <span className="gl-status-chip gl-status-warn">
                      {uncreditedPaidOrders.length}
                    </span>
                  </div>
                  {uncreditedPaidOrders.length === 0 ? (
                    <p className="text-xs text-[var(--gl-primary-text)] font-medium">
                      Seluruh pesanan lunas telah tercatat di buku besar koin.
                    </p>
                  ) : (
                    <div className="divide-y divide-[var(--gl-border-card)]">
                      {uncreditedPaidOrders.map((ord, idx) => (
                        <div key={ord.id} className="py-2.5 space-y-2 text-xs">
                          <div className="font-mono-code font-semibold">
                            {ord.id}
                          </div>
                          <p className="text-[var(--gl-text-secondary)]">
                            {ord.userEmail} — +{ord.coinsAmount} Koin
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              const res = adminSyncOrderLedger(
                                ord.id,
                                "Sinkronisasi manual dari antrean prioritas"
                              );
                              setFeedback({ ok: res.ok, text: res.message });
                            }}
                            className={
                              idx === 0
                                ? "gl-btn-primary text-xs w-full"
                                : "gl-btn-secondary text-xs w-full"
                            }
                          >
                            Proses Kredit Koin
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="py-4 lg:py-0 lg:px-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <strong className="text-sm font-serif-heading">
                      Laporan Konten Masuk
                    </strong>
                    <span className="gl-status-chip gl-status-error">
                      {openReports.length}
                    </span>
                  </div>
                  {openReports.length === 0 ? (
                    <p className="text-xs text-[var(--gl-text-secondary)]">
                      Tidak ada laporan konten yang menunggu peninjauan.
                    </p>
                  ) : (
                    <div className="divide-y divide-[var(--gl-border-card)]">
                      {openReports.map((rep) => (
                        <div key={rep.id} className="py-2.5 space-y-2 text-xs">
                          <div className="font-mono-code font-semibold">
                            {rep.id} — /{rep.invitationSlug}
                          </div>
                          <p className="text-[var(--gl-text-secondary)]">
                            {rep.reason}
                          </p>
                          <button
                            type="button"
                            onClick={() => setActiveTab("invitations")}
                            className="gl-btn-ghost text-xs w-full border border-[var(--gl-border-card)]"
                          >
                            Tinjau di Modul Moderasi
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-4 lg:pt-0 lg:pl-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <strong className="text-sm font-serif-heading">
                      Pengajuan Pengembalian Dana
                    </strong>
                    <span className="gl-status-chip gl-status-warn">
                      {pendingRefunds.length}
                    </span>
                  </div>
                  {pendingRefunds.length === 0 ? (
                    <p className="text-xs text-[var(--gl-text-secondary)]">
                      Tidak ada pengajuan pengembalian dana yang menunggu.
                    </p>
                  ) : (
                    <div className="divide-y divide-[var(--gl-border-card)]">
                      {pendingRefunds.map((ref) => (
                        <div key={ref.id} className="py-2.5 space-y-2 text-xs">
                          <div className="font-mono-code font-semibold">
                            {ref.id} ({ref.coinsToDeduct} Koin)
                          </div>
                          <p className="text-[var(--gl-text-secondary)]">
                            {ref.userEmail} — Rp{" "}
                            {ref.amountIdr.toLocaleString("id-ID")}
                          </p>
                          <button
                            type="button"
                            onClick={() => setActiveTab("finance")}
                            className="gl-btn-ghost text-xs w-full border border-[var(--gl-border-card)]"
                          >
                            Proses Pengembalian
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6 gl-card p-6 space-y-4">
                <h3 className="font-serif-heading text-lg font-bold">
                  Ringkasan Platform
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2 border-t border-[var(--gl-border-card)] text-xs">
                  <div>
                    <span className="block text-[var(--gl-text-secondary)]">
                      Pengguna Terdaftar
                    </span>
                    <strong className="font-mono-code text-lg">
                      {users.length} Akun
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[var(--gl-text-secondary)]">
                      Undangan Terbit
                    </span>
                    <strong className="font-mono-code text-lg text-[var(--gl-primary-text)]">
                      {
                        invitations.filter((i) => i.status === "published")
                          .length
                      }{" "}
                      Aktif
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[var(--gl-text-secondary)]">
                      Transaksi Lunas
                    </span>
                    <strong className="font-mono-code text-lg">
                      Rp {totalPaidRevenueIdr.toLocaleString("id-ID")}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[var(--gl-text-secondary)]">
                      Saldo Koin Beredar
                    </span>
                    <strong className="font-mono-code text-lg">
                      {totalCirculatingCoins} Koin
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[var(--gl-text-secondary)]">
                      Template Dasar Aktif
                    </span>
                    <strong className="font-mono-code text-lg">
                      {activeFreeTemplatesCount} /{" "}
                      {settings.maxFreeTemplatesWarningLimit}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[var(--gl-text-secondary)]">
                      Catatan Audit
                    </span>
                    <strong className="font-mono-code text-lg">
                      {auditLogs.length} Baris
                    </strong>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 gl-card p-6 space-y-4">
                <h3 className="font-serif-heading text-lg font-bold">
                  Template Terpopuler
                </h3>
                <ul className="divide-y divide-[var(--gl-border-card)] border-t border-[var(--gl-border-card)] text-xs">
                  {[...templates]
                    .sort((a, b) => b.usageCount - a.usageCount)
                    .slice(0, 5)
                    .map((t) => (
                      <li
                        key={t.id}
                        className="flex items-center justify-between gap-2 py-2.5"
                      >
                        <div>
                          <strong className="font-serif-heading">
                            {t.name}
                          </strong>{" "}
                          <span className="text-[var(--gl-text-secondary)]">
                            ({t.categorySlug})
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`gl-status-chip ${
                              t.tier === "free"
                                ? "gl-status-success"
                                : "gl-status-warn"
                            }`}
                          >
                            {t.tier}
                          </span>
                          <span className="font-mono-code font-semibold">
                            {t.usageCount}x
                          </span>
                        </div>
                      </li>
                    ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: USERS & MANUAL COIN ADJUSTMENT */}
        {activeTab === "users" && (
          <div
            id="admin-panel-users"
            role="tabpanel"
            aria-labelledby="admin-tab-users"
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="font-serif-heading text-xl font-bold">
                  Daftar Pengguna
                </h2>
                <input
                  type="search"
                  aria-label="Cari nama atau email pengguna"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Cari nama atau email..."
                  className="gl-input text-xs sm:w-64"
                />
              </div>

              <div className="space-y-3">
                {filteredUsers.map((u) => {
                  const bal = getUserCoinBalance(u.id);
                  return (
                    <div key={u.id} className="gl-card p-4 space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <strong className="font-serif-heading text-base">
                              {u.name}
                            </strong>
                            <span
                              className={`gl-status-chip ${
                                u.isSuspended
                                  ? "gl-status-error"
                                  : "gl-status-success"
                              }`}
                            >
                              {u.isSuspended ? "Ditangguhkan" : "Aktif"}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--gl-text-secondary)]">
                            {u.email} — {u.personaRole}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            const res = adminToggleUserSuspend(
                              u.id,
                              u.isSuspended
                                ? "Aktivasi ulang akun setelah verifikasi"
                                : "Indikasi penyalahgunaan kuota gratis"
                            );
                            setFeedback({ ok: res.ok, text: res.message });
                          }}
                          className={
                            u.isSuspended
                              ? "gl-btn-secondary text-xs"
                              : "gl-btn-destructive text-xs"
                          }
                        >
                          {u.isSuspended ? "Aktifkan Akun" : "Tangguhkan Akun"}
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[var(--gl-border-card)] text-xs text-[var(--gl-text-secondary)]">
                        <span>
                          Kuota Gratis Terpakai:{" "}
                          <strong className="text-[var(--gl-text)]">
                            {u.freeQuotaUsed}/{settings.defaultFreeQuota}
                          </strong>
                        </span>
                        <span>
                          Saldo Koin:{" "}
                          <strong className="text-[var(--gl-text)]">
                            {bal} Koin
                          </strong>
                        </span>
                        <span>
                          Email Terverifikasi:{" "}
                          <strong className="text-[var(--gl-text)]">
                            {u.emailVerified ? "Ya" : "Belum"}
                          </strong>
                        </span>
                      </div>

                      {u.riskFlags.length > 0 && (
                        <p className="text-xs font-medium text-[var(--gl-chip-warn-text)]">
                          Catatan Keamanan: {u.riskFlags.join(", ")}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 gl-card p-6 space-y-4">
              <h2 className="font-serif-heading text-lg font-bold">
                Penyesuaian Koin Manual
              </h2>
              <p className="text-xs text-[var(--gl-text-secondary)] leading-relaxed">
                Penyesuaian hingga {settings.manualAdjustApprovalThreshold} koin dapat langsung diproses dengan alasan wajib. Penyesuaian di atas {settings.manualAdjustApprovalThreshold} koin memerlukan konfirmasi ulang kode 2FA 6 digit.
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const res = adminAdjustUserCoins(
                    adjustUserId,
                    adjustDelta,
                    adjustReason,
                    adjustTotp
                  );
                  setFeedback({ ok: res.ok, text: res.message });
                }}
                className="space-y-3 text-xs sm:text-sm"
              >
                <div>
                  <label htmlFor="adj-user" className="block font-medium mb-1">
                    Pilih Pengguna
                  </label>
                  <select
                    id="adj-user"
                    value={adjustUserId}
                    onChange={(e) => setAdjustUserId(e.target.value)}
                    className="gl-input text-sm"
                  >
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} (Saldo: {getUserCoinBalance(u.id)} Koin)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="adj-delta" className="block font-medium mb-1">
                    Jumlah Perubahan Koin (+ tambah, - kurangi)
                  </label>
                  <input
                    id="adj-delta"
                    type="number"
                    value={adjustDelta}
                    onChange={(e) => setAdjustDelta(Number(e.target.value))}
                    className="gl-input font-mono-code text-sm"
                    required
                  />
                </div>

                {Math.abs(adjustDelta) >
                  settings.manualAdjustApprovalThreshold && (
                  <div className="p-3 rounded-lg bg-[var(--gl-chip-warn-bg)] text-[var(--gl-chip-warn-text)] border border-[var(--gl-chip-warn-border)] space-y-2">
                    <label
                      htmlFor="adj-totp"
                      className="block text-xs font-semibold"
                    >
                      Konfirmasi 2FA Super Admin (Wajib untuk &gt;{" "}
                      {settings.manualAdjustApprovalThreshold} koin)
                    </label>
                    <input
                      id="adj-totp"
                      type="text"
                      maxLength={6}
                      value={adjustTotp}
                      onChange={(e) => setAdjustTotp(e.target.value)}
                      placeholder="6 digit kode 2FA"
                      className="gl-input font-mono-code text-sm bg-[var(--gl-surface)]"
                      required
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="adj-reason"
                    className="block font-medium mb-1"
                  >
                    Alasan Penyesuaian
                  </label>
                  <textarea
                    id="adj-reason"
                    rows={2}
                    value={adjustReason}
                    onChange={(e) => setAdjustReason(e.target.value)}
                    className="gl-input text-sm"
                    required
                  />
                </div>

                <button type="submit" className="gl-btn-primary text-xs w-full">
                  Simpan Penyesuaian Koin
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 3: INVITATIONS & CONTENT MODERATION */}
        {activeTab === "invitations" && (
          <div
            id="admin-panel-invitations"
            role="tabpanel"
            aria-labelledby="admin-tab-invitations"
            className="space-y-8"
          >
            <section className="space-y-3">
              <h2 className="font-serif-heading text-xl font-bold">
                Antrean Laporan Konten
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reports.map((rep) => (
                  <div key={rep.id} className="gl-card p-6 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-code text-xs font-semibold">
                        {rep.id} — /{rep.invitationSlug}
                      </span>
                      <span
                        className={`gl-status-chip ${
                          rep.status === "baru"
                            ? "gl-status-error"
                            : "gl-status-success"
                        }`}
                      >
                        {rep.status}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--gl-text)]">
                      <strong>Pelapor ({rep.reporterName}):</strong>{" "}
                      {rep.reason}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          const res = adminHandleReport(
                            rep.id,
                            "ditindak",
                            "Konten melanggar kebijakan, undangan ditangguhkan",
                            true
                          );
                          setFeedback({ ok: res.ok, text: res.message });
                        }}
                        className="gl-btn-destructive text-xs"
                      >
                        Tindak &amp; Tangguhkan Undangan
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const res = adminHandleReport(
                            rep.id,
                            "ditolak",
                            "Laporan tidak terbukti melanggar syarat layanan",
                            false
                          );
                          setFeedback({ ok: res.ok, text: res.message });
                        }}
                        className="gl-btn-ghost text-xs border border-[var(--gl-border-card)]"
                      >
                        Tolak Laporan
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="font-serif-heading text-xl font-bold">
                Semua Undangan &amp; Moderasi Ucapan Tamu
              </h2>
              <div className="space-y-4">
                {invitations.map((inv) => {
                  const invWishes = wishes.filter(
                    (w) => w.invitationId === inv.id
                  );
                  return (
                    <div key={inv.id} className="gl-card p-6 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <strong className="font-serif-heading text-base">
                              {inv.title}
                            </strong>
                            <span className="font-mono-code text-xs text-[var(--gl-primary-text)]">
                              /{inv.slug}
                            </span>
                            <span
                              className={`gl-status-chip ${
                                inv.status === "published"
                                  ? "gl-status-success"
                                  : inv.status === "suspended"
                                  ? "gl-status-error"
                                  : "gl-status-warn"
                              }`}
                            >
                              {inv.status}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--gl-text-secondary)] mt-0.5">
                            Tanggal Acara: {inv.eventDate} — Kunjungan:{" "}
                            {inv.viewsCount}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/${inv.slug}`}
                            className="gl-btn-ghost text-xs border border-[var(--gl-border-card)]"
                          >
                            Lihat Publik
                          </Link>
                          {(
                            [
                              "published",
                              "ended",
                              "suspended",
                            ] as InvitationStatus[]
                          ).map((st) => (
                            <button
                              key={st}
                              type="button"
                              disabled={inv.status === st}
                              onClick={() => {
                                const res = adminSetInvitationStatus(
                                  inv.id,
                                  st,
                                  `Perubahan status ke ${st}`
                                );
                                setFeedback({ ok: res.ok, text: res.message });
                              }}
                              className={
                                st === "suspended"
                                  ? "gl-btn-destructive text-xs"
                                  : "gl-btn-ghost text-xs border border-[var(--gl-border-card)]"
                              }
                            >
                              Set {st}
                            </button>
                          ))}
                        </div>
                      </div>

                      {invWishes.length > 0 && (
                        <div className="pt-2 border-t border-[var(--gl-border-card)]">
                          <span className="block text-xs font-medium text-[var(--gl-text-secondary)] mb-1.5">
                            Ucapan Tamu ({invWishes.length})
                          </span>
                          <div className="divide-y divide-[var(--gl-border-card)]">
                            {invWishes.map((w) => (
                              <div
                                key={w.id}
                                className="flex items-center justify-between gap-2 py-1.5 text-xs"
                              >
                                <span>
                                  <strong>{w.guestName}:</strong>{" "}
                                  {w.message.slice(0, 48)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const res = adminDeleteSpamWish(
                                      w.id,
                                      "Moderasi komentar buku tamu"
                                    );
                                    setFeedback({
                                      ok: res.ok,
                                      text: res.message,
                                    });
                                  }}
                                  className="text-[var(--gl-chip-error-text)] font-medium underline cursor-pointer shrink-0"
                                >
                                  Hapus
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* TAB 4: TEMPLATES & CATEGORIES */}
        {activeTab === "templates" && (
          <div
            id="admin-panel-templates"
            role="tabpanel"
            aria-labelledby="admin-tab-templates"
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif-heading text-xl font-bold">
                  Kelola Tingkat &amp; Status Template
                </h2>
                <span
                  className={`gl-status-chip ${
                    activeFreeTemplatesCount >
                    settings.maxFreeTemplatesWarningLimit
                      ? "gl-status-warn"
                      : "gl-status-success"
                  }`}
                >
                  Template Dasar Aktif: {activeFreeTemplatesCount} /{" "}
                  {settings.maxFreeTemplatesWarningLimit}
                </span>
              </div>

              {activeFreeTemplatesCount >
                settings.maxFreeTemplatesWarningLimit && (
                <div
                  role="alert"
                  className="p-3.5 rounded-lg border border-[var(--gl-chip-warn-border)] bg-[var(--gl-chip-warn-bg)] text-[var(--gl-chip-warn-text)] text-xs font-medium"
                >
                  Jumlah template dasar aktif ({activeFreeTemplatesCount}) melampaui batas rekomendasi {settings.maxFreeTemplatesWarningLimit} template dasar.
                </div>
              )}

              <div className="space-y-3">
                {templates.map((tpl) => (
                  <div key={tpl.id} className="gl-card p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <strong className="font-serif-heading text-base">
                          {tpl.name}
                        </strong>
                        <span className="block text-xs text-[var(--gl-text-secondary)]">
                          {tpl.componentKey} — Kategori: {tpl.categorySlug} —
                          Dipakai: {tpl.usageCount}x
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const res = adminToggleTemplateActive(
                            tpl.id,
                            "Perubahan visibilitas katalog"
                          );
                          setFeedback({ ok: res.ok, text: res.message });
                        }}
                        className="gl-btn-ghost text-xs border border-[var(--gl-border-card)]"
                      >
                        {tpl.isActive ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--gl-border-card)]">
                      <span className="text-xs font-medium text-[var(--gl-text-secondary)]">
                        Tingkat:
                      </span>
                      {(
                        [
                          { val: "free", label: "Dasar (+0 Koin)" },
                          {
                            val: "premium_1",
                            label: `Premium (+${settings.premium1CoinSurcharge} Koin)`,
                          },
                          {
                            val: "premium_2",
                            label: `Premium Plus (+${settings.premium2CoinSurcharge} Koin)`,
                          },
                        ] as const
                      ).map((tierOpt) => (
                        <button
                          key={tierOpt.val}
                          type="button"
                          onClick={() => {
                            const res = adminToggleTemplateTier(
                              tpl.id,
                              tierOpt.val,
                              `Perubahan tingkat template ${tpl.name} ke ${tierOpt.val}`
                            );
                            setFeedback({
                              ok: res.ok,
                              text: res.message,
                              warning: res.warning,
                            });
                          }}
                          data-selected={tpl.tier === tierOpt.val}
                          className="gl-filter-chip text-xs min-h-[36px] py-1"
                        >
                          {tierOpt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 gl-card p-6 space-y-4">
              <h2 className="font-serif-heading text-lg font-bold">
                Daftarkan Template Baru
              </h2>
              <p className="text-xs text-[var(--gl-text-secondary)] leading-relaxed">
                Daftarkan template baru ke katalog dengan menghubungkannya pada komponen desain yang sudah tersedia di aplikasi.
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const res = adminRegisterTemplate(
                    {
                      name: newTplName,
                      categorySlug: newTplCategory,
                      componentKey: newTplComponent,
                      tier: newTplTier,
                      description: newTplDesc,
                    },
                    newTplReason
                  );
                  setFeedback({ ok: res.ok, text: res.message });
                  if (res.ok) {
                    setNewTplName("");
                    setNewTplDesc("");
                  }
                }}
                className="space-y-3 text-xs sm:text-sm"
              >
                <div>
                  <label htmlFor="nt-name" className="block font-medium mb-1">
                    Nama Template Baru
                  </label>
                  <input
                    id="nt-name"
                    type="text"
                    value={newTplName}
                    onChange={(e) => setNewTplName(e.target.value)}
                    placeholder="Contoh: Lembah Pakis Syukuran"
                    className="gl-input text-sm"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="nt-cat" className="block font-medium mb-1">
                    Kategori Acara
                  </label>
                  <select
                    id="nt-cat"
                    value={newTplCategory}
                    onChange={(e) =>
                      setNewTplCategory(
                        e.target.value as InvitationTemplate["categorySlug"]
                      )
                    }
                    className="gl-input text-sm"
                  >
                    {EVENT_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="nt-comp" className="block font-medium mb-1">
                    Komponen Desain
                  </label>
                  <select
                    id="nt-comp"
                    value={newTplComponent}
                    onChange={(e) =>
                      setNewTplComponent(
                        e.target.value as InvitationTemplate["componentKey"]
                      )
                    }
                    className="gl-input font-mono-code text-sm"
                  >
                    {[
                      "botanical-ivory",
                      "forest-serif",
                      "clay-minimal",
                      "sage-garden",
                      "linen-pressed",
                      "terracotta-warm",
                      "olive-classic",
                      "emerald-heirloom",
                      "canopy-atelier",
                      "solstice-grand",
                    ].map((ck) => (
                      <option key={ck} value={ck}>
                        {ck}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="nt-tier" className="block font-medium mb-1">
                    Tingkat Template
                  </label>
                  <select
                    id="nt-tier"
                    value={newTplTier}
                    onChange={(e) =>
                      setNewTplTier(e.target.value as TemplateTier)
                    }
                    className="gl-input text-sm"
                  >
                    <option value="free">Dasar (+0 Koin)</option>
                    <option value="premium_1">
                      Premium (+{settings.premium1CoinSurcharge} Koin)
                    </option>
                    <option value="premium_2">
                      Premium Plus (+{settings.premium2CoinSurcharge} Koin)
                    </option>
                  </select>
                </div>

                <div>
                  <label htmlFor="nt-desc" className="block font-medium mb-1">
                    Deskripsi Singkat
                  </label>
                  <textarea
                    id="nt-desc"
                    rows={2}
                    value={newTplDesc}
                    onChange={(e) => setNewTplDesc(e.target.value)}
                    placeholder="Jelaskan karakter desain template..."
                    className="gl-input text-sm"
                    required
                  />
                </div>

                <button type="submit" className="gl-btn-primary text-xs w-full">
                  Daftarkan ke Katalog
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 5: COIN PACKAGES, ORDERS & REFUNDS */}
        {activeTab === "finance" && (
          <div
            id="admin-panel-finance"
            role="tabpanel"
            aria-labelledby="admin-tab-finance"
            className="space-y-8"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 gl-card p-6 space-y-4">
                <h2 className="font-serif-heading text-lg font-bold">
                  Ubah Paket Koin &amp; Harga
                </h2>
                <p className="text-xs text-[var(--gl-text-secondary)]">
                  Perubahan harga berlaku pada pesanan baru sementara pesanan lama tetap menggunakan harga saat transaksi dibuat.
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!selectedPackage || editPkgPrice == null || editPkgCoins == null) return;
                    const res = adminUpdateCoinPackage(
                      selectedPackage.id,
                      {
                        priceIdr: editPkgPrice,
                        coins: editPkgCoins,
                        isActive: true,
                      },
                      editPkgReason
                    );
                    setFeedback({ ok: res.ok, text: res.message });
                  }}
                  className="space-y-3 text-xs sm:text-sm"
                >
                  <div>
                    <label htmlFor="pkg-sel" className="block font-medium mb-1">
                      Pilih Paket Koin
                    </label>
                    <select
                      id="pkg-sel"
                      value={selectedPackage?.id ?? ""}
                      onChange={(e) => {
                        const id = e.target.value;
                        setEditPkgId(id);
                        setEditPkgPrice(null);
                        setEditPkgCoins(null);
                      }}
                      className="gl-input text-sm"
                    >
                      {coinPackages.map((p) => (
                        <option key={p.id} value={p.id}>
                          Paket {p.name} ({p.coins} Koin — Rp{" "}
                          {p.priceIdr.toLocaleString("id-ID")})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="pkg-coins"
                        className="block font-medium mb-1"
                      >
                        Jumlah Koin
                      </label>
                      <input
                        id="pkg-coins"
                        type="number"
                        min={1}
                        value={editPkgCoins ?? ""}
                        onChange={(e) =>
                          setEditPkgCoins(Number(e.target.value))
                        }
                        className="gl-input font-mono-code text-sm"
                        required
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="pkg-price"
                        className="block font-medium mb-1"
                      >
                        Harga (Rp)
                      </label>
                      <input
                        id="pkg-price"
                        type="number"
                        step={1000}
                        value={editPkgPrice ?? ""}
                        onChange={(e) =>
                          setEditPkgPrice(Number(e.target.value))
                        }
                        className="gl-input font-mono-code text-sm"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="pkg-reason"
                      className="block font-medium mb-1"
                    >
                      Alasan Perubahan Harga
                    </label>
                    <input
                      id="pkg-reason"
                      type="text"
                      value={editPkgReason}
                      onChange={(e) => setEditPkgReason(e.target.value)}
                      className="gl-input text-sm"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="gl-btn-primary text-xs w-full"
                  >
                    Simpan Harga Paket Koin
                  </button>
                </form>
              </div>

              <div className="lg:col-span-7 gl-card p-6 space-y-4">
                <h2 className="font-serif-heading text-lg font-bold">
                  Persetujuan Pengembalian Dana
                </h2>
                <div className="divide-y divide-[var(--gl-border-card)] border-t border-[var(--gl-border-card)]">
                  {refunds.map((ref) => (
                    <div
                      key={ref.id}
                      className="py-3.5 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <strong className="font-mono-code text-sm">
                          {ref.id} — Order: {ref.orderId}
                        </strong>
                        <span
                          className={`gl-status-chip ${
                            ref.status === "diajukan"
                              ? "gl-status-warn"
                              : ref.status === "disetujui"
                              ? "gl-status-success"
                              : "gl-status-error"
                          }`}
                        >
                          {ref.status}
                        </span>
                      </div>
                      <p>
                        Pengguna: <strong>{ref.userEmail}</strong> — Pengurangan:{" "}
                        <strong>-{ref.coinsToDeduct} Koin</strong> (Rp{" "}
                        {ref.amountIdr.toLocaleString("id-ID")})
                      </p>
                      <p className="text-[var(--gl-text-secondary)]">
                        Alasan: {ref.reason}
                      </p>
                      {ref.status === "diajukan" && (
                        <div className="flex gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => {
                              const res = adminProcessRefund(
                                ref.id,
                                true,
                                "Memenuhi syarat 7 hari dan koin belum terpakai"
                              );
                              setFeedback({ ok: res.ok, text: res.message });
                            }}
                            className="gl-btn-secondary text-xs"
                          >
                            Setujui Pengembalian
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const res = adminProcessRefund(
                                ref.id,
                                false,
                                "Ditolak karena tidak memenuhi syarat pengembalian"
                              );
                              setFeedback({ ok: res.ok, text: res.message });
                            }}
                            className="gl-btn-destructive text-xs"
                          >
                            Tolak
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="gl-card p-6 space-y-4">
              <h2 className="font-serif-heading text-lg font-bold">
                Semua Pesanan Pembayaran
              </h2>
              <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[var(--gl-border-card)] text-[var(--gl-text-secondary)]">
                    <th className="py-2.5 pr-3 font-medium">Order ID</th>
                    <th className="py-2.5 px-3 font-medium">
                      Pengguna &amp; Paket
                    </th>
                    <th className="py-2.5 px-3 font-medium">Nominal</th>
                    <th className="py-2.5 px-3 font-medium">Status</th>
                    <th className="py-2.5 pl-3 font-medium">Sinkronisasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--gl-border-card)]">
                  {orders.map((ord) => (
                    <tr key={ord.id}>
                      <td className="py-3 pr-3 font-mono-code font-medium">
                        {ord.id}
                      </td>
                      <td className="py-3 px-3">
                        <strong>{ord.userEmail}</strong>
                        <span className="block text-xs text-[var(--gl-text-secondary)]">
                          {ord.packageName}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono-code">
                        Rp {ord.amountIdr.toLocaleString("id-ID")} (
                        {ord.paymentMethod})
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-semibold">{ord.status}</span> —{" "}
                        <span className="text-xs text-[var(--gl-text-secondary)]">
                          {ord.creditedToLedger
                            ? "Tercatat"
                            : "Belum Tercatat"}
                        </span>
                      </td>
                      <td className="py-3 pl-3">
                        <button
                          type="button"
                          onClick={() => {
                            const res = adminSyncOrderLedger(
                              ord.id,
                              "Sinkronisasi manual pesanan"
                            );
                            setFeedback({ ok: res.ok, text: res.message });
                          }}
                          className="gl-btn-ghost text-xs border border-[var(--gl-border-card)]"
                        >
                          Sinkronkan Koin
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: SYSTEM SETTINGS & AUDIT LOG */}
        {activeTab === "settings_audit" && (
          <div
            id="admin-panel-settings_audit"
            role="tabpanel"
            aria-labelledby="admin-tab-settings_audit"
            className="space-y-8"
          >
            <div className="gl-card p-6 space-y-4">
              <h2 className="font-serif-heading text-xl font-bold">
                Pengaturan Sistem
              </h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const res = adminUpdateSettings(
                    draftSettings,
                    settingsReason
                  );
                  setFeedback({ ok: res.ok, text: res.message });
                }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs sm:text-sm"
              >
                <div>
                  <label htmlFor="st-quota" className="block font-medium mb-1">
                    Kuota Gratis per Akun
                  </label>
                  <input
                    id="st-quota"
                    type="number"
                    min={0}
                    value={draftSettings.defaultFreeQuota}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        defaultFreeQuota: Number(e.target.value),
                      })
                    }
                    className="gl-input font-mono-code text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="st-base" className="block font-medium mb-1">
                    Biaya Koin Undangan Baru
                  </label>
                  <input
                    id="st-base"
                    type="number"
                    min={1}
                    value={draftSettings.baseInvitationCoinCost}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        baseInvitationCoinCost: Number(e.target.value),
                      })
                    }
                    className="gl-input font-mono-code text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="st-days" className="block font-medium mb-1">
                    Masa Aktif Setelah Acara (Hari)
                  </label>
                  <input
                    id="st-days"
                    type="number"
                    min={7}
                    value={draftSettings.activeDaysAfterEvent}
                    onChange={(e) =>
                      setDraftSettings({
                        ...draftSettings,
                        activeDaysAfterEvent: Number(e.target.value),
                      })
                    }
                    className="gl-input font-mono-code text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="st-reason" className="block font-medium mb-1">
                    Alasan Perubahan Pengaturan
                  </label>
                  <input
                    id="st-reason"
                    type="text"
                    value={settingsReason}
                    onChange={(e) => setSettingsReason(e.target.value)}
                    className="gl-input text-sm"
                    required
                  />
                </div>

                <div className="flex flex-col justify-end gap-2">
                  <label className="inline-flex items-center gap-2 cursor-pointer min-h-[40px]">
                    <input
                      type="checkbox"
                      checked={draftSettings.maintenanceMode}
                      onChange={(e) =>
                        setDraftSettings({
                          ...draftSettings,
                          maintenanceMode: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-[var(--gl-primary)]"
                    />
                    <span className="font-medium">
                      Aktifkan Mode Pemeliharaan
                    </span>
                  </label>
                  <button type="submit" className="gl-btn-primary text-xs">
                    Simpan Pengaturan
                  </button>
                </div>
              </form>
            </div>

            <div className="gl-card p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 id="audit-log-title" className="font-serif-heading text-xl font-bold">
                    Jejak Audit Sistem
                  </h2>
                  <p className="text-xs text-[var(--gl-text-secondary)]">
                    Catatan perubahan pengaturan, harga, moderasi, dan penyesuaian koin.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportAuditCsv}
                  className="gl-btn-ghost text-xs border border-[var(--gl-border-card)]"
                >
                  Unduh CSV
                </button>
              </div>
              <div className="overflow-x-auto" role="region" aria-labelledby="audit-log-title" tabIndex={0}>

              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--gl-border-card)] bg-[var(--gl-bg)] text-[var(--gl-text-secondary)]">
                    <th className="py-2.5 px-3 font-medium">ID &amp; Waktu</th>
                    <th className="py-2.5 px-3 font-medium">Pelaku &amp; IP</th>
                    <th className="py-2.5 px-3 font-medium">
                      Aksi &amp; Target
                    </th>
                    <th className="py-2.5 px-3 font-medium">
                      Sebelum → Sesudah
                    </th>
                    <th className="py-2.5 px-3 font-medium">Alasan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--gl-border-card)]">
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-2.5 px-3 font-mono-code">
                        <strong>{log.id}</strong>
                        <span className="block text-[var(--gl-text-muted)]">
                          {log.createdAt.slice(0, 16).replace("T", " ")}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <strong>{log.actorEmail}</strong>
                        <span className="block font-mono-code text-[var(--gl-text-muted)]">
                          {log.actorRole} ({log.ipAddress})
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono-code">
                        <span className="gl-status-chip gl-status-success">
                          {log.action}
                        </span>
                        <span className="block mt-1">{log.target}</span>
                      </td>
                      <td className="py-2.5 px-3 font-mono-code">
                        <span className="text-[var(--gl-text-muted)]">
                          {log.beforeValue}
                        </span>{" "}
                        →{" "}
                        <strong className="text-[var(--gl-primary-text)]">
                          {log.afterValue}
                        </strong>
                      </td>
                      <td className="py-2.5 px-3 text-[var(--gl-text-secondary)]">
                        {log.reason}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </div>
          </div>
        )}
      </UIStateWrapper>
    </div>
  );
}
