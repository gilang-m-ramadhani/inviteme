"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useInvitme } from "@/context/InvitmeContext";
import { InvitationStatus } from "@/types/invitme";
import { UIStateWrapper } from "@/components/UIStateView";
import { GuestBlastDrawer } from "@/components/GuestBlastDrawer";
import styles from "./Dashboard.module.css";
import { TemplateThumbnail } from "@/components/TemplateThumbnail";

function formatDateIndonesian(dateInput?: string | null): string {
  if (!dateInput) return "Tanggal belum diatur";
  const normalized = dateInput.length === 10 ? `${dateInput}T00:00:00` : dateInput;
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return dateInput;
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function splitSlugForDisplay(slug: string): { prefix: string; suffix: string } {
  const clean = slug.trim();
  if (clean.length <= 14) {
    return { prefix: "/", suffix: clean };
  }
  const parts = clean.split("-");
  if (parts.length >= 2) {
    // Keep the trailing distinguishing tokens (up to ~16 chars, e.g. "-bogor-pagi" or "-surabaya-malam")
    let suffix = parts[parts.length - 1];
    let idx = parts.length - 2;
    while (idx > 0 && suffix.length + parts[idx].length + 1 <= 16) {
      suffix = `${parts[idx]}-${suffix}`;
      idx -= 1;
    }
    const prefixBody = parts.slice(0, idx + 1).join("-");
    return {
      prefix: `/${prefixBody}-`,
      suffix,
    };
  }
  const splitAt = Math.max(0, clean.length - 12);
  return {
    prefix: `/${clean.slice(0, splitAt)}`,
    suffix: clean.slice(splitAt),
  };
}

const STATUS_META: Record<
  InvitationStatus,
  { label: string; chipClass: string }
> = {
  published: { label: "Terbit", chipClass: "gl-status-chip gl-status-success" },
  draft: { label: "Draf", chipClass: "gl-status-chip gl-status-warn" },
  ended: { label: "Selesai", chipClass: "gl-status-chip gl-status-neutral" },
  archived: { label: "Diarsipkan", chipClass: "gl-status-chip gl-status-neutral" },
  suspended: { label: "Ditangguhkan", chipClass: "gl-status-chip gl-status-error" },
};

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
  const [openShareId, setOpenShareId] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [copiedInvId, setCopiedInvId] = useState<string | null>(null);
  const [selectedInvitationForGuestList, setSelectedInvitationForGuestList] =
    useState<string | null>(null);
  const [blastInvitationId, setBlastInvitationId] = useState<string | null>(
    null
  );
  const [siteOrigin, setSiteOrigin] = useState("https://inviteme.id");

  const menuTriggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const menuContainerRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    setSiteOrigin(window.location.origin);
  }, []);

  // Close open "Opsi lainnya" menu on outside click or Escape, restoring focus to trigger on Escape
  useEffect(() => {
    if (!openMenuId) return;
    const activeId = openMenuId;

    const firstItem = menuContainerRefs.current[activeId]?.querySelector<HTMLButtonElement>(
      '[role="menuitem"]'
    );
    firstItem?.focus();

    const handlePointerDown = (event: MouseEvent) => {
      const wrap = menuContainerRefs.current[activeId];
      if (wrap && !wrap.contains(event.target as Node)) {
        setOpenMenuId(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpenMenuId(null);
        menuTriggerRefs.current[activeId]?.focus();
        return;
      }

      const wrap = menuContainerRefs.current[activeId];
      if (!wrap) return;
      const items = Array.from(
        wrap.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')
      );
      if (items.length === 0) return;

      const currentIdx = items.indexOf(
        document.activeElement as HTMLButtonElement
      );
      if (event.key === "ArrowDown") {
        event.preventDefault();
        items[(currentIdx + 1) % items.length]?.focus();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        items[(currentIdx - 1 + items.length) % items.length]?.focus();
      } else if (event.key === "Home") {
        event.preventDefault();
        items[0]?.focus();
      } else if (event.key === "End") {
        event.preventDefault();
        items[items.length - 1]?.focus();
      } else if (event.key === "Tab") {
        setOpenMenuId(null);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openMenuId]);

  const ownInvitations = useMemo(() => {
    if (!currentUser) return [];
    return invitations.filter((inv) => inv.userId === currentUser.id);
  }, [currentUser, invitations]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: ownInvitations.length,
      draft: 0,
      published: 0,
      ended: 0,
      suspended: 0,
    };
    for (const inv of ownInvitations) {
      if (counts[inv.status] !== undefined) {
        counts[inv.status] += 1;
      }
    }
    return counts;
  }, [ownInvitations]);

  const userInvitations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ownInvitations.filter((inv) => {
      if (statusFilter !== "all" && inv.status !== statusFilter) return false;
      if (q) {
        const tplName = (
          templates.find((t) => t.id === inv.templateId)?.name || ""
        ).toLowerCase();
        const venue = (inv.data.venueName || "").toLowerCase();
        const matches =
          inv.title.toLowerCase().includes(q) ||
          inv.slug.toLowerCase().includes(q) ||
          tplName.includes(q) ||
          venue.includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [ownInvitations, templates, statusFilter, searchQuery]);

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
  const filtering = statusFilter !== "all" || Boolean(searchQuery.trim());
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

  return (
    <div
      data-filtering={filtering}
      className={`${styles.dashboard} studio-page dashboard-page max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-12 space-y-8`}
    >
      <header className={styles.overview}>
        <div className={styles.welcome}>
          <h1>Halo, {currentUser.name}</h1>
          <p>
            {currentUser.role === "super_admin"
              ? "Anda dapat menerbitkan undangan tanpa batas dengan semua template."
              : "Kelola draf, bagikan undangan, dan pantau kehadiran tamu dari sini."}
          </p>
          <Link href="/dashboard/new" className="gl-btn-primary">
            Buat undangan baru
          </Link>
        </div>
        <aside className={styles.wallet} aria-label="Kuota dan saldo">
          <dl>
            <div>
              <dt>Kuota gratis</dt>
              <dd>
                {currentUser.role === "super_admin"
                  ? "Tanpa batas"
                  : `${freeQuotaRemaining} / ${settings.defaultFreeQuota}`}
              </dd>
            </div>
            <div>
              <dt>Saldo koin</dt>
              <dd>
                {coinBalance} <small>koin</small>
              </dd>
            </div>
          </dl>
          <div className={styles.walletLinks}>
            <Link href="/dashboard/coins">Beli koin</Link>
            <Link href="/dashboard/coins#riwayat-ledger">
              Riwayat pemakaian <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </aside>
      </header>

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
            className="underline text-xs cursor-pointer min-h-[44px] px-2"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Status Filter & Search Bar */}
      <section aria-labelledby="my-invitations-heading">
        <div className={styles.library}>
          <div className={styles.libraryHeading}>
            <h2 id="my-invitations-heading">Undangan saya</h2>
            <span className={styles.libraryCount}>
              {userInvitations.length} undangan
            </span>
          </div>
          <div className={styles.search}>
            <label htmlFor="dashboard-search" className="sr-only">
              Cari undangan berdasarkan judul, template, atau tautan
            </label>
            <input
              id="dashboard-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul, template, atau tautan…"
              className="gl-input text-sm"
            />
          </div>
          <div
            className={styles.filters}
            role="group"
            aria-label="Filter status undangan"
          >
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
                className={styles.filterBtn}
              >
                <span>{f.label}</span>
                <span className={styles.filterCount}>
                  {statusCounts[f.val] ?? 0}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Invitations List */}
        <UIStateWrapper
          loadingText="Memuat daftar undangan..."
          emptyTitle={
            filtering
              ? "Undangan tidak ditemukan"
              : "Buat undangan pertama Anda"
          }
          emptyDescription={
            filtering
              ? "Coba kata kunci lain atau tampilkan kembali semua undangan."
              : "Pilih desain yang Anda suka, lalu tambahkan nama, tanggal, dan tempat acara."
          }
          emptyActionLabel={
            filtering ? "Hapus filter dan pencarian" : "Jelajahi template"
          }
          onEmptyAction={() => {
            if (filtering) {
              setStatusFilter("all");
              setSearchQuery("");
            } else {
              router.push("/dashboard/new");
            }
          }}
          errorTitle="Gagal Memuat Daftar Undangan"
          errorDescription="Terjadi kendala saat mengambil data undangan. Silakan muat ulang tampilan."
          isDataEmpty={userInvitations.length === 0}
        >
          <div className={styles.list}>
            {userInvitations.map((inv) => {
              const tpl =
                templates.find((t) => t.id === inv.templateId) || templates[0];
              const invRsvps = rsvps.filter((r) => r.invitationId === inv.id);
              const invWishes = wishes.filter((w) => w.invitationId === inv.id);
              const totalPax = invRsvps
                .filter((r) => r.attendance === "hadir")
                .reduce((s, r) => s + r.paxCount, 0);

              const statusInfo = STATUS_META[inv.status] || STATUS_META.draft;
              const slugParts = splitSlugForDisplay(inv.slug);
              const formattedEventDate = formatDateIndonesian(inv.eventDate);
              const venueName = inv.data.venueName?.trim();
              const formattedExpiry = inv.expiresAt
                ? formatDateIndonesian(inv.expiresAt)
                : null;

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

              const isMenuOpen = openMenuId === inv.id;
              const isShareOpen = openShareId === inv.id;
              const isGuestListOpen =
                selectedInvitationForGuestList === inv.id;
              const menuId = `inv-options-menu-${inv.id}`;

              return (
                <article
                  key={inv.id}
                  data-invitation-id={inv.id}
                  data-status={inv.status}
                  className={`invitation-record ${styles.card}`}
                >
                  <div className={styles.cardMain}>
                    {/* 1. Authentic Template Cover + Title + Status + Template/Slug + Date/Venue */}
                    <div className={styles.identity}>
                      <div className={styles.coverWrap}>
                        <TemplateThumbnail template={tpl} />
                      </div>
                      <div className={styles.meta}>
                        <div className={styles.titleRow}>
                          <h3 className={styles.title}>{inv.title}</h3>
                          <span
                            className={`${statusInfo.chipClass} ${styles.statusBadge}`}
                          >
                            {statusInfo.label}
                          </span>
                        </div>

                        <div className={styles.distinguishRow}>
                          <span className={styles.templateName}>
                            {tpl.name}
                          </span>
                          <span className={styles.dotSep} aria-hidden="true">
                            ·
                          </span>
                          <span
                            className={styles.slugBadge}
                            title={`/${inv.slug}`}
                          >
                            <span className={styles.slugPrefix}>
                              {slugParts.prefix}
                            </span>
                            <span className={styles.slugSuffix}>
                              {slugParts.suffix}
                            </span>
                          </span>
                        </div>

                        <p className={styles.scheduleRow}>
                          <span className={styles.scheduleDate}>
                            {formattedEventDate}
                          </span>
                          {venueName ? ` · ${venueName}` : ""}
                          {inv.status === "published" && formattedExpiry
                            ? ` · Aktif s.d. ${formattedExpiry}`
                            : ""}
                        </p>
                      </div>
                    </div>

                    {/* 2. Simplified Card Actions */}
                    <div className={styles.actions}>
                      <Link
                        href={`/editor/${inv.id}`}
                        className={`gl-btn-secondary ${styles.actionBtn}`}
                      >
                        Buka editor
                      </Link>

                      <Link
                        href={`/${inv.slug}`}
                        className={`gl-btn-ghost ${styles.actionBtn}`}
                      >
                        {inv.status === "draft"
                          ? "Pratinjau"
                          : "Lihat undangan"}
                      </Link>

                      {inv.status === "published" && (
                        <button
                          type="button"
                          aria-expanded={isShareOpen}
                          onClick={() => {
                            setOpenMenuId(null);
                            setOpenShareId(isShareOpen ? null : inv.id);
                          }}
                          className={styles.inlineActionBtn}
                        >
                          Bagikan
                        </button>
                      )}

                      {inv.status === "ended" && (
                        <button
                          type="button"
                          onClick={() => {
                            setOpenMenuId(null);
                            setConfirmDeleteId(null);
                            setConfirmExtendId(
                              confirmExtendId === inv.id ? null : inv.id
                            );
                          }}
                          className={styles.inlineActionBtn}
                        >
                          Perpanjang
                        </button>
                      )}

                      {/* Opsi lainnya Menu (Duplikasi, Perpanjang, Hapus) */}
                      <div
                        className={styles.menuWrap}
                        ref={(el) => {
                          menuContainerRefs.current[inv.id] = el;
                        }}
                      >
                        <button
                          ref={(el) => {
                            menuTriggerRefs.current[inv.id] = el;
                          }}
                          type="button"
                          aria-haspopup="menu"
                          aria-expanded={isMenuOpen}
                          aria-controls={isMenuOpen ? menuId : undefined}
                          onClick={() =>
                            setOpenMenuId(isMenuOpen ? null : inv.id)
                          }
                          onKeyDown={(e) => {
                            if (e.key === "ArrowDown" && !isMenuOpen) {
                              e.preventDefault();
                              setOpenMenuId(inv.id);
                            }
                          }}
                          className={styles.menuTrigger}
                        >
                          <span>Opsi lainnya</span>
                          <span aria-hidden="true">▾</span>
                        </button>

                        {isMenuOpen && (
                          <div
                            id={menuId}
                            role="menu"
                            aria-label={`Opsi lainnya untuk ${inv.title}`}
                            className={styles.menuList}
                          >
                            {(inv.status === "published" ||
                              inv.status === "ended") && (
                              <button
                                type="button"
                                role="menuitem"
                                className={styles.menuItem}
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setConfirmDeleteId(null);
                                  setConfirmExtendId(
                                    confirmExtendId === inv.id ? null : inv.id
                                  );
                                }}
                              >
                                Perpanjang +{settings.extensionMonths} bulan
                              </button>
                            )}

                            <button
                              type="button"
                              role="menuitem"
                              className={styles.menuItem}
                              onClick={() => {
                                setOpenMenuId(null);
                                const copy = duplicateInvitation(inv.id);
                                if (copy) {
                                  setFeedbackBanner({
                                    ok: true,
                                    text: `Undangan "${inv.title}" berhasil diduplikasi sebagai draf baru.`,
                                  });
                                }
                              }}
                            >
                              Duplikasi
                            </button>

                            <hr className={styles.menuDivider} />

                            <button
                              type="button"
                              role="menuitem"
                              className={`${styles.menuItem} ${styles.menuItemDanger}`}
                              onClick={() => {
                                setOpenMenuId(null);
                                setConfirmExtendId(null);
                                setConfirmDeleteId(inv.id);
                              }}
                            >
                              Hapus undangan
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 3. Status-Tailored Footer Row */}
                  <div className={styles.statusRow}>
                    {inv.status === "draft" && (
                      <p className={styles.draftNote}>Belum diterbitkan</p>
                    )}

                    {inv.status === "published" && (
                      <>
                        <p className={styles.statsLine}>
                          <span className={styles.statItem}>
                            <strong className={styles.statValue}>
                              {inv.viewsCount.toLocaleString("id-ID")}
                            </strong>{" "}
                            kunjungan
                          </span>
                          <span className={styles.dotSep} aria-hidden="true">
                            ·
                          </span>
                          <span className={styles.statItem}>
                            <strong
                              className={`${styles.statValue} ${styles.statValueAccent}`}
                            >
                              {totalPax.toLocaleString("id-ID")}
                            </strong>{" "}
                            tamu hadir
                          </span>
                          <span className={styles.dotSep} aria-hidden="true">
                            ·
                          </span>
                          <span className={styles.statItem}>
                            <strong className={styles.statValue}>
                              {invWishes.length.toLocaleString("id-ID")}
                            </strong>{" "}
                            ucapan
                          </span>
                        </p>

                        <div className={styles.statsActions}>
                          <button
                            type="button"
                            aria-expanded={isGuestListOpen}
                            onClick={() =>
                              setSelectedInvitationForGuestList(
                                isGuestListOpen ? null : inv.id
                              )
                            }
                            className={styles.inlineActionBtn}
                          >
                            Daftar tamu &amp; ucapan
                          </button>
                        </div>
                      </>
                    )}

                    {inv.status === "ended" && (
                      <>
                        <p className={styles.statsLine}>
                          <span>Masa aktif berakhir</span>
                          <span className={styles.dotSep} aria-hidden="true">
                            ·
                          </span>
                          <span className={styles.statItem}>
                            <strong className={styles.statValue}>
                              {inv.viewsCount.toLocaleString("id-ID")}
                            </strong>{" "}
                            kunjungan
                          </span>
                          <span className={styles.dotSep} aria-hidden="true">
                            ·
                          </span>
                          <span className={styles.statItem}>
                            <strong className={styles.statValue}>
                              {totalPax.toLocaleString("id-ID")}
                            </strong>{" "}
                            tamu hadir
                          </span>
                          <span className={styles.dotSep} aria-hidden="true">
                            ·
                          </span>
                          <span className={styles.statItem}>
                            <strong className={styles.statValue}>
                              {invWishes.length.toLocaleString("id-ID")}
                            </strong>{" "}
                            ucapan
                          </span>
                        </p>

                        <div className={styles.statsActions}>
                          <button
                            type="button"
                            aria-expanded={isGuestListOpen}
                            onClick={() =>
                              setSelectedInvitationForGuestList(
                                isGuestListOpen ? null : inv.id
                              )
                            }
                            className={styles.inlineActionBtn}
                          >
                            Daftar tamu &amp; ucapan
                          </button>
                        </div>
                      </>
                    )}

                    {inv.status === "suspended" && (
                      <p className={styles.suspendedNote}>
                        Undangan ditangguhkan sementara. Tautan tamu tidak aktif sampai peninjauan selesai.
                      </p>
                    )}

                    {inv.status === "archived" && (
                      <p className={styles.draftNote}>
                        Undangan telah diarsipkan.
                      </p>
                    )}
                  </div>

                  {/* Share Panel (Published Invitations) */}
                  {inv.status === "published" && isShareOpen && (
                    <div className={styles.panel}>
                      <div className={styles.shareRow}>
                        <div className={styles.shareInputWrap}>
                          <label
                            htmlFor={`guest-to-${inv.id}`}
                            className="block text-xs font-semibold text-[var(--gl-text)]"
                          >
                            Tautan nama tamu (Kepada Yth.)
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
                            className="gl-input text-sm"
                          />
                          <p className={styles.sharePreviewUrl}>
                            /{inv.slug}
                            {guestInput.trim()
                              ? `?to=${encodeURIComponent(guestInput.trim())}`
                              : ""}
                          </p>
                        </div>

                        <div className={styles.shareButtons}>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyShareLink(inv.slug, inv.id)
                            }
                            className={styles.inlineActionBtn}
                          >
                            {copiedInvId === inv.id
                              ? "Tautan disalin"
                              : "Salin tautan"}
                          </button>
                          <a
                            href={`https://wa.me/?text=${encodeURIComponent(
                              waText
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.inlineActionBtn}
                          >
                            Kirim WhatsApp
                          </a>
                          <button
                            type="button"
                            onClick={() => setBlastInvitationId(inv.id)}
                            className={styles.inlineActionBtn}
                          >
                            Kirim massal WA
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Extend Active Period Confirmation Dialog */}
                  {confirmExtendId === inv.id && (
                    <div
                      role="alertdialog"
                      aria-labelledby={`ext-title-${inv.id}`}
                      className={styles.confirmBox}
                    >
                      <div className={styles.confirmText}>
                        <strong id={`ext-title-${inv.id}`}>
                          Perpanjang masa aktif &quot;{inv.title}&quot; (+
                          {settings.extensionMonths} bulan)?
                        </strong>
                        <p>
                          Tindakan ini akan memotong{" "}
                          <strong className="font-mono-code text-[var(--gl-primary-text)]">
                            {currentUser.role === "super_admin"
                              ? "0 koin"
                              : `${settings.extensionCoinCost} koin`}
                          </strong>{" "}
                          dari saldo Anda ({coinBalance} koin tersedia).
                        </p>
                      </div>
                      <div className={styles.confirmActions}>
                        <button
                          type="button"
                          onClick={() => setConfirmExtendId(null)}
                          className={`gl-btn-ghost ${styles.actionBtn}`}
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const res = extendInvitation(inv.id);
                            setConfirmExtendId(null);
                            setFeedbackBanner({
                              ok: res.ok,
                              text: res.message,
                            });
                          }}
                          className={`gl-btn-secondary ${styles.actionBtn}`}
                        >
                          Ya, perpanjang
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Expandable RSVP & Wishes Inspector (accessible even when 0 data) */}
                  {isGuestListOpen && (
                    <div className={styles.panel}>
                      <div className={styles.inspectorGrid}>
                        <div className={styles.inspectorBox}>
                          <h4>Konfirmasi kehadiran ({invRsvps.length})</h4>
                          {invRsvps.length === 0 ? (
                            <p className={styles.inspectorEmpty}>
                              Belum ada tamu yang mengisi konfirmasi kehadiran.
                            </p>
                          ) : (
                            <ul className={styles.inspectorList}>
                              {invRsvps.map((r) => (
                                <li key={r.id} className={styles.rsvpRow}>
                                  <span>{r.guestName}</span>
                                  <span className="font-medium text-[var(--gl-text-secondary)]">
                                    {r.attendance === "hadir"
                                      ? `Hadir (${r.paxCount} org)`
                                      : r.attendance === "tidak_hadir"
                                      ? "Berhalangan"
                                      : "Masih ragu"}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>

                        <div className={styles.inspectorBox}>
                          <h4>Ucapan tamu ({invWishes.length})</h4>
                          {invWishes.length === 0 ? (
                            <p className={styles.inspectorEmpty}>
                              Belum ada ucapan dari tamu undangan.
                            </p>
                          ) : (
                            <ul className={styles.inspectorList}>
                              {invWishes.map((w) => (
                                <li key={w.id}>
                                  <strong className="block">
                                    {w.guestName}
                                  </strong>
                                  <span className="text-[var(--gl-text-secondary)]">
                                    {w.message}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Delete Confirmation Dialog */}
                  {confirmDeleteId === inv.id && (
                    <div
                      role="alertdialog"
                      aria-labelledby={`del-title-${inv.id}`}
                      className={`${styles.confirmBox} ${styles.confirmBoxDanger}`}
                    >
                      <div className={styles.confirmText}>
                        <strong id={`del-title-${inv.id}`}>
                          Hapus undangan &quot;{inv.title}&quot;?
                        </strong>
                        <p>
                          Menghapus undangan yang sudah diterbitkan tidak mengembalikan kuota gratis maupun koin yang telah digunakan.
                        </p>
                      </div>
                      <div className={styles.confirmActions}>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className={`gl-btn-ghost ${styles.actionBtn}`}
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const res = deleteInvitation(inv.id);
                            setConfirmDeleteId(null);
                            setFeedbackBanner({
                              ok: res.ok,
                              text: res.message,
                            });
                          }}
                          className={`gl-btn-destructive ${styles.actionBtn}`}
                        >
                          Ya, hapus
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </UIStateWrapper>
      </section>

      {blastInvitationId &&
        (() => {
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
