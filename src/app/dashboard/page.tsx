"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useInvitme } from "@/context/InvitmeContext";
import { InvitationStatus } from "@/types/invitme";
import { UIStateWrapper } from "@/components/UIStateView";
import { GuestBlastDrawer } from "@/components/GuestBlastDrawer";
import { TemplateThumbnail } from "@/components/TemplateThumbnail";

export default function DashboardPage() {
  const router = useRouter();
  const {
    currentUser,
    invitations,
    templates,
    rsvps,
    wishes,
    getUserCoinBalance,
    getUserFreeQuotaRemaining,
    duplicateInvitation,
    extendInvitation,
    deleteInvitation,
    settings,
  } = useInvitme();

  const [statusFilter, setStatusFilter] = useState<InvitationStatus | "all">(
    "all"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [guestNameForShare, setGuestNameForShare] = useState<
    Record<string, string>
  >({});
  const [feedbackBanner, setFeedbackBanner] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmExtendId, setConfirmExtendId] = useState<string | null>(null);
  const [copiedInvId, setCopiedInvId] = useState<string | null>(null);
  const [selectedInvitationForGuestList, setSelectedInvitationForGuestList] =
    useState<string | null>(null);
  const [blastInvitationId, setBlastInvitationId] = useState<string | null>(
    null
  );
  const [siteOrigin, setSiteOrigin] = useState("https://inviteme.id");

  React.useEffect(() => {
    setSiteOrigin(window.location.origin);
  }, []);

  const userInvitations = useMemo(() => {
    if (!currentUser) return [];
    const q = searchQuery.trim().toLowerCase();
    return invitations.filter((inv) => {
      if (inv.userId !== currentUser.id) return false;
      if (statusFilter !== "all" && inv.status !== statusFilter) return false;
      if (
        q &&
        !inv.title.toLowerCase().includes(q) &&
        !inv.slug.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [currentUser, invitations, statusFilter, searchQuery]);

  if (!currentUser) {
    return (
      <div className="studio-gate max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="gl-card p-8 space-y-4">
          <h1 className="font-serif-heading text-2xl font-bold">
            Masuk untuk Mengelola Undangan
          </h1>
          <p className="text-sm text-[var(--gl-text-secondary)]">
            Silakan masuk ke akun Anda terlebih dahulu untuk melihat daftar undangan dan kehadiran tamu.
          </p>
          <Link href="/login" className="gl-btn-primary text-sm">
            Masuk ke Akun
          </Link>
        </div>
      </div>
    );
  }

  const freeQuotaRemaining = getUserFreeQuotaRemaining(currentUser.id);
  const coinBalance = getUserCoinBalance(currentUser.id);

  const handleCopyShareLink = (slug: string, invId: string) => {
    const guest = (guestNameForShare[invId] || "").trim();
    const relativeUrl = guest
      ? `/${slug}?to=${encodeURIComponent(guest)}`
      : `/${slug}`;
    const fullUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${relativeUrl}`
        : `https://inviteme.id${relativeUrl}`;

    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(fullUrl).catch(() => {});
    }
    setCopiedInvId(invId);
    setTimeout(() => {
      setCopiedInvId((prev) => (prev === invId ? null : prev));
    }, 2500);
    setFeedbackBanner({
      ok: true,
      text: `Tautan undangan disalin: ${fullUrl}`,
    });
  };

  const inspectedInvitation = invitations.find(
    (i) => i.id === selectedInvitationForGuestList
  );
  const inspectedRsvps = rsvps.filter(
    (r) => r.invitationId === selectedInvitationForGuestList
  );
  const inspectedWishes = wishes.filter(
    (w) => w.invitationId === selectedInvitationForGuestList
  );

  return (
    <div className="studio-page dashboard-page max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-12 space-y-8">
      {/* Top Account & Action Header */}
      <div className="studio-heading gl-card p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-[var(--gl-text-secondary)]">
            Dashboard Undangan
          </p>
          <h1 className="font-serif-heading text-2xl sm:text-3xl font-bold text-[var(--gl-text)]">
            Halo, {currentUser.name}
          </h1>
          <p className="text-sm text-[var(--gl-text-secondary)] max-w-xl leading-relaxed">
            {currentUser.role === "super_admin"
              ? "Akun Super Admin memiliki kuota undangan tanpa batas untuk seluruh template gratis maupun premium."
              : freeQuotaRemaining > 0
              ? `Anda memiliki sisa ${freeQuotaRemaining} dari ${settings.defaultFreeQuota} kuota undangan gratis. Kuota hanya digunakan saat undangan diterbitkan.`
              : `Kuota ${settings.defaultFreeQuota} undangan gratis Anda telah digunakan. Undangan berikutnya dapat diterbitkan dengan ${settings.baseInvitationCoinCost} koin untuk template dasar atau tambahan +${settings.premium1CoinSurcharge} koin untuk template premium.`}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-6 shrink-0">
          <div className="studio-balance border-t sm:border-t-0 sm:border-l border-[var(--gl-border-card)] pt-4 sm:pt-0 sm:pl-6 text-xs space-y-1.5 min-w-[180px]">
            <div className="flex items-center justify-between gap-4">
              <span className="text-[var(--gl-text-secondary)]">
                Kuota Gratis
              </span>
              <strong className="font-mono-code text-sm text-[var(--gl-primary-text)]">
                {currentUser.role === "super_admin"
                  ? "Unlimited"
                  : `${freeQuotaRemaining} / ${settings.defaultFreeQuota}`}
              </strong>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[var(--gl-text-secondary)]">
                Saldo Koin
              </span>
              <strong className="font-mono-code text-sm text-[var(--gl-text)]">
                {coinBalance} Koin
              </strong>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link href="/dashboard/coins" className="gl-btn-ghost text-sm px-3.5">
              Beli Koin
            </Link>
            <Link href="/dashboard/new" className="gl-btn-primary text-sm">
              Buat Undangan Baru
            </Link>
          </div>
        </div>
      </div>

      {feedbackBanner && (
        <div
          role="status"
          className={`gl-card p-4 flex items-center justify-between gap-4 text-sm font-medium ${
            feedbackBanner.ok
              ? "bg-[var(--gl-chip-success-bg)] text-[var(--gl-chip-success-text)] border-[var(--gl-chip-success-border)]"
              : "bg-[var(--gl-chip-error-bg)] text-[var(--gl-chip-error-text)] border-[var(--gl-chip-error-border)]"
          }`}
        >
          <span>{feedbackBanner.text}</span>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            className="underline text-xs cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Status Filter & Search Bar */}
      <div className="studio-filters flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { val: "all", label: "Semua" },
              { val: "draft", label: "Draf" },
              { val: "published", label: "Terbit" },
              { val: "ended", label: "Selesai" },
              { val: "suspended", label: "Ditangguhkan" },
            ] as const
          ).map((f) => (
            <button
              key={f.val}
              type="button"
              aria-pressed={statusFilter === f.val}
              onClick={() => setStatusFilter(f.val)}
              data-selected={statusFilter === f.val}
              className="gl-filter-chip"
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="w-full sm:w-56">
            <label htmlFor="dashboard-search" className="sr-only">
              Cari undangan
            </label>
            <input
              id="dashboard-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul atau tautan..."
              className="gl-input text-sm"
            />
          </div>
          <Link
            href="/dashboard/coins#riwayat-ledger"
            className="text-xs font-medium text-[var(--gl-primary-text)] hover:underline underline-offset-4 py-1 shrink-0"
          >
            Riwayat Pemakaian Koin →
          </Link>
        </div>
      </div>

      {/* Invitations List */}
      <UIStateWrapper
        loadingText="Memuat daftar undangan..."
        emptyTitle={
          statusFilter === "all"
            ? "Belum Ada Undangan"
            : "Tidak Ada Undangan pada Filter Ini"
        }
        emptyDescription={
          statusFilter === "all"
            ? "Mulai susun draf undangan baru dari pilihan template yang tersedia."
            : "Belum ada undangan dengan status tersebut. Tampilkan semua undangan untuk melihat daftar lengkap Anda."
        }
        emptyActionLabel={
          statusFilter === "all"
            ? "Pilih Template Undangan"
            : "Tampilkan Semua"
        }
        onEmptyAction={() =>
          statusFilter === "all"
            ? router.push("/dashboard/new")
            : setStatusFilter("all")
        }
        errorTitle="Gagal Memuat Daftar Undangan"
        errorDescription="Terjadi kendala saat mengambil data undangan. Silakan muat ulang tampilan."
        isDataEmpty={userInvitations.length === 0}
      >
        <div className="space-y-6">
          {userInvitations.map((inv) => {
            const tpl =
              templates.find((t) => t.id === inv.templateId) || templates[0];
            const invRsvps = rsvps.filter((r) => r.invitationId === inv.id);
            const invWishes = wishes.filter((w) => w.invitationId === inv.id);
            const totalPax = invRsvps
              .filter((r) => r.attendance === "hadir")
              .reduce((s, r) => s + r.paxCount, 0);

            const guestInput = guestNameForShare[inv.id] || "";
            const shareUrl = `${siteOrigin}/${inv.slug}${
              guestInput.trim()
                ? `?to=${encodeURIComponent(guestInput.trim())}`
                : ""
            }`;
            const waText = `Halo ${
              guestInput.trim() || "Bapak/Ibu/Saudara/i"
            }, kami mengundang Anda ke acara ${
              inv.title
            }. Silakan buka undangan digital kami di: ${shareUrl}`;

            return (
              <div key={inv.id} className="invitation-record gl-card p-6 space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-[var(--gl-border-card)] pb-4">
                  <div className="invitation-identity">
                    <TemplateThumbnail template={tpl} />
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        {inv.status === "published" && (
                          <span className="gl-status-chip gl-status-success">
                            Terbit
                          </span>
                        )}
                        {inv.status === "draft" && (
                          <span className="gl-status-chip gl-status-warn">
                            Draf
                          </span>
                        )}
                        {inv.status === "ended" && (
                          <span className="gl-status-chip gl-status-neutral">
                            Selesai
                          </span>
                        )}
                        {inv.status === "suspended" && (
                          <span className="gl-status-chip gl-status-error">
                            Ditangguhkan
                          </span>
                        )}

                        <span className="font-mono-code text-xs text-[var(--gl-text-secondary)]">
                          /{inv.slug}
                        </span>
                        <span className="text-xs text-[var(--gl-text-muted)]">
                          — {tpl.name}
                        </span>
                      </div>

                      <h2 className="font-serif-heading text-xl font-bold text-[var(--gl-text)]">
                        {inv.title}
                      </h2>

                      <p className="text-xs text-[var(--gl-text-secondary)]">
                        Acara: <strong>{inv.eventDate}</strong> di{" "}
                        {inv.data.venueName}
                        {inv.expiresAt
                          ? ` (Aktif hingga ${inv.expiresAt.slice(0, 10)})`
                          : ""}
                      </p>
                    </div>
                  </div>
                  {/* Card Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Link
                      href={`/editor/${inv.id}`}
                      className="gl-btn-secondary text-xs"
                    >
                      {inv.status === "draft"
                        ? "Buka Editor"
                        : "Edit Undangan"}
                    </Link>

                    <Link
                      href={`/${inv.slug}`}
                      className="gl-btn-ghost text-xs px-3 py-2"
                    >
                      Lihat Halaman Tamu
                    </Link>

                    <button
                      type="button"
                      onClick={() =>
                        setSelectedInvitationForGuestList(
                          selectedInvitationForGuestList === inv.id
                            ? null
                            : inv.id
                        )
                      }
                      className="gl-btn-ghost text-xs px-3 py-2"
                    >
                      Tamu ({invRsvps.length}) &amp; Ucapan ({invWishes.length})
                    </button>

                    {(inv.status === "published" || inv.status === "ended") && (
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmDeleteId(null);
                          setConfirmExtendId(
                            confirmExtendId === inv.id ? null : inv.id
                          );
                        }}
                        className="gl-btn-ghost text-xs px-3 py-2 text-[var(--gl-primary-text)]"
                      >
                        Perpanjang +{settings.extensionMonths} Bulan
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        const copy = duplicateInvitation(inv.id);
                        if (copy) {
                          setFeedbackBanner({
                            ok: true,
                            text: `Undangan "${inv.title}" berhasil diduplikasi sebagai draf baru.`,
                          });
                        }
                      }}
                      className="gl-btn-ghost text-xs px-3 py-2"
                    >
                      Duplikasi
                    </button>

                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(inv.id)}
                      className="gl-btn-ghost text-xs px-2.5 py-2 text-[var(--gl-text-secondary)] hover:text-[var(--gl-chip-error-text)]"
                    >
                      Hapus
                    </button>
                  </div>
                </div>

                {/* Metrics & Personalized WhatsApp Link Row */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  <div className="lg:col-span-5 grid grid-cols-3 divide-x divide-[var(--gl-border-card)] text-xs">
                    <div className="pr-3">
                      <span className="block text-[var(--gl-text-secondary)]">
                        Kunjungan
                      </span>
                      <strong className="font-mono-code text-base text-[var(--gl-text)]">
                        {inv.viewsCount}
                      </strong>
                    </div>
                    <div className="px-3">
                      <span className="block text-[var(--gl-text-secondary)]">
                        Tamu Hadir
                      </span>
                      <strong className="font-mono-code text-base text-[var(--gl-primary-text)]">
                        {totalPax}
                      </strong>
                    </div>
                    <div className="pl-3">
                      <span className="block text-[var(--gl-text-secondary)]">
                        Ucapan
                      </span>
                      <strong className="font-mono-code text-base text-[var(--gl-text)]">
                        {invWishes.length}
                      </strong>
                    </div>
                  </div>

                  {/* Personalized Link Generator */}
                  <div className="lg:col-span-7 border-t lg:border-t-0 lg:border-l border-[var(--gl-border-card)] pt-4 lg:pt-0 lg:pl-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    {inv.status === "published" ? (
                      <>
                        <div className="flex-1 space-y-1">
                          <label
                            htmlFor={`guest-to-${inv.id}`}
                            className="block text-xs font-medium text-[var(--gl-text-secondary)]"
                          >
                            Tautan Nama Tamu (Kepada Yth.)
                          </label>
                          <input
                            id={`guest-to-${inv.id}`}
                            type="text"
                            value={guestInput}
                            onChange={(e) =>
                              setGuestNameForShare((prev) => ({
                                ...prev,
                                [inv.id]: e.target.value,
                              }))
                            }
                            placeholder="Ketik nama tamu, misal: Bpk. Hendra & Keluarga"
                            className="gl-input text-xs py-1.5 min-h-[40px]"
                          />
                          <p className="font-mono-code text-[11px] text-[var(--gl-text-muted)] truncate">
                            /{inv.slug}
                            {guestInput.trim()
                              ? `?to=${encodeURIComponent(guestInput.trim())}`
                              : ""}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 sm:pt-1">
                          <button
                            type="button"
                            onClick={() => handleCopyShareLink(inv.slug, inv.id)}
                            className="gl-btn-ghost text-xs px-3 py-2 border border-[var(--gl-border-card)]"
                          >
                            {copiedInvId === inv.id
                              ? "Tautan Disalin"
                              : "Salin Tautan"}
                          </button>
                          <a
                            href={`https://wa.me/?text=${encodeURIComponent(waText)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="gl-btn-ghost text-xs px-3 py-2 border border-[var(--gl-border-card)] text-[var(--gl-primary-text)]"
                          >
                            Kirim WhatsApp
                          </a>
                          <button
                            type="button"
                            onClick={() => setBlastInvitationId(inv.id)}
                            className="gl-btn-secondary text-xs px-3 py-2"
                          >
                            Kirim Massal WA
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="flex-1 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--gl-text-secondary)]">
                        <span>
                          {inv.status === "draft"
                            ? "Undangan masih berupa draf. Terbitkan di editor untuk mengaktifkan tautan tamu dan kirim via WhatsApp."
                            : "Tautan tamu tidak aktif pada status undangan saat ini."}
                        </span>
                        {inv.status === "draft" && (
                          <Link
                            href={`/editor/${inv.id}`}
                            className="font-semibold text-[var(--gl-primary-text)] hover:underline underline-offset-4"
                          >
                            Lanjutkan di Editor →
                          </Link>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Extend Active Period Confirmation Dialog */}
                {confirmExtendId === inv.id && (
                  <div
                    role="alertdialog"
                    aria-labelledby={`ext-title-${inv.id}`}
                    className="pt-4 border-t border-[var(--gl-border-card)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 text-xs">
                      <strong
                        id={`ext-title-${inv.id}`}
                        className="block text-sm text-[var(--gl-text)]"
                      >
                        Perpanjang Masa Aktif &quot;{inv.title}&quot; (+{settings.extensionMonths} Bulan)?
                      </strong>
                      <p className="text-[var(--gl-text-secondary)]">
                        Tindakan ini akan memotong{" "}
                        <strong className="font-mono-code text-[var(--gl-primary-text)]">
                          {settings.extensionCoinCost} koin
                        </strong>{" "}
                        dari saldo koin Anda ({coinBalance} koin tersedia).
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setConfirmExtendId(null)}
                        className="gl-btn-ghost text-xs"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const res = extendInvitation(inv.id);
                          setConfirmExtendId(null);
                          setFeedbackBanner({ ok: res.ok, text: res.message });
                        }}
                        className="gl-btn-secondary text-xs"
                      >
                        Ya, Perpanjang ({settings.extensionCoinCost} Koin)
                      </button>
                    </div>
                  </div>
                )}

                {/* Expandable RSVP & Wishes Inspector */}
                {selectedInvitationForGuestList === inv.id &&
                  inspectedInvitation && (
                    <div className="pt-4 border-t border-[var(--gl-border-card)] grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <h3 className="font-serif-heading text-sm font-bold">
                          Konfirmasi Kehadiran ({inspectedRsvps.length})
                        </h3>
                        {inspectedRsvps.length === 0 ? (
                          <p className="text-xs text-[var(--gl-text-muted)]">
                            Belum ada tamu yang mengisi konfirmasi kehadiran.
                          </p>
                        ) : (
                          <ul className="divide-y divide-[var(--gl-border-card)] text-xs">
                            {inspectedRsvps.map((r) => (
                              <li
                                key={r.id}
                                className="flex items-center justify-between py-2"
                              >
                                <span>{r.guestName}</span>
                                <span className="font-medium text-[var(--gl-text-secondary)]">
                                  {r.attendance === "hadir"
                                    ? `Hadir (${r.paxCount} org)`
                                    : r.attendance === "tidak_hadir"
                                    ? "Berhalangan"
                                    : "Masih Ragu"}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="space-y-2">
                        <h3 className="font-serif-heading text-sm font-bold">
                          Ucapan Tamu ({inspectedWishes.length})
                        </h3>
                        {inspectedWishes.length === 0 ? (
                          <p className="text-xs text-[var(--gl-text-muted)]">
                            Belum ada ucapan dari tamu undangan.
                          </p>
                        ) : (
                          <ul className="divide-y divide-[var(--gl-border-card)] text-xs">
                            {inspectedWishes.map((w) => (
                              <li key={w.id} className="py-2 space-y-0.5">
                                <strong className="block">{w.guestName}</strong>
                                <span className="text-[var(--gl-text-secondary)]">
                                  {w.message}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  )}

                {/* Delete Confirmation Dialog */}
                {confirmDeleteId === inv.id && (
                  <div
                    role="alertdialog"
                    aria-labelledby={`del-title-${inv.id}`}
                    className="pt-4 border-t border-[var(--gl-chip-error-border)] text-[var(--gl-chip-error-text)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 text-xs">
                      <strong
                        id={`del-title-${inv.id}`}
                        className="block text-sm"
                      >
                        Hapus Undangan &quot;{inv.title}&quot;?
                      </strong>
                      <p>
                        Menghapus undangan yang sudah diterbitkan tidak mengembalikan kuota gratis maupun koin yang telah digunakan.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="gl-btn-ghost text-xs"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const res = deleteInvitation(inv.id);
                          setConfirmDeleteId(null);
                          setFeedbackBanner({ ok: res.ok, text: res.message });
                        }}
                        className="gl-btn-destructive text-xs"
                      >
                        Ya, Hapus
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </UIStateWrapper>

      {blastInvitationId && (() => {
        const target = invitations.find((i) => i.id === blastInvitationId);
        if (!target) return null;
        return (
          <GuestBlastDrawer
            invitationId={target.id}
            invitationTitle={target.title}
            invitationSlug={target.slug}
            onClose={() => setBlastInvitationId(null)}
          />
        );
      })()}
    </div>
  );
}
