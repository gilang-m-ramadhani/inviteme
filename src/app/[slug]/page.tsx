import React, { Suspense } from "react";
import type { Metadata } from "next";
import { mockDb } from "@/lib/server/mock-db";
import { INITIAL_TEMPLATES } from "@/lib/initial-data";
import {
  PublicInvitationClient,
  ServerPublicInvitationPayload,
} from "@/components/PublicInvitationClient";
import {
  Invitation,
  InvitationContentData,
  RSVPItem,
  WishItem,
} from "@/types/invitme";

function loadServerPublicData(
  slug: string
): ServerPublicInvitationPayload | null {
  const pub = mockDb.getPublicInvitation(slug);
  if (!pub) return null;

  const matchedTpl =
    INITIAL_TEMPLATES.find((t) => t.id === pub.invitation.template_id) ||
    INITIAL_TEMPLATES[0];

  const mappedInv: Invitation = {
    id: pub.invitation.id,
    userId: pub.invitation.user_id,
    templateId: pub.invitation.template_id,
    slug: pub.invitation.slug,
    title: pub.invitation.title,
    categorySlug: matchedTpl.categorySlug,
    eventDate: pub.invitation.event_date || matchedTpl.defaultData.eventDate,
    status: pub.invitation.status,
    publishedAt: pub.invitation.published_at,
    expiresAt: pub.invitation.expires_at,
    paidWith:
      pub.invitation.paid_with === "free_quota"
        ? "free_quota"
        : pub.invitation.paid_with
        ? "coin"
        : null,
    coinsSpent: pub.invitation.coins_spent,
    viewsCount: pub.views,
    data:
      (pub.invitation.data as unknown as InvitationContentData) ||
      matchedTpl.defaultData,
    updatedAt: pub.invitation.updated_at,
  };

  const mappedRsvps: RSVPItem[] = pub.rsvps.map((r) => ({
    id: r.id,
    invitationId: r.invitation_id,
    guestName: r.name,
    attendance:
      r.status === "attending"
        ? "hadir"
        : r.status === "not_attending"
        ? "tidak_hadir"
        : "masih_ragu",
    paxCount: r.guest_count,
    createdAt: r.created_at,
  }));

  const mappedWishes: WishItem[] = pub.wishes.map((w) => ({
    id: w.id,
    invitationId: w.invitation_id,
    guestName: w.name,
    message: w.message,
    isVisible: w.is_visible,
    createdAt: w.created_at,
  }));

  return {
    invitation: mappedInv,
    template: matchedTpl,
    rsvps: mappedRsvps,
    wishes: mappedWishes,
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://inviteme.id";
  const serverData = loadServerPublicData(slug);

  if (serverData) {
    const { invitation } = serverData;
    const title = `${invitation.title} — Undangan Digital`;
    const description = `${invitation.data.eventDate} · ${invitation.data.venueName}. Buka tautan untuk melihat susunan acara, peta lokasi, dan konfirmasi kehadiran.`;
    return {
      title,
      description,
      alternates: { canonical: `${baseUrl}/${slug}` },
      robots: { index: false, follow: false },
      openGraph: {
        title,
        description,
        url: `${baseUrl}/${slug}`,
        siteName: "inviteme",
        type: "website",
        locale: "id_ID",
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
      },
    };
  }

  const tpl = INITIAL_TEMPLATES.find((t) => t.slug === slug);
  if (tpl) {
    return {
      title: `Pratinjau ${tpl.name} — inviteme`,
      description: tpl.description,
      robots: { index: true, follow: true },
    };
  }

  return {
    title: "Undangan Tidak Ditemukan — inviteme",
    robots: { index: false, follow: false },
  };
}

export default async function PublicInvitationSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const serverData = loadServerPublicData(slug);

  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto px-4 py-12 text-center text-sm text-[var(--gl-text-secondary)]">
          Memuat halaman undangan...
        </div>
      }
    >
      <PublicInvitationClient slug={slug} serverData={serverData} />
    </Suspense>
  );
}
