"use client";

import React, { Suspense, use, useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useInvitme } from "@/context/InvitmeContext";
import { InvitationPreviewCard } from "@/components/InvitationPreviewCard";
import { apiClient } from "@/lib/api-client";

function PublicInvitationContent({ slug }: { slug: string }) {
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

  const matchedInvitation = invitations.find((i) => i.slug === slug);
  const matchedTemplate = matchedInvitation
    ? templates.find((t) => t.id === matchedInvitation.templateId) ||
      templates[0]
    : templates.find((t) => t.slug === slug);

  const activeInvitationId = matchedInvitation ? matchedInvitation.id : null;

  useEffect(() => {
    if (activeInvitationId) {
      apiClient.public.recordView(activeInvitationId).catch(() => {});
    }
  }, [activeInvitationId]);

  if (!matchedInvitation && !matchedTemplate) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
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

  const invRsvps = activeInvitationId
    ? rsvps.filter((r) => r.invitationId === activeInvitationId)
    : [];
  const invWishes = activeInvitationId
    ? wishes.filter((w) => w.invitationId === activeInvitationId)
    : [];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 md:py-12 space-y-6">
      <h1 className="sr-only">{activeData.eventTitle}</h1>

      {(isOwner || isTemplatePreview) && (
        <div className="gl-card p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="gl-status-chip gl-status-success">
              {isTemplatePreview ? "Pratinjau Template" : "Mode Pemilik"}
            </span>
            <span className="text-[var(--gl-text-secondary)]">
              Kepada: <strong>{guestTo ? guestTo : "Tamu Undangan"}</strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowOgPreview((prev) => !prev)}
              className="gl-btn-ghost text-xs py-1.5 px-3 min-h-[40px]"
            >
              {showOgPreview
                ? "Tutup Pratinjau WhatsApp"
                : "Pratinjau Tautan WhatsApp"}
            </button>
            {isOwner && matchedInvitation ? (
              <Link
                href={`/editor/${matchedInvitation.id}`}
                className="gl-btn-ghost text-xs py-1.5 px-3 min-h-[40px]"
              >
                Edit Undangan
              </Link>
            ) : (
              <Link
                href="/"
                className="gl-btn-ghost text-xs py-1.5 px-3 min-h-[40px]"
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
        rsvps={invRsvps}
        wishes={invWishes}
        onSubmitRsvp={
          activeInvitationId
            ? (guestName, attendance, paxCount) =>
                submitGuestRsvp(
                  activeInvitationId,
                  guestName,
                  attendance,
                  paxCount
                )
            : undefined
        }
        onSubmitWish={
          activeInvitationId
            ? (guestName, message) =>
                submitGuestWish(activeInvitationId, guestName, message)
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

export default function PublicInvitationSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto px-4 py-12 text-center text-sm text-[var(--gl-text-secondary)]">
          Memuat halaman undangan...
        </div>
      }
    >
      <PublicInvitationContent slug={slug} />
    </Suspense>
  );
}
