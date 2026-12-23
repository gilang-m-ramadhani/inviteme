"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useInvitme } from "@/context/InvitmeContext";
import { InvitationPreviewCard } from "@/components/InvitationPreviewCard";
import { apiClient } from "@/lib/api-client";
import {
  Invitation,
  InvitationTemplate,
  RSVPItem,
  WishItem,
} from "@/types/invitme";

export interface ServerPublicInvitationPayload {
  invitation: Invitation;
  template: InvitationTemplate;
  rsvps: RSVPItem[];
  wishes: WishItem[];
}

interface PublicInvitationClientProps {
  slug: string;
  serverData: ServerPublicInvitationPayload | null;
}

export function PublicInvitationClient({
  slug,
  serverData,
}: PublicInvitationClientProps) {
  const searchParams = useSearchParams();
  const guestTo = searchParams.get("to") || undefined;

  const {
    currentUser,
    invitations,
    templates,
    rsvps,
    wishes,
    submitGuestRsvp,
    submitGuestWish,
    submitContentReport,
  } = useInvitme();

  const [showOgPreview, setShowOgPreview] = useState(false);
  const [liveRsvps, setLiveRsvps] = useState<RSVPItem[]>(
    serverData?.rsvps || []
  );
  const [liveWishes, setLiveWishes] = useState<WishItem[]>(
    serverData?.wishes || []
  );

  // Server data takes precedence for published invitations (works in Incognito / other devices).
  // Context fallback handles newly-created local drafts owned by the current user.
  const contextInvitation = invitations.find((i) => i.slug === slug) || null;
  const matchedInvitation = serverData?.invitation || contextInvitation;
  const matchedTemplate =
    serverData?.template ||
    (matchedInvitation
      ? templates.find((t) => t.id === matchedInvitation.templateId) ||
        templates[0]
      : templates.find((t) => t.slug === slug) || null);

  const activeInvitationId = matchedInvitation ? matchedInvitation.id : null;

  useEffect(() => {
    if (activeInvitationId) {
      apiClient.public.recordView(activeInvitationId).catch(() => {});
    }
  }, [activeInvitationId]);

  if (!matchedInvitation && !matchedTemplate) {
    return (
      <div className="studio-gate max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="gl-card p-8 space-y-4">
          <p className="text-xs font-medium text-[var(--gl-text-secondary)]">
            Undangan Tidak Ditemukan
          </p>
          <h1 className="font-serif-heading text-2xl font-bold">
            Halaman /{slug} Belum Tersedia
          </h1>
          <p className="text-sm text-[var(--gl-text-secondary)] max-w-md mx-auto leading-relaxed">
            Pastikan penulisan tautan undangan sudah benar, atau lihat salah satu contoh undangan di bawah ini.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/rina-adhi?to=Bpk.+Hendra+Wijaya"
              className="gl-btn-primary text-sm"
            >
              Lihat Contoh Undangan Pernikahan
            </Link>
            <Link href="/" className="gl-btn-ghost text-sm">
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const activeTemplate = matchedTemplate || templates[0];
  const activeData = matchedInvitation
    ? matchedInvitation.data
    : activeTemplate.defaultData;
  const activeStatus = matchedInvitation
    ? matchedInvitation.status
    : "published";
  const isOwner = Boolean(
    matchedInvitation &&
      currentUser &&
      matchedInvitation.userId === currentUser.id
  );
  const isTemplatePreview = !matchedInvitation;

  // Draft access guard: only the owner or super_admin may preview a draft slug
  if (
    matchedInvitation &&
    matchedInvitation.status === "draft" &&
    !isOwner &&
    currentUser?.role !== "super_admin"
  ) {
    return (
      <div className="studio-gate max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="gl-card p-8 space-y-4">
          <p className="text-xs font-medium text-[var(--gl-text-secondary)]">
            Undangan Belum Diterbitkan
          </p>
          <h1 className="font-serif-heading text-2xl font-bold">
            Undangan /{slug} Masih Berupa Draf
          </h1>
          <p className="text-sm text-[var(--gl-text-secondary)] max-w-md mx-auto leading-relaxed">
            Pemilik undangan sedang menyusun detail acara. Silakan cek kembali setelah undangan diterbitkan.
          </p>
          <div className="pt-2">
            <Link href="/" className="gl-btn-primary text-sm">
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const mergedRsvps = serverData
    ? liveRsvps
    : activeInvitationId
    ? rsvps.filter((r) => r.invitationId === activeInvitationId)
    : [];
  const mergedWishes = serverData
    ? liveWishes
    : activeInvitationId
    ? wishes.filter((w) => w.invitationId === activeInvitationId)
    : [];

  return (
    <div data-template-preview={isTemplatePreview} className="guest-page max-w-4xl mx-auto px-4 sm:px-6 py-6 md:py-12 space-y-6">
      <h1 className="sr-only">{activeData.eventTitle}</h1>

      {(isOwner || isTemplatePreview) && (
        <div className="guest-toolbar gl-card p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="gl-status-chip gl-status-success">
              {isTemplatePreview ? "Pratinjau Template" : "Mode Pemilik"}
            </span>
            {isTemplatePreview && <h2 className="template-preview-name">{activeTemplate.name}</h2>}
            <span className="text-[var(--gl-text-secondary)]">
              Kepada: <strong>{guestTo ? guestTo : "Tamu Undangan"}</strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-expanded={showOgPreview}
              onClick={() => setShowOgPreview((prev) => !prev)}
              className="gl-btn-ghost text-xs py-1.5 px-3 min-h-[44px]"
            >
              {showOgPreview
                ? "Tutup Pratinjau WhatsApp"
                : "Pratinjau Tautan WhatsApp"}
            </button>
            {isOwner && matchedInvitation ? (
              <Link
                href={`/editor/${matchedInvitation.id}`}
                className="gl-btn-ghost text-xs py-1.5 px-3 min-h-[44px]"
              >
                Edit Undangan
              </Link>
            ) : (
              <Link
                href="/#katalog-template"
                className="gl-btn-ghost text-xs py-1.5 px-3 min-h-[44px]"
              >
                Kembali ke Katalog
              </Link>
            )}
          </div>
        </div>
      )}

      {showOgPreview && (isOwner || isTemplatePreview) && (
        <div className="gl-card p-4 space-y-2">
          <p className="text-xs font-medium text-[var(--gl-text-secondary)]">
            Pratinjau Tautan Saat Dibagikan di WhatsApp
          </p>
          <div className="pt-2 border-t border-[var(--gl-border-card)] max-w-md space-y-1">
            <span className="font-mono-code text-[11px] text-[var(--gl-text-muted)]">
              inviteme.id/{slug}
            </span>
            <p className="font-serif-heading text-sm font-bold text-[var(--gl-text)]">
              {activeData.eventTitle}
            </p>
            <p className="text-xs text-[var(--gl-text-secondary)]">
              {activeData.eventDate} · {activeData.venueName}. Buka tautan untuk melihat susunan acara dan mengisi konfirmasi kehadiran.
            </p>
          </div>
        </div>
      )}

      <InvitationPreviewCard
        template={activeTemplate}
        data={activeData}
        slug={slug}
        status={activeStatus}
        guestRecipient={guestTo}
        allowPrimaryButton={true}
        rsvps={mergedRsvps}
        wishes={mergedWishes}
        onSubmitRsvp={
          activeInvitationId
            ? (guestName, attendance, paxCount) => {
                const res = submitGuestRsvp(
                  activeInvitationId,
                  guestName,
                  attendance,
                  paxCount
                );
                if (serverData && res.ok) {
                  setLiveRsvps((prev) => [
                    {
                      id: `rsvp-${Date.now()}`,
                      invitationId: activeInvitationId,
                      guestName: guestName.trim(),
                      attendance,
                      paxCount: attendance === "hadir" ? paxCount : 0,
                      createdAt: new Date().toISOString(),
                    },
                    ...prev,
                  ]);
                }
                return res;
              }
            : undefined
        }
        onSubmitWish={
          activeInvitationId
            ? (guestName, message) => {
                const res = submitGuestWish(
                  activeInvitationId,
                  guestName,
                  message
                );
                if (serverData && res.ok) {
                  setLiveWishes((prev) => [
                    {
                      id: `wish-${Date.now()}`,
                      invitationId: activeInvitationId,
                      guestName: guestName.trim(),
                      message: message.trim(),
                      isVisible: true,
                      createdAt: new Date().toISOString(),
                    },
                    ...prev,
                  ]);
                }
                return res;
              }
            : undefined
        }
        onReportContent={
          activeInvitationId
            ? (reporterName, reason) =>
                submitContentReport(activeInvitationId, reporterName, reason)
            : undefined
        }
      />

      <div className="pt-4 pb-8 text-center">
        <Link
          href="/"
          className="text-xs text-[var(--gl-text-muted)] hover:text-[var(--gl-primary-text)] hover:underline underline-offset-4 transition-colors"
        >
          Dibuat dengan inviteme
        </Link>
      </div>
    </div>
  );
}
