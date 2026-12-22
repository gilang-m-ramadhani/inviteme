"use client";

import React, { useEffect, useState } from "react";
import {
  InvitationContentData,
  InvitationStatus,
  InvitationTemplate,
  RSVPItem,
  WishItem,
} from "@/types/invitme";
import { ROYALTY_FREE_TRACKS } from "@/lib/initial-data";
import { useInvitme } from "@/context/InvitmeContext";
import { TemplateArtworkSvg } from "@/components/TemplateArtworkSvg";

interface InvitationPreviewCardProps {
  template: InvitationTemplate;
  data: InvitationContentData;
  slug: string;
  status?: InvitationStatus;
  guestRecipient?: string;
  forceCoverGate?: boolean;
  isDraftWatermark?: boolean;
  compactMode?: boolean;
  allowPrimaryButton?: boolean;
  rsvps?: RSVPItem[];
  wishes?: WishItem[];
  onSubmitRsvp?: (
    guestName: string,
    attendance: "hadir" | "tidak_hadir" | "masih_ragu",
    paxCount: number
  ) => { ok: boolean; message: string };
  onSubmitWish?: (
    guestName: string,
    message: string
  ) => { ok: boolean; message: string };
  onReportContent?: (
    reporterName: string,
    reason: string
  ) => { ok: boolean; message: string };
}

export function TemplateBotanicalMotif({
  componentKey,
  accentHex,
}: {
  componentKey: InvitationTemplate["componentKey"];
  accentHex?: string;
}) {
  const strokeColor = accentHex || "var(--gl-primary-text)";

  if (
    componentKey === "emerald-heirloom" ||
    componentKey === "solstice-grand"
  ) {
    return (
      <svg
        aria-hidden="true"
        width="36"
        height="22"
        viewBox="0 0 36 22"
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 18C10 18 15 13 18 3C21 13 26 18 32 18" />
        <path d="M9 14C12 12 15 9 18 3C21 9 24 12 27 14" />
        <circle cx="18" cy="18" r="2" />
      </svg>
    );
  }

  if (componentKey === "forest-serif" || componentKey === "terracotta-warm") {
    return (
      <svg
        aria-hidden="true"
        width="32"
        height="20"
        viewBox="0 0 32 20"
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 16C8 8 24 8 29 16" />
        <path d="M16 4L20 10L16 16L12 10L16 4Z" />
      </svg>
    );
  }

  if (componentKey === "clay-minimal" || componentKey === "canopy-atelier") {
    return (
      <svg
        aria-hidden="true"
        width="32"
        height="20"
        viewBox="0 0 32 20"
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 15C9 15 12 10 16 4C20 10 23 15 28 15" />
        <circle cx="8" cy="10" r="1.5" />
        <circle cx="24" cy="10" r="1.5" />
      </svg>
    );
  }

  if (componentKey === "linen-pressed" || componentKey === "olive-classic") {
    return (
      <svg
        aria-hidden="true"
        width="32"
        height="20"
        viewBox="0 0 32 20"
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 10H28" />
        <path d="M12 6L16 10L12 14" />
        <path d="M20 6L16 10L20 14" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      width="28"
      height="20"
      viewBox="0 0 28 20"
      fill="none"
      stroke={strokeColor}
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 18C8 18 14 12 14 2C14 12 20 18 26 18" />
      <path d="M14 18V4" />
    </svg>
  );
}

export interface ThemeColorPalette {
  primary: string;
  secondary: string;
  gold: string;
  canvasBg: string;
  stageFill: string;
  deepFill: string;
}

export const THEME_COLOR_PALETTES: Record<
  InvitationTemplate["componentKey"],
  ThemeColorPalette
> = {
  "botanical-ivory": {
    primary: "#166534",
    secondary: "#4D7C5D",
    gold: "#B45309",
    canvasBg: "#F3F7F0",
    stageFill: "#DCEFE2",
    deepFill: "#14532D",
  },
  "forest-serif": {
    primary: "#6E381A",
    secondary: "#C27D4E",
    gold: "#D97706",
    canvasBg: "#FAF2E8",
    stageFill: "#F2DFCE",
    deepFill: "#69361A",
  },
  "linen-pressed": {
    primary: "#134E4A",
    secondary: "#4F8A7B",
    gold: "#9A5B32",
    canvasBg: "#F0F7F4",
    stageFill: "#D9ECE5",
    deepFill: "#11423E",
  },
  "clay-minimal": {
    primary: "#8A3812",
    secondary: "#2F855A",
    gold: "#D97706",
    canvasBg: "#FEF6EC",
    stageFill: "#FDE8D0",
    deepFill: "#9C4221",
  },
  "sage-garden": {
    primary: "#1E563B",
    secondary: "#689F77",
    gold: "#C58B32",
    canvasBg: "#ECF5EE",
    stageFill: "#D5E9DA",
    deepFill: "#16462F",
  },
  "olive-classic": {
    primary: "#365314",
    secondary: "#65832D",
    gold: "#B45309",
    canvasBg: "#F6F8EF",
    stageFill: "#E5ECCF",
    deepFill: "#2A420E",
  },
  "terracotta-warm": {
    primary: "#7C2D12",
    secondary: "#276749",
    gold: "#D97706",
    canvasBg: "#FBF1E6",
    stageFill: "#F5DEC9",
    deepFill: "#823318",
  },
  "emerald-heirloom": {
    primary: "#064E3B",
    secondary: "#15803D",
    gold: "#D97706",
    canvasBg: "#EEF7F2",
    stageFill: "#D1FAE5",
    deepFill: "#064E3B",
  },
  "canopy-atelier": {
    primary: "#6B381B",
    secondary: "#1E4E3A",
    gold: "#D97706",
    canvasBg: "#F9F3EA",
    stageFill: "#E0F0E8",
    deepFill: "#5E341C",
  },
  "solstice-grand": {
    primary: "#0F3D26",
    secondary: "#C2702D",
    gold: "#D97706",
    canvasBg: "#F9F4E8",
    stageFill: "#F3E2D0",
    deepFill: "#0F3D26",
  },
};

export type TemplateLayoutArchetype =
  | "editorial-split"
  | "letterpress-swiss"
  | "festive-celebration"
  | "regal-heirloom";

export function getTemplateLayoutArchetype(
  componentKey: InvitationTemplate["componentKey"]
): TemplateLayoutArchetype {
  if (
    componentKey === "forest-serif" ||
    componentKey === "terracotta-warm" ||
    componentKey === "olive-classic"
  ) {
    return "editorial-split";
  }
  if (componentKey === "linen-pressed") {
    return "letterpress-swiss";
  }
  if (componentKey === "clay-minimal" || componentKey === "sage-garden") {
    return "festive-celebration";
  }
  return "regal-heirloom";
}

export function getTemplateLayoutLabel(
  componentKey: InvitationTemplate["componentKey"]
): string {
  const arch = getTemplateLayoutArchetype(componentKey);
  switch (arch) {
    case "editorial-split":
      return "Asimetris 2-Kolom";
    case "letterpress-swiss":
      return "Swiss Letterpress";
    case "festive-celebration":
      return "Pesta Kebun";
    case "regal-heirloom":
    default:
      return "Mahkota Agung";
  }
}

export function TemplateSpecimenCanvas({
  template,
}: {
  template: Pick<
    InvitationTemplate,
    "componentKey" | "accentHex" | "paperHex" | "tier"
  >;
}) {
  const pal =
    THEME_COLOR_PALETTES[template.componentKey] ||
    THEME_COLOR_PALETTES["botanical-ivory"];

  return <TemplateArtworkSvg componentKey={template.componentKey} pal={pal} />;
}

function GalleryPhotoArtwork({
  sceneIndex,
  accentHex,
}: {
  sceneIndex: number;
  accentHex?: string;
}) {
  const strokeColor = accentHex || "#166534";
  const variant = sceneIndex % 4;

  if (variant === 0) {
    // Scene 0: Botanical Arch, Golden Halo & Couple Silhouette
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 140 160"
        fill="none"
        className="w-28 h-32 mx-auto"
      >
        <path
          d="M24 142V66C24 41.7 44.6 22 70 22C95.4 22 116 41.7 116 66V142"
          fill="#DCFCE7"
          fillOpacity="0.65"
          stroke={strokeColor}
          strokeWidth="1.6"
        />
        <circle
          cx="70"
          cy="58"
          r="20"
          fill="#FEF08A"
          stroke="#D97706"
          strokeWidth="1.3"
        />
        <path
          d="M42 138C46 108 56 92 70 92C84 92 94 108 98 138"
          fill={strokeColor}
          fillOpacity="0.18"
          stroke={strokeColor}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="58" cy="74" r="7" fill="#FAFAF5" stroke={strokeColor} strokeWidth="1.6" />
        <circle cx="82" cy="72" r="7.5" fill="#FAFAF5" stroke={strokeColor} strokeWidth="1.6" />
        <path
          d="M30 52C40 44 48 36 54 24M110 52C100 44 92 36 86 24"
          stroke="#15803D"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path d="M18 142H122" stroke={strokeColor} strokeWidth="1.5" />
      </svg>
    );
  }

  if (variant === 1) {
    // Scene 1: Layered Emerald Tea Hills & Warm Morning Sun
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 140 160"
        fill="none"
        className="w-28 h-32 mx-auto"
      >
        <circle
          cx="94"
          cy="46"
          r="16"
          fill="#FDE047"
          stroke="#D97706"
          strokeWidth="1.5"
        />
        <path
          d="M14 122C36 92 66 88 94 108C108 118 118 120 128 114V140H14V122Z"
          fill="#BBF7D0"
          stroke="#15803D"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M14 134C44 114 80 106 128 126V140H14V134Z"
          fill="#86EFAC"
          stroke={strokeColor}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M42 104V72M42 78L34 86M42 84L50 92"
          stroke="#166534"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path
          d="M66 100V78M66 82L60 88M66 87L72 93"
          stroke="#166534"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (variant === 2) {
    // Scene 2: Golden Ceremonial Rings & Botanical Cushion
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 140 160"
        fill="none"
        className="w-28 h-32 mx-auto"
      >
        <ellipse cx="70" cy="118" rx="46" ry="14" fill="#DCFCE7" />
        <circle
          cx="56"
          cy="82"
          r="22"
          fill="#FEF3C7"
          fillOpacity="0.45"
          stroke="#D97706"
          strokeWidth="2.4"
        />
        <circle
          cx="84"
          cy="82"
          r="22"
          fill="#FEF3C7"
          fillOpacity="0.45"
          stroke="#B45309"
          strokeWidth="2.4"
        />
        <path
          d="M56 54L62 45L56 38L50 45L56 54Z"
          fill="#FDE047"
          stroke="#B45309"
          strokeWidth="1.4"
        />
        <path
          d="M26 118C52 130 88 130 114 118"
          stroke="#166534"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M42 123L32 114M98 123L108 114M70 128V116"
          stroke="#15803D"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // Scene 3: Glowing Amber Pavilion Lanterns & Gathering Arch
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 140 160"
      fill="none"
      className="w-28 h-32 mx-auto"
    >
      <path
        d="M20 40C50 56 90 56 120 40"
        stroke={strokeColor}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <line x1="46" y1="48" x2="46" y2="68" stroke="#9A5B32" strokeWidth="1.5" />
      <circle cx="46" cy="80" r="16" fill="#FEF08A" fillOpacity="0.55" />
      <rect
        x="38"
        y="68"
        width="16"
        height="24"
        rx="6"
        fill="#FDE047"
        stroke="#B45309"
        strokeWidth="1.6"
      />
      <line x1="94" y1="48" x2="94" y2="64" stroke="#9A5B32" strokeWidth="1.5" />
      <circle cx="94" cy="76" r="16" fill="#FEF08A" fillOpacity="0.55" />
      <rect
        x="86"
        y="64"
        width="16"
        height="24"
        rx="6"
        fill="#FDE047"
        stroke="#B45309"
        strokeWidth="1.6"
      />
      <path
        d="M30 134C48 112 92 112 110 134"
        fill="#DCFCE7"
        stroke="#166534"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="70" cy="96" r="5" fill="#F59E0B" />
    </svg>
  );
}

function getGuestInitials(name: string): string {
  if (!name) return "TU";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const FESTIVE_AVATAR_COLORS = [
  { bg: "#FEF3C7", text: "#92400E" },
  { bg: "#DCFCE7", text: "#166534" },
  { bg: "#E0F2FE", text: "#075985" },
  { bg: "#FCE7F3", text: "#9D174D" },
  { bg: "#F3E8FF", text: "#6B21A8" },
];

function CheckBadgeIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
    </svg>
  );
}

function MessageChatIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 10c0 3.866-3.582 7-8 7a8.84 8.84 0 01-3.32-.64L2 17l1.09-3.27C2.42 12.58 2 11.33 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7z" />
    </svg>
  );
}

export function InvitationPreviewCard({
  template,
  data,
  slug,
  status = "published",
  guestRecipient,
  forceCoverGate = false,
  isDraftWatermark = false,
  compactMode = false,
  allowPrimaryButton = false,
  rsvps = [],
  wishes = [],
  onSubmitRsvp,
  onSubmitWish,
  onReportContent,
}: InvitationPreviewCardProps) {
  const { settings } = useInvitme();
  const [coverOpened, setCoverOpened] = useState(
    !forceCoverGate && !guestRecipient
  );
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [activeGalleryIdx, setActiveGalleryIdx] = useState(0);
  const [isCarouselPlaying, setIsCarouselPlaying] = useState(true);
  const [isCarouselHovered, setIsCarouselHovered] = useState(false);
  const [rsvpName, setRsvpName] = useState(guestRecipient || "");
  const [rsvpAttendance, setRsvpAttendance] = useState<
    "hadir" | "tidak_hadir" | "masih_ragu"
  >("hadir");
  const [rsvpPax, setRsvpPax] = useState(2);
  const [rsvpFeedback, setRsvpFeedback] = useState<string | null>(null);

  const [wishName, setWishName] = useState(guestRecipient || "");
  const [wishMessage, setWishMessage] = useState("");
  const [wishFeedback, setWishFeedback] = useState<string | null>(null);

  useEffect(() => {
    setCoverOpened(!forceCoverGate && !guestRecipient);
  }, [forceCoverGate, slug, guestRecipient]);

  useEffect(() => {
    if (guestRecipient) {
      setRsvpName((prev) => prev || guestRecipient);
      setWishName((prev) => prev || guestRecipient);
    }
  }, [guestRecipient]);

  const [festiveTab, setFestiveTab] = useState<"wishes" | "rsvp">(
    data.enableWishes ? "wishes" : "rsvp"
  );

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSubmitRsvp) return;
    const res = onSubmitRsvp(rsvpName, rsvpAttendance, rsvpPax);
    setRsvpFeedback(res.message);
    if (res.ok && !guestRecipient) setRsvpName("");
  };

  const handleWishSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSubmitWish) return;
    const res = onSubmitWish(wishName, wishMessage);
    setWishFeedback(res.message);
    if (res.ok) {
      if (!guestRecipient) setWishName("");
      setWishMessage("");
    }
  };

  const [reportOpen, setReportOpen] = useState(false);
  const [reporterName, setReporterName] = useState("");
  const [reportReason, setReportReason] = useState("");
  const [reportFeedback, setReportFeedback] = useState<string | null>(null);

  const galleryCount = data.galleryItems ? data.galleryItems.length : 0;

  useEffect(() => {
    if (
      compactMode ||
      !data.enableGallery ||
      galleryCount <= 1 ||
      !isCarouselPlaying ||
      isCarouselHovered
    ) {
      return;
    }
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      setActiveGalleryIdx((prev) => (prev + 1) % galleryCount);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [
    compactMode,
    data.enableGallery,
    galleryCount,
    isCarouselPlaying,
    isCarouselHovered,
  ]);

  const selectedTrack =
    ROYALTY_FREE_TRACKS.find((t) => t.id === data.musicTrackId) ||
    ROYALTY_FREE_TRACKS[0];

  const handleToggleAudio = () => {
    const nextState = !audioPlaying;
    setAudioPlaying(nextState);
    if (nextState && typeof window !== "undefined") {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const notes = [261.63, 329.63, 392.0];
          notes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "sine";
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0.04, ctx.currentTime + idx * 0.12);
            gain.gain.exponentialRampToValueAtTime(
              0.0001,
              ctx.currentTime + idx * 0.12 + 0.9
            );
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(ctx.currentTime + idx * 0.12);
            osc.stop(ctx.currentTime + idx * 0.12 + 0.9);
          });
          window.setTimeout(() => {
            setAudioPlaying(false);
            ctx.close().catch(() => {});
          }, 1250);
        }
      } catch {
        setAudioPlaying(false);
      }
    }
  };

  if (status === "suspended") {
    return (
      <div className="gl-card p-8 text-center border-[var(--gl-chip-error-border)] bg-[var(--gl-chip-error-bg)] text-[var(--gl-chip-error-text)] space-y-2">
        <span className="gl-status-chip gl-status-error">Ditangguhkan</span>
        <h2 className="font-serif-heading text-xl font-bold">
          Halaman Undangan Tidak Tersedia
        </h2>
        <p className="text-sm max-w-md mx-auto">
          Undangan pada tautan <code className="font-mono-code">/{slug}</code> sedang ditangguhkan karena pelanggaran ketentuan layanan.
        </p>
      </div>
    );
  }

  if (status === "ended" || status === "archived") {
    return (
      <div className="gl-card p-8 text-center space-y-3">
        <span className="gl-status-chip gl-status-warn">
          Masa Aktif Berakhir ({settings.activeDaysAfterEvent} Hari Setelah Acara)
        </span>
        <h2 className="font-serif-heading text-2xl font-bold text-[var(--gl-text)]">
          {data.eventTitle}
        </h2>
        <p className="text-sm text-[var(--gl-text-secondary)] max-w-md mx-auto leading-relaxed">
          Acara pada tanggal <strong>{data.eventDate}</strong> telah selesai diselenggarakan. Terima kasih atas doa dan kehadiran seluruh tamu undangan. Pemilik undangan dapat memperpanjang masa aktif dari dashboard ({settings.extensionCoinCost} koin untuk +{settings.extensionMonths} bulan).
        </p>
      </div>
    );
  }

  const formattedDate = (() => {
    try {
      const d = new Date(`${data.eventDate}T00:00:00`);
      if (isNaN(d.getTime())) return data.eventDate;
      return d.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    } catch {
      return data.eventDate;
    }
  })();

  const cleanCalDate = (data.eventDate || "20261122").replace(/-/g, "");
  const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    data.eventTitle
  )}&dates=${cleanCalDate}/${cleanCalDate}&details=${encodeURIComponent(
    data.greetingText
  )}&location=${encodeURIComponent(
    `${data.venueName}, ${data.venueAddress}`
  )}`;

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    data.mapsQuery || `${data.venueName} ${data.venueAddress}`
  )}`;

  const showCoverGate =
    !coverOpened && (forceCoverGate || Boolean(guestRecipient));
  const shortTrackTitle = selectedTrack.title.replace(/\s*\(.*\)/, "");
  const themePalette =
    THEME_COLOR_PALETTES[template.componentKey] ||
    THEME_COLOR_PALETTES["botanical-ivory"];

  return (
    <article
      aria-label={`Undangan Digital ${data.eventTitle}`}
      className="gl-card gl-paper-surface p-0 overflow-hidden"
      style={{
        borderTopColor: themePalette.primary,
        borderTopWidth: "3px",
      }}
    >
      {/* Top Header */}
      <div
        className="border-b border-[var(--gl-border-card)] px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
        style={{ backgroundColor: themePalette.canvasBg }}
      >
        <div className="flex items-center gap-2.5">
          <span className="font-mono-code text-[var(--gl-text-secondary)]">
            inviteme.id/{slug}
          </span>
          <span
            className="gl-status-chip"
            style={{
              backgroundColor: themePalette.stageFill,
              color: themePalette.primary,
              border: `1px solid ${themePalette.primary}`,
            }}
          >
            {template.name}
          </span>
        </div>

        {isDraftWatermark && template.tier !== "free" && (
          <span className="gl-status-chip gl-status-warn">
            Pratinjau Draf Premium
          </span>
        )}

        {selectedTrack.id !== "track-none" && (
          <button
            type="button"
            onClick={handleToggleAudio}
            className="px-3 py-1.5 min-h-[38px] rounded-lg border border-[var(--gl-border-card)] bg-[var(--gl-surface)] text-[var(--gl-text)] font-medium cursor-pointer inline-flex items-center gap-1.5 hover:border-[var(--gl-border-hover)] transition-colors"
          >
            <span>{audioPlaying ? "Hentikan Musik" : "Putar Musik"}</span>
            <span className="text-[11px] text-[var(--gl-text-secondary)]">
              · {shortTrackTitle}
            </span>
          </button>
        )}
      </div>

      {/* Personalized Guest Cover Gate */}
      {showCoverGate ? (
        <div
          className="p-8 sm:p-12 text-center space-y-6"
          style={{ backgroundColor: themePalette.canvasBg }}
        >
          <div className="max-w-sm mx-auto">
            <TemplateSpecimenCanvas template={template} />
          </div>
          <p className="text-xs font-medium text-[var(--gl-text-secondary)]">
            Undangan Khusus · {template.name}
          </p>
          <h2 className="font-serif-heading text-2xl sm:text-3xl font-bold text-[var(--gl-text)]">
            {data.eventTitle}
          </h2>
          <div className="max-w-sm mx-auto py-4 border-y border-[var(--gl-border-card)] space-y-1">
            <p className="text-xs text-[var(--gl-text-secondary)]">
              Kepada Yth. Bapak/Ibu/Saudara/i
            </p>
            <p className="font-serif-heading text-lg font-bold text-[var(--gl-text)]">
              {guestRecipient || "Bpk. Hendra Wijaya & Keluarga"}
            </p>
          </div>
          <p className="text-xs text-[var(--gl-text-secondary)]">
            {formattedDate} · {data.venueName}
          </p>
          <div>
            <button
              type="button"
              onClick={() => {
                setCoverOpened(true);
                handleToggleAudio();
              }}
              className={
                allowPrimaryButton
                  ? "gl-btn-primary text-sm"
                  : "gl-btn-secondary text-sm"
              }
            >
              Buka Undangan
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`${
            compactMode ? "p-6 space-y-4" : "p-6 sm:p-8 space-y-8"
          }`}
        >
          {/* Main Invitation Header — Theme-Specific Composition */}
          {(() => {
            const layoutArch = getTemplateLayoutArchetype(template.componentKey);

            if (layoutArch === "editorial-split") {
              return (
                <div
                  className={`${
                    compactMode ? "pb-4" : "pb-6"
                  } border-b border-[var(--gl-border-card)] grid grid-cols-1 md:grid-cols-12 gap-6 items-center`}
                >
                  <div className="md:col-span-5">
                    <TemplateSpecimenCanvas template={template} />
                  </div>
                  <div className="md:col-span-7 space-y-2.5 text-left">
                    <div className="inline-flex items-center gap-2">
                      <TemplateBotanicalMotif
                        componentKey={template.componentKey}
                        accentHex={themePalette.primary}
                      />
                      <span className="text-xs font-semibold uppercase tracking-wider text-[var(--gl-text-secondary)]">
                        {data.eventTitle}
                      </span>
                    </div>
                    <h2 className="font-serif-heading text-2xl sm:text-3xl font-bold text-[var(--gl-text)] leading-tight">
                      {data.hostPrimary}
                      {data.hostSecondary ? (
                        <span className="block text-lg sm:text-xl font-normal text-[var(--gl-text-secondary)] mt-1">
                          &amp; {data.hostSecondary}
                        </span>
                      ) : null}
                    </h2>
                    {!compactMode &&
                      (data.hostParentsPrimary || data.hostParentsSecondary) && (
                        <div className="text-xs sm:text-sm text-[var(--gl-text-secondary)] space-y-0.5 pt-1 border-l-2 pl-3" style={{ borderColor: themePalette.primary }}>
                          {data.hostParentsPrimary && (
                            <p>{data.hostParentsPrimary}</p>
                          )}
                          {data.hostParentsSecondary && (
                            <p>{data.hostParentsSecondary}</p>
                          )}
                        </div>
                      )}
                    <p className="text-sm text-[var(--gl-text-secondary)] pt-1 leading-relaxed">
                      {data.greetingText}
                    </p>
                  </div>
                </div>
              );
            }

            if (layoutArch === "letterpress-swiss") {
              return (
                <div
                  className={`text-center ${
                    compactMode ? "space-y-3 pb-4" : "space-y-4 pb-6"
                  } border-b-2 border-double border-[var(--gl-border-card)]`}
                >
                  {/* Swiss Minimalist Date Ribbon */}
                  <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded bg-[var(--gl-bg)] border border-[var(--gl-border-card)] font-mono-code text-xs font-semibold text-[var(--gl-text)]">
                    <span style={{ color: themePalette.primary }}>◆</span>
                    <span>{formattedDate}</span>
                    <span style={{ color: themePalette.primary }}>◆</span>
                  </div>

                  {!compactMode && (
                    <div className="max-w-md mx-auto">
                      <TemplateSpecimenCanvas template={template} />
                    </div>
                  )}

                  <div className="space-y-1">
                    <span className="text-xs font-medium tracking-widest uppercase text-[var(--gl-text-secondary)] block">
                      {data.eventTitle}
                    </span>
                    <h2 className="font-serif-heading text-2xl sm:text-4xl font-bold text-[var(--gl-text)] tracking-tight">
                      {data.hostPrimary}
                      {data.hostSecondary ? (
                        <span className="block text-lg sm:text-2xl font-light text-[var(--gl-text-secondary)] mt-1">
                          &amp; {data.hostSecondary}
                        </span>
                      ) : null}
                    </h2>
                  </div>

                  {!compactMode &&
                    (data.hostParentsPrimary || data.hostParentsSecondary) && (
                      <div className="text-xs sm:text-sm text-[var(--gl-text-secondary)] max-w-lg mx-auto space-y-1 pt-1 italic">
                        {data.hostParentsPrimary && <p>{data.hostParentsPrimary}</p>}
                        {data.hostParentsSecondary && (
                          <p>{data.hostParentsSecondary}</p>
                        )}
                      </div>
                    )}

                  <p className="text-sm text-[var(--gl-text-secondary)] max-w-xl mx-auto pt-1 leading-relaxed font-sans">
                    {data.greetingText}
                  </p>
                </div>
              );
            }

            if (layoutArch === "festive-celebration") {
              return (
                <div
                  className={`text-center ${
                    compactMode ? "space-y-2 pb-4" : "space-y-4 pb-6"
                  } border-b border-[var(--gl-border-card)]`}
                >
                  {!compactMode && (
                    <div className="max-w-md mx-auto">
                      <TemplateSpecimenCanvas template={template} />
                    </div>
                  )}

                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: themePalette.stageFill, color: themePalette.primary }}>
                    <TemplateBotanicalMotif
                      componentKey={template.componentKey}
                      accentHex={themePalette.primary}
                    />
                    <span>{data.eventTitle}</span>
                  </div>

                  <h2 className="font-serif-heading text-2xl sm:text-3xl font-extrabold text-[var(--gl-text)]">
                    {data.hostPrimary}
                    {data.hostSecondary ? (
                      <span className="block text-lg sm:text-2xl font-medium text-[var(--gl-text-secondary)] mt-1">
                        {data.hostSecondary}
                      </span>
                    ) : null}
                  </h2>

                  {!compactMode &&
                    (data.hostParentsPrimary || data.hostParentsSecondary) && (
                      <div className="text-xs sm:text-sm text-[var(--gl-text-secondary)] max-w-lg mx-auto space-y-1 pt-1">
                        {data.hostParentsPrimary && <p>{data.hostParentsPrimary}</p>}
                        {data.hostParentsSecondary && (
                          <p>{data.hostParentsSecondary}</p>
                        )}
                      </div>
                    )}

                  <p className="max-w-lg mx-auto text-sm text-[var(--gl-text-secondary)] leading-relaxed pt-1">
                    {data.greetingText}
                  </p>
                </div>
              );
            }

            // Regal Heirloom Layout (Default)
            return (
              <div
                className={`text-center ${
                  compactMode ? "space-y-2 pb-4" : "space-y-3.5 pb-6"
                } border-b border-[var(--gl-border-card)]`}
              >
                {!compactMode && (
                  <div className="max-w-md mx-auto">
                    <TemplateSpecimenCanvas template={template} />
                  </div>
                )}
                <div className="inline-flex flex-col items-center gap-1.5 text-[var(--gl-primary-text)]">
                  {compactMode && (
                    <TemplateBotanicalMotif
                      componentKey={template.componentKey}
                      accentHex={themePalette.primary}
                    />
                  )}
                  <span className="text-xs font-medium text-[var(--gl-text-secondary)] tracking-wide">
                    {data.eventTitle}
                  </span>
                </div>

                <h2 className="font-serif-heading text-2xl sm:text-3xl font-bold text-[var(--gl-text)]">
                  {data.hostPrimary}
                  {data.hostSecondary ? (
                    <span className="block text-lg sm:text-2xl font-normal text-[var(--gl-text-secondary)] mt-1">
                      &amp; {data.hostSecondary}
                    </span>
                  ) : null}
                </h2>

                {!compactMode &&
                  (data.hostParentsPrimary || data.hostParentsSecondary) && (
                    <div className="text-xs sm:text-sm text-[var(--gl-text-secondary)] max-w-lg mx-auto space-y-1 pt-1">
                      {data.hostParentsPrimary && <p>{data.hostParentsPrimary}</p>}
                      {data.hostParentsSecondary && (
                        <p>{data.hostParentsSecondary}</p>
                      )}
                    </div>
                  )}

                <p className="text-sm sm:text-base text-[var(--gl-text-secondary)] max-w-xl mx-auto pt-1 leading-relaxed">
                  {data.greetingText}
                </p>
              </div>
            );
          })()}

          {/* Date, Time & Venue — Archetype-Adaptive Layout */}
          {(() => {
            const layoutArch = getTemplateLayoutArchetype(template.componentKey);

            if (layoutArch === "editorial-split") {
              return (
                <div
                  className="pl-4 sm:pl-6 border-l-4 py-1 grid grid-cols-1 md:grid-cols-2 gap-6"
                  style={{ borderLeftColor: themePalette.primary }}
                >
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--gl-text-secondary)]">
                      Agenda &amp; Waktu
                    </span>
                    <p className="font-serif-heading text-base sm:text-lg font-bold text-[var(--gl-text)]">
                      {formattedDate}
                    </p>
                    <p className="text-sm font-semibold" style={{ color: themePalette.primary }}>
                      Pukul {data.eventTime}
                    </p>
                    {!compactMode && (
                      <div className="pt-1">
                        <a
                          href={googleCalendarUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center text-xs font-semibold hover:underline underline-offset-4 py-1"
                          style={{ color: themePalette.primary }}
                        >
                          Simpan ke Google Calendar →
                        </a>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--gl-text-secondary)]">
                      Lokasi Acara
                    </span>
                    <p className="font-serif-heading text-base sm:text-lg font-bold text-[var(--gl-text)]">
                      {data.venueName}
                    </p>
                    <p className="text-sm text-[var(--gl-text-secondary)] leading-relaxed">
                      {data.venueAddress}
                    </p>
                    {!compactMode && (
                      <div className="pt-1">
                        <a
                          href={googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center text-xs font-semibold hover:underline underline-offset-4 py-1"
                          style={{ color: themePalette.primary }}
                        >
                          Buka di Google Maps →
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              );
            }

            if (layoutArch === "festive-celebration") {
              return (
                <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[var(--gl-border-card)] border-y border-[var(--gl-border-card)] py-4">
                  <div className="pb-4 md:pb-0 md:pr-6 space-y-2 text-center sm:text-left">
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--gl-text-secondary)] inline-flex items-center gap-1.5">
                      <span aria-hidden="true">🗓</span>
                      <span>Waktu Acara</span>
                    </span>
                    <p className="font-serif-heading text-base sm:text-lg font-bold text-[var(--gl-text)]">
                      {formattedDate}
                    </p>
                    <p className="text-sm font-semibold" style={{ color: themePalette.primary }}>
                      Pukul {data.eventTime}
                    </p>
                    {!compactMode && (
                      <div className="pt-1">
                        <a
                          href={googleCalendarUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center text-xs font-semibold hover:underline underline-offset-4 py-1"
                          style={{ color: themePalette.primary }}
                        >
                          Simpan ke Kalender →
                        </a>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 md:pt-0 md:pl-6 space-y-2 text-center sm:text-left">
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--gl-text-secondary)] inline-flex items-center gap-1.5">
                      <span aria-hidden="true">📍</span>
                      <span>Lokasi Acara</span>
                    </span>
                    <p className="font-serif-heading text-base sm:text-lg font-bold text-[var(--gl-text)]">
                      {data.venueName}
                    </p>
                    <p className="text-sm text-[var(--gl-text-secondary)] leading-relaxed">
                      {data.venueAddress}
                    </p>
                    {!compactMode && (
                      <div className="pt-1">
                        <a
                          href={googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center text-xs font-semibold hover:underline underline-offset-4 py-1"
                          style={{ color: themePalette.primary }}
                        >
                          Buka Petunjuk Peta →
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              );
            }

            if (layoutArch === "letterpress-swiss") {
              return (
                <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[var(--gl-border-card)] border-y border-[var(--gl-border-card)] py-4">
                  <div className="pb-4 md:pb-0 md:pr-6 space-y-1.5">
                    <p className="text-xs font-mono-code uppercase tracking-wider text-[var(--gl-text-secondary)]">
                      [01] Tanggal &amp; Waktu
                    </p>
                    <p className="font-serif-heading text-base sm:text-lg font-bold text-[var(--gl-text)]">
                      {formattedDate}
                    </p>
                    <p className="text-sm font-mono-code font-semibold" style={{ color: themePalette.primary }}>
                      {data.eventTime}
                    </p>
                    {!compactMode && (
                      <div className="pt-1">
                        <a
                          href={googleCalendarUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center text-xs font-semibold hover:underline underline-offset-4 py-1"
                          style={{ color: themePalette.primary }}
                        >
                          Google Calendar →
                        </a>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 md:pt-0 md:pl-6 space-y-1.5">
                    <p className="text-xs font-mono-code uppercase tracking-wider text-[var(--gl-text-secondary)]">
                      [02] Tempat &amp; Alamat
                    </p>
                    <p className="font-serif-heading text-base sm:text-lg font-bold text-[var(--gl-text)]">
                      {data.venueName}
                    </p>
                    <p className="text-sm text-[var(--gl-text-secondary)] leading-relaxed">
                      {data.venueAddress}
                    </p>
                    {!compactMode && (
                      <div className="pt-1">
                        <a
                          href={googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center text-xs font-semibold hover:underline underline-offset-4 py-1"
                          style={{ color: themePalette.primary }}
                        >
                          Google Maps →
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              );
            }

            // Regal Heirloom Layout (Default)
            return (
              <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[var(--gl-border-card)]">
                <div className="pb-4 md:pb-0 md:pr-6 space-y-1.5">
                  <p className="text-xs font-medium text-[var(--gl-text-secondary)]">
                    Waktu Pelaksanaan
                  </p>
                  <p className="font-serif-heading text-base sm:text-lg font-bold text-[var(--gl-text)]">
                    {formattedDate}
                  </p>
                  <p className="text-sm font-medium" style={{ color: themePalette.primary }}>
                    Pukul {data.eventTime}
                  </p>
                  {!compactMode && (
                    <div className="pt-1">
                      <a
                        href={googleCalendarUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center text-xs font-semibold hover:underline underline-offset-4 py-1"
                        style={{ color: themePalette.primary }}
                      >
                        Simpan ke Google Calendar →
                      </a>
                    </div>
                  )}
                </div>

                <div className="pt-4 md:pt-0 md:pl-6 space-y-1.5">
                  <p className="text-xs font-medium text-[var(--gl-text-secondary)]">
                    Lokasi Acara
                  </p>
                  <p className="font-serif-heading text-base sm:text-lg font-bold text-[var(--gl-text)]">
                    {data.venueName}
                  </p>
                  <p className="text-sm text-[var(--gl-text-secondary)] leading-relaxed">
                    {data.venueAddress}
                  </p>
                  {!compactMode && (
                    <div className="pt-1">
                      <a
                        href={googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center text-xs font-semibold hover:underline underline-offset-4 py-1"
                        style={{ color: themePalette.primary }}
                      >
                        Buka di Google Maps →
                      </a>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* Susunan Acara — Archetype-Adaptive Layout */}
          {!compactMode && data.schedules && data.schedules.length > 0 && (() => {
            const layoutArch = getTemplateLayoutArchetype(template.componentKey);

            if (layoutArch === "editorial-split") {
              return (
                <section className="pt-6 border-t border-[var(--gl-border-card)] space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif-heading text-lg font-bold text-[var(--gl-text)]">
                      Susunan Acara
                    </h2>
                    <span className="text-xs font-mono-code text-[var(--gl-text-secondary)]">
                      {data.schedules.length} Sesi
                    </span>
                  </div>
                  {/* Vertical Timeline Track */}
                  <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[var(--gl-border-card)]">
                    {data.schedules.map((sch, idx) => (
                      <div key={sch.id || idx} className="relative space-y-1">
                        <span
                          className="absolute -left-6 top-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
                          style={{ backgroundColor: themePalette.primary }}
                        >
                          {idx + 1}
                        </span>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <span className="font-serif-heading font-bold text-base text-[var(--gl-text)]">
                            {sch.title}
                          </span>
                          <span className="gl-status-chip self-start sm:self-center shrink-0 font-mono-code" style={{ backgroundColor: themePalette.stageFill, color: themePalette.primary, borderColor: themePalette.primary }}>
                            {sch.timeRange}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-[var(--gl-text-secondary)]">
                          {sch.venue} · <span className="text-xs font-normal text-[var(--gl-text-muted)]">{sch.address}</span>
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              );
            }

            if (layoutArch === "letterpress-swiss") {
              return (
                <section className="pt-6 border-t-2 border-double border-[var(--gl-border-card)] space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif-heading text-lg font-bold text-[var(--gl-text)] tracking-tight">
                      Agenda Acara
                    </h2>
                    <span className="text-xs font-mono-code uppercase text-[var(--gl-text-secondary)]">
                      Tabular Schedule
                    </span>
                  </div>
                  <div className="divide-y divide-[var(--gl-border-card)] border-y border-[var(--gl-border-card)]">
                    {data.schedules.map((sch, idx) => (
                      <div
                        key={sch.id || idx}
                        className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="space-y-0.5">
                          <span className="text-xs font-mono-code text-[var(--gl-text-secondary)] block">
                            SESI {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="font-serif-heading font-bold text-base text-[var(--gl-text)] block">
                            {sch.title}
                          </span>
                          <p className="text-xs text-[var(--gl-text-secondary)]">
                            {sch.venue} ({sch.address})
                          </p>
                        </div>
                        <span className="font-mono-code text-xs font-bold shrink-0 self-start sm:self-center" style={{ color: themePalette.primary }}>
                          {sch.timeRange}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              );
            }

            if (layoutArch === "festive-celebration") {
              return (
                <section className="pt-6 border-t border-[var(--gl-border-card)] space-y-4">
                  <h2 className="font-serif-heading text-lg font-bold text-[var(--gl-text)] text-center sm:text-left">
                    Rangkaian Kegiatan
                  </h2>
                  <div className="divide-y divide-[var(--gl-border-card)] border-y border-[var(--gl-border-card)]">
                    {data.schedules.map((sch, idx) => (
                      <div
                        key={sch.id || idx}
                        className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="space-y-0.5">
                          <span className="font-serif-heading font-bold text-base text-[var(--gl-text)] block">
                            {sch.title}
                          </span>
                          <p className="text-xs text-[var(--gl-text-secondary)]">
                            {sch.venue} · {sch.address}
                          </p>
                        </div>
                        <span
                          className="px-2.5 py-1 rounded-full text-xs font-bold self-start sm:self-center shrink-0"
                          style={{ backgroundColor: themePalette.primary, color: "#FFFFFF" }}
                        >
                          {sch.timeRange}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              );
            }

            // Regal Heirloom Layout (Default)
            const ROMAN_NUMS = ["I", "II", "III", "IV", "V", "VI"];
            return (
              <section className="pt-6 border-t border-[var(--gl-border-card)] space-y-3">
                <h2 className="font-serif-heading text-lg font-bold text-[var(--gl-text)]">
                  Susunan Acara
                </h2>
                <div className="divide-y divide-[var(--gl-border-card)] border-y border-[var(--gl-border-card)]">
                  {data.schedules.map((sch, idx) => (
                    <div
                      key={sch.id || idx}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="flex items-start gap-3">
                        <span className="font-serif-heading font-bold text-sm text-[var(--gl-text-muted)] pt-0.5">
                          {ROMAN_NUMS[idx] || `${idx + 1}.`}
                        </span>
                        <div className="space-y-0.5">
                          <span className="font-serif-heading font-bold text-sm sm:text-base text-[var(--gl-text)] block">
                            {sch.title}
                          </span>
                          <p className="text-sm font-medium text-[var(--gl-text-secondary)]">
                            {sch.venue}
                          </p>
                          <p className="text-xs text-[var(--gl-text-muted)]">
                            {sch.address}
                          </p>
                        </div>
                      </div>
                      <span className="gl-status-chip gl-status-success self-start sm:self-center shrink-0">
                        {sch.timeRange}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            );
          })()}

          {/* Story Note — Archetype-Adaptive Layout */}
          {!compactMode && data.enableStory && data.storyNote && (() => {
            const layoutArch = getTemplateLayoutArchetype(template.componentKey);

            if (layoutArch === "editorial-split") {
              return (
                <section className="pt-6 border-t border-[var(--gl-border-card)] space-y-2">
                  <blockquote
                    className="pl-5 border-l-4 space-y-1.5"
                    style={{ borderLeftColor: themePalette.primary }}
                  >
                    <span className="text-3xl font-serif leading-none block" style={{ color: themePalette.primary }}>
                      “
                    </span>
                    <p className="text-sm sm:text-base text-[var(--gl-text)] leading-relaxed italic max-w-[65ch]">
                      {data.storyNote}
                    </p>
                  </blockquote>
                </section>
              );
            }

            if (layoutArch === "letterpress-swiss") {
              return (
                <section className="pt-6 border-t border-[var(--gl-border-card)] text-center space-y-2">
                  <p className="text-xs font-mono-code uppercase tracking-widest text-[var(--gl-text-secondary)]">
                    — Catatan &amp; Cerita —
                  </p>
                  <p className="font-serif text-sm sm:text-base text-[var(--gl-text)] leading-relaxed max-w-xl mx-auto italic">
                    &ldquo;{data.storyNote}&rdquo;
                  </p>
                </section>
              );
            }

            if (layoutArch === "festive-celebration") {
              return (
                <section className="pt-6 border-t border-[var(--gl-border-card)] space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--gl-text-secondary)] inline-flex items-center gap-1.5">
                    <span aria-hidden="true">💌</span>
                    <span>Doa &amp; Harapan</span>
                  </span>
                  <p className="text-sm text-[var(--gl-text)] leading-relaxed max-w-[65ch]">
                    {data.storyNote}
                  </p>
                </section>
              );
            }

            // Regal Heirloom Layout (Default)
            return (
              <section className="pt-6 border-t border-[var(--gl-border-card)] space-y-2">
                <h2 className="font-serif-heading text-base font-bold text-[var(--gl-text)]">
                  Catatan Cerita &amp; Doa
                </h2>
                <p className="text-sm text-[var(--gl-text-secondary)] leading-relaxed max-w-[65ch]">
                  {data.storyNote}
                </p>
              </section>
            );
          })()}

          {/* Editorial Botanical Photo Carousel */}
          {!compactMode &&
            data.enableGallery &&
            data.galleryItems &&
            data.galleryItems.length > 0 &&
            (() => {
              const items = data.galleryItems;
              const total = items.length;
              const safeIdx = ((activeGalleryIdx % total) + total) % total;
              const activeItem = items[safeIdx];
              const prevIdx = (safeIdx - 1 + total) % total;
              const nextIdx = (safeIdx + 1) % total;

              const visibleSlots =
                total === 1
                  ? [{ item: activeItem, idx: safeIdx, position: "center" as const }]
                  : total === 2
                  ? [
                      { item: activeItem, idx: safeIdx, position: "center" as const },
                      { item: items[nextIdx], idx: nextIdx, position: "right" as const },
                    ]
                  : [
                      { item: items[prevIdx], idx: prevIdx, position: "left" as const },
                      { item: activeItem, idx: safeIdx, position: "center" as const },
                      { item: items[nextIdx], idx: nextIdx, position: "right" as const },
                    ];

              return (
                <section
                  aria-label="Galeri Foto Acara"
                  onMouseEnter={() => setIsCarouselHovered(true)}
                  onMouseLeave={() => setIsCarouselHovered(false)}
                  onFocusCapture={() => setIsCarouselHovered(true)}
                  onBlurCapture={() => setIsCarouselHovered(false)}
                  onKeyDown={(e) => {
                    if (total <= 1) return;
                    if (e.key === "ArrowLeft") {
                      e.preventDefault();
                      setActiveGalleryIdx((prev) => (prev - 1 + total) % total);
                    } else if (e.key === "ArrowRight") {
                      e.preventDefault();
                      setActiveGalleryIdx((prev) => (prev + 1) % total);
                    }
                  }}
                  className="pt-6 border-t border-[var(--gl-border-card)] space-y-4"
                >
                  {/* Carousel Header & Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <h2 className="font-serif-heading text-lg font-bold text-[var(--gl-text)]">
                        Galeri Foto
                      </h2>
                      <span className="gl-status-chip gl-status-neutral font-mono-code text-xs">
                        {String(safeIdx + 1).padStart(2, "0")} /{" "}
                        {String(total).padStart(2, "0")}
                      </span>
                    </div>

                    {total > 1 && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setIsCarouselPlaying((prev) => !prev)}
                          aria-pressed={isCarouselPlaying}
                          className="px-3 py-1.5 min-h-[38px] rounded-lg border border-[var(--gl-border-card)] bg-[var(--gl-bg)] text-xs font-medium text-[var(--gl-text-secondary)] hover:text-[var(--gl-text)] hover:border-[var(--gl-border-hover)] transition-colors cursor-pointer"
                        >
                          {isCarouselPlaying ? "Jeda Otomatis" : "Putar Otomatis"}
                        </button>
                        <button
                          type="button"
                          aria-label="Foto sebelumnya"
                          onClick={() =>
                            setActiveGalleryIdx((prev) => (prev - 1 + total) % total)
                          }
                          className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-lg border border-[var(--gl-border-card)] bg-[var(--gl-surface)] text-sm font-semibold text-[var(--gl-text)] hover:border-[var(--gl-border-hover)] hover:bg-[var(--gl-bg-alt)] transition-colors cursor-pointer"
                        >
                          ←
                        </button>
                        <button
                          type="button"
                          aria-label="Foto berikutnya"
                          onClick={() =>
                            setActiveGalleryIdx((prev) => (prev + 1) % total)
                          }
                          className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-lg border border-[var(--gl-border-card)] bg-[var(--gl-surface)] text-sm font-semibold text-[var(--gl-text)] hover:border-[var(--gl-border-hover)] hover:bg-[var(--gl-bg-alt)] transition-colors cursor-pointer"
                        >
                          →
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Interactive Peek Carousel Stage */}
                  <div
                    className={`grid gap-4 items-center py-2 ${
                      total === 1
                        ? "grid-cols-1 max-w-xs mx-auto"
                        : total === 2
                        ? "grid-cols-1 sm:grid-cols-2"
                        : "grid-cols-1 sm:grid-cols-3"
                    }`}
                  >
                    {visibleSlots.map(({ item, idx, position }) => {
                      const isCenter = position === "center";
                      return (
                        <figure
                          key={`${item.id}-${position}`}
                          data-active={isCenter ? "true" : "false"}
                          onClick={() => {
                            if (!isCenter) setActiveGalleryIdx(idx);
                          }}
                          className={`gl-carousel-card space-y-2.5 flex flex-col justify-between ${
                            isCenter
                              ? "scale-100 opacity-100 z-10"
                              : position === "left"
                              ? "hidden sm:flex sm:scale-[0.92] sm:-rotate-1 opacity-75 hover:opacity-100 cursor-pointer"
                              : "hidden sm:flex sm:scale-[0.92] sm:rotate-1 opacity-75 hover:opacity-100 cursor-pointer"
                          }`}
                        >
                          <div
                            className="w-full aspect-[4/5] rounded-lg flex flex-col justify-between p-4 text-center relative overflow-hidden"
                            style={{
                              background:
                                idx % 2 === 0
                                  ? `linear-gradient(160deg, ${themePalette.stageFill} 0%, ${themePalette.canvasBg} 100%)`
                                  : `linear-gradient(160deg, ${themePalette.canvasBg} 0%, var(--gl-surface) 100%)`,
                              outline: isCenter
                                ? `2px solid ${themePalette.primary}`
                                : undefined,
                              outlineOffset: isCenter ? "-2px" : undefined,
                            }}
                          >
                            {/* Top Frame Meta */}
                            <div className="flex items-center justify-between gap-1 text-xs font-medium text-[var(--gl-text-secondary)] z-10">
                              <span className="font-mono-code text-xs">
                                #{String(idx + 1).padStart(2, "0")}
                              </span>
                              <span className="text-xs font-medium text-[var(--gl-text-secondary)]">
                                {item.aspectLabel}
                              </span>
                            </div>

                            {/* Animated Botanical Scene Artwork */}
                            <div className="gl-gallery-art-stage my-auto py-1 flex items-center justify-center">
                              <GalleryPhotoArtwork
                                sceneIndex={idx}
                                accentHex={themePalette.primary}
                              />
                            </div>

                            {/* Bottom Frame Stamp */}
                            <div
                              className="text-xs font-semibold z-10"
                              style={{ color: themePalette.primary }}
                            >
                              {isCenter ? "Sedang Ditampilkan" : "Klik untuk Fokus"}
                            </div>
                          </div>

                          <figcaption className="px-0.5 flex items-center justify-between gap-2">
                            <span
                              className={`text-xs leading-snug ${
                                isCenter
                                  ? "font-bold text-[var(--gl-text)]"
                                  : "font-medium text-[var(--gl-text-secondary)]"
                              }`}
                            >
                              {item.caption}
                            </span>
                          </figcaption>
                        </figure>
                      );
                    })}
                  </div>
                </section>
              );
            })()}

          {/* Interactive RSVP & Guest Wishes — Archetype-Adaptive Layout */}
          {!compactMode && (data.enableRsvp || data.enableWishes) && (() => {
            const layoutArch = getTemplateLayoutArchetype(template.componentKey);

            if (layoutArch === "editorial-split") {
              return (
                <div className="pt-8 border-t border-[var(--gl-border-card)] grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  {data.enableRsvp && (
                    <section
                      aria-labelledby={`rsvp-heading-${slug}`}
                      className={`${data.enableWishes ? "lg:col-span-5" : "lg:col-span-12 max-w-xl mx-auto"} space-y-4`}
                    >
                      <div className="space-y-1 border-l-2 pl-3" style={{ borderColor: themePalette.primary }}>
                        <span className="text-xs font-mono-code font-bold uppercase tracking-wider text-[var(--gl-text-secondary)] block">
                          [01] Registrasi Kehadiran
                        </span>
                        <h2 id={`rsvp-heading-${slug}`} className="font-serif-heading text-lg sm:text-xl font-bold text-[var(--gl-text)]">
                          Konfirmasi Kehadiran
                        </h2>
                        <p className="text-xs text-[var(--gl-text-secondary)] leading-relaxed">
                          Mohon konfirmasikan kesediaan hadir Anda untuk mempermudah pengaturan jamuan dan tempat duduk.
                        </p>
                      </div>

                      <form onSubmit={handleRsvpSubmit} className="space-y-3">
                        <div>
                          <label htmlFor={`rsvp-name-${slug}`} className="block text-xs font-semibold uppercase tracking-wider text-[var(--gl-text-secondary)] mb-1">
                            Nama Tamu
                          </label>
                          <input
                            id={`rsvp-name-${slug}`}
                            type="text"
                            value={rsvpName}
                            onChange={(e) => setRsvpName(e.target.value)}
                            placeholder="Contoh: Bpk. Hendra & Keluarga"
                            className="gl-input text-sm"
                            required
                          />
                        </div>

                        <div>
                          <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--gl-text-secondary)] mb-1.5">
                            Presensi
                          </span>
                          <div className="grid grid-cols-3 gap-1.5">
                            {(
                              [
                                { val: "hadir", label: "Hadir" },
                                { val: "tidak_hadir", label: "Berhalangan" },
                                { val: "masih_ragu", label: "Ragu" },
                              ] as const
                            ).map((opt) => (
                              <button
                                key={opt.val}
                                type="button"
                                onClick={() => setRsvpAttendance(opt.val)}
                                data-selected={rsvpAttendance === opt.val}
                                className="gl-filter-chip justify-center text-xs py-1.5"
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {rsvpAttendance === "hadir" && (
                          <div>
                            <label htmlFor={`rsvp-pax-${slug}`} className="block text-xs font-semibold uppercase tracking-wider text-[var(--gl-text-secondary)] mb-1">
                              Jumlah Pax
                            </label>
                            <select
                              id={`rsvp-pax-${slug}`}
                              value={rsvpPax}
                              onChange={(e) => setRsvpPax(Number(e.target.value))}
                              className="gl-input text-sm"
                            >
                              {[1, 2, 3, 4, 5].map((n) => (
                                <option key={n} value={n}>
                                  {n} Orang
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        {rsvpFeedback && (
                          <div
                            role="status"
                            className="py-1.5 px-3 rounded text-xs font-mono-code bg-[var(--gl-chip-success-bg)] text-[var(--gl-chip-success-text)] border border-[var(--gl-chip-success-border)] flex items-center gap-1.5"
                          >
                            <CheckBadgeIcon className="w-3.5 h-3.5 shrink-0" />
                            <span>{rsvpFeedback}</span>
                          </div>
                        )}

                        <button
                          type="submit"
                          className={allowPrimaryButton ? "gl-btn-primary text-sm w-full py-2" : "gl-btn-secondary text-sm w-full py-2"}
                        >
                          Kirim Konfirmasi
                        </button>
                      </form>

                      <div className="pt-3 border-t border-[var(--gl-border-subtle)] space-y-1.5">
                        <div className="flex items-center justify-between text-xs text-[var(--gl-text-secondary)] font-mono-code">
                          <span>TERDATA</span>
                          <span>{rsvps.length} TAMU</span>
                        </div>
                        {rsvps.length === 0 ? (
                          <p className="text-xs text-[var(--gl-text-muted)] py-1">Belum ada respon kehadiran.</p>
                        ) : (
                          <div className="divide-y divide-[var(--gl-border-subtle)] max-h-36 overflow-y-auto">
                            {rsvps.map((r) => (
                              <div key={r.id} className="py-1.5 flex items-center justify-between text-xs">
                                <span className="font-medium truncate max-w-[140px]">{r.guestName}</span>
                                <span className={`gl-status-chip font-mono-code ${r.attendance === "hadir" ? "gl-status-success" : r.attendance === "tidak_hadir" ? "gl-status-error" : "gl-status-warn"}`}>
                                  {r.attendance === "hadir" ? `${r.paxCount}pax` : r.attendance === "tidak_hadir" ? "Absen" : "Ragu"}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </section>
                  )}

                  {data.enableWishes && (
                    <section
                      aria-labelledby={`wishes-heading-${slug}`}
                      className={`${data.enableRsvp ? "lg:col-span-7 lg:pl-6 lg:border-l border-[var(--gl-border-card)]" : "lg:col-span-12 max-w-xl mx-auto"} space-y-4`}
                    >
                      <div className="space-y-1">
                        <span className="text-xs font-mono-code font-bold uppercase tracking-wider text-[var(--gl-text-secondary)] block">
                          [02] Kolom Warta &amp; Doa
                        </span>
                        <h2 id={`wishes-heading-${slug}`} className="font-serif-heading text-lg sm:text-xl font-bold text-[var(--gl-text)]">
                          Untaian Harapan Tamu
                        </h2>
                      </div>

                      <form onSubmit={handleWishSubmit} className="space-y-3">
                        <div>
                          <label htmlFor={`wish-name-${slug}`} className="block text-xs font-semibold uppercase tracking-wider text-[var(--gl-text-secondary)] mb-1">
                            Nama Pengirim
                          </label>
                          <input
                            id={`wish-name-${slug}`}
                            type="text"
                            value={wishName}
                            onChange={(e) => setWishName(e.target.value)}
                            placeholder="Nama Anda atau keluarga"
                            className="gl-input text-sm"
                            required
                          />
                        </div>
                        <div>
                          <label htmlFor={`wish-msg-${slug}`} className="block text-xs font-semibold uppercase tracking-wider text-[var(--gl-text-secondary)] mb-1">
                            Pesan &amp; Doa
                          </label>
                          <textarea
                            id={`wish-msg-${slug}`}
                            rows={2}
                            value={wishMessage}
                            onChange={(e) => setWishMessage(e.target.value)}
                            placeholder="Tuliskan ucapan dan doa Anda..."
                            className="gl-input text-sm"
                            required
                          />
                        </div>

                        {wishFeedback && (
                          <div
                            role="status"
                            className="py-1.5 px-3 rounded text-xs font-mono-code bg-[var(--gl-chip-success-bg)] text-[var(--gl-chip-success-text)] border border-[var(--gl-chip-success-border)] flex items-center gap-1.5"
                          >
                            <CheckBadgeIcon className="w-3.5 h-3.5 shrink-0" />
                            <span>{wishFeedback}</span>
                          </div>
                        )}

                        <button
                          type="submit"
                          className={allowPrimaryButton && !data.enableRsvp ? "gl-btn-primary text-sm w-full py-2" : "gl-btn-secondary text-sm w-full py-2"}
                        >
                          Kirim Warta Ucapan
                        </button>
                      </form>

                      <div className="pt-3 border-t border-[var(--gl-border-card)] space-y-3">
                        <div className="flex items-center justify-between text-xs text-[var(--gl-text-secondary)] font-mono-code">
                          <span>KUMPULAN PESAN</span>
                          <span>{wishes.length} ENTRI</span>
                        </div>
                        {wishes.length === 0 ? (
                          <p className="text-xs text-[var(--gl-text-muted)] py-2">Belum ada ucapan tertulis.</p>
                        ) : (
                          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                            {wishes.map((w) => (
                              <div key={w.id} className="pl-3.5 border-l-2 py-1 space-y-1" style={{ borderColor: themePalette.stageFill }}>
                                <div className="flex items-baseline justify-between gap-2">
                                  <span className="font-serif-heading font-bold text-xs sm:text-sm text-[var(--gl-text)]">{w.guestName}</span>
                                  <span className="text-xs font-mono-code text-[var(--gl-text-muted)]">{w.createdAt.slice(0, 10)}</span>
                                </div>
                                <p className="text-xs text-[var(--gl-text-secondary)] leading-relaxed italic">
                                  “{w.message}”
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </section>
                  )}
                </div>
              );
            }

            if (layoutArch === "letterpress-swiss") {
              return (
                <div className="pt-6 border-t-2 border-double border-[var(--gl-border-card)]">
                  <div className={`grid grid-cols-1 ${data.enableRsvp && data.enableWishes ? "md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[var(--gl-border-card)]" : ""}`}>
                    {data.enableRsvp && (
                      <section
                        aria-labelledby={`rsvp-heading-${slug}`}
                        className={`${data.enableWishes ? "pb-6 md:pb-0 md:pr-6" : "max-w-xl mx-auto"} space-y-4`}
                      >
                        <div className="space-y-1">
                          <span className="text-xs uppercase tracking-widest text-[var(--gl-text-secondary)] block">
                            Presensi Tamu
                          </span>
                          <h2 id={`rsvp-heading-${slug}`} className="font-serif-heading text-lg font-bold text-[var(--gl-text)]">
                            Konfirmasi Kehadiran
                          </h2>
                        </div>

                        <form onSubmit={handleRsvpSubmit} className="space-y-3">
                          <div>
                            <label htmlFor={`rsvp-name-${slug}`} className="block text-xs font-mono-code uppercase text-[var(--gl-text-secondary)] mb-1">
                              NAMA LENGKAP
                            </label>
                            <input
                              id={`rsvp-name-${slug}`}
                              type="text"
                              value={rsvpName}
                              onChange={(e) => setRsvpName(e.target.value)}
                              placeholder="Bpk. Hendra & Keluarga"
                              className="gl-input text-xs font-mono-code"
                              required
                            />
                          </div>

                          <div>
                            <span className="block text-xs font-mono-code uppercase text-[var(--gl-text-secondary)] mb-1">
                              STATUS PRESENSI
                            </span>
                            <div className="grid grid-cols-3 gap-1.5 font-mono-code">
                              {(
                                [
                                  { val: "hadir", label: "[✓] Hadir" },
                                  { val: "tidak_hadir", label: "[-] Absen" },
                                  { val: "masih_ragu", label: "[?] Ragu" },
                                ] as const
                              ).map((opt) => (
                                <button
                                  key={opt.val}
                                  type="button"
                                  onClick={() => setRsvpAttendance(opt.val)}
                                  data-selected={rsvpAttendance === opt.val}
                                  className="gl-filter-chip justify-center text-xs py-1.5"
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          {rsvpAttendance === "hadir" && (
                            <div>
                              <label htmlFor={`rsvp-pax-${slug}`} className="block text-xs font-mono-code uppercase text-[var(--gl-text-secondary)] mb-1">
                                JUMLAH ORANG
                              </label>
                              <select
                                id={`rsvp-pax-${slug}`}
                                value={rsvpPax}
                                onChange={(e) => setRsvpPax(Number(e.target.value))}
                                className="gl-input text-xs font-mono-code"
                              >
                                {[1, 2, 3, 4, 5].map((n) => (
                                  <option key={n} value={n}>
                                    {n} Orang
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}

                          {rsvpFeedback && (
                            <div
                              role="status"
                              className="py-1 px-2.5 rounded text-xs font-mono-code bg-[var(--gl-primary-soft)] text-[var(--gl-primary-text)] border border-[var(--gl-primary)] flex items-center gap-1.5"
                            >
                              <span>[OK]</span>
                              <span>{rsvpFeedback}</span>
                            </div>
                          )}

                          <button
                            type="submit"
                            className={allowPrimaryButton ? "gl-btn-primary text-xs uppercase tracking-wider w-full py-2" : "gl-btn-secondary text-xs uppercase tracking-wider w-full py-2"}
                          >
                            Kirim Konfirmasi
                          </button>
                        </form>

                        <div className="pt-3 border-t border-[var(--gl-border-card)] space-y-1">
                          <span className="text-xs font-mono-code text-[var(--gl-text-secondary)] block">
                            CATATAN PRESENSI ({rsvps.length})
                          </span>
                          {rsvps.length === 0 ? (
                            <p className="text-xs font-mono-code text-[var(--gl-text-muted)] py-1">Belum ada data masuk.</p>
                          ) : (
                            <div className="divide-y divide-[var(--gl-border-subtle)] max-h-36 overflow-y-auto">
                              {rsvps.map((r) => (
                                <div key={r.id} className="py-1.5 flex items-center justify-between text-xs font-mono-code">
                                  <span className="truncate max-w-[130px]">{r.guestName}</span>
                                  <span className="text-[var(--gl-text-secondary)]">
                                    {r.attendance === "hadir" ? `[HADIR:${r.paxCount}]` : r.attendance === "tidak_hadir" ? "[ABSEN]" : "[RAGU]"}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </section>
                    )}

                    {data.enableWishes && (
                      <section
                        aria-labelledby={`wishes-heading-${slug}`}
                        className={`${data.enableRsvp ? "pt-6 md:pt-0 md:pl-6" : "max-w-xl mx-auto"} space-y-4`}
                      >
                        <div className="space-y-1">
                          <span className="text-xs uppercase tracking-widest text-[var(--gl-text-secondary)] block">
                            Buku Ucapan
                          </span>
                          <h2 id={`wishes-heading-${slug}`} className="font-serif-heading text-lg font-bold text-[var(--gl-text)]">
                            Doa &amp; Pesan Tamu
                          </h2>
                        </div>

                        <form onSubmit={handleWishSubmit} className="space-y-3">
                          <div>
                            <label htmlFor={`wish-name-${slug}`} className="block text-xs font-mono-code uppercase text-[var(--gl-text-secondary)] mb-1">
                              PENGIRIM
                            </label>
                            <input
                              id={`wish-name-${slug}`}
                              type="text"
                              value={wishName}
                              onChange={(e) => setWishName(e.target.value)}
                              placeholder="Nama Pengirim"
                              className="gl-input text-xs font-mono-code"
                              required
                            />
                          </div>
                          <div>
                            <label htmlFor={`wish-msg-${slug}`} className="block text-xs font-mono-code uppercase text-[var(--gl-text-secondary)] mb-1">
                              ISI WARTA
                            </label>
                            <textarea
                              id={`wish-msg-${slug}`}
                              rows={2}
                              value={wishMessage}
                              onChange={(e) => setWishMessage(e.target.value)}
                              placeholder="Tuliskan ucapan dan doa Anda..."
                              className="gl-input text-xs"
                              required
                            />
                          </div>

                          {wishFeedback && (
                            <div
                              role="status"
                              className="py-1 px-2.5 rounded text-xs font-mono-code bg-[var(--gl-primary-soft)] text-[var(--gl-primary-text)] border border-[var(--gl-primary)] flex items-center gap-1.5"
                            >
                              <span>[OK]</span>
                              <span>{wishFeedback}</span>
                            </div>
                          )}

                          <button
                            type="submit"
                            className={allowPrimaryButton && !data.enableRsvp ? "gl-btn-primary text-xs font-mono-code uppercase tracking-wider w-full py-2" : "gl-btn-secondary text-xs font-mono-code uppercase tracking-wider w-full py-2"}
                          >
                            KIRIM WARTA
                          </button>
                        </form>

                        <div className="pt-3 border-t border-[var(--gl-border-card)] space-y-1">
                          <span className="text-xs font-mono-code text-[var(--gl-text-secondary)] block">
                            ARSIP WARTA ({wishes.length})
                          </span>
                          {wishes.length === 0 ? (
                            <p className="text-xs font-mono-code text-[var(--gl-text-muted)] py-1">Belum ada warta tertulis.</p>
                          ) : (
                            <div className="divide-y divide-[var(--gl-border-subtle)] max-h-48 overflow-y-auto">
                              {wishes.map((w) => (
                                <div key={w.id} className="py-2 space-y-1 text-xs">
                                  <div className="flex items-baseline justify-between gap-2 font-mono-code">
                                    <span className="font-bold text-[var(--gl-text)] truncate">{w.guestName}</span>
                                    <span className="text-[var(--gl-text-muted)]">{w.createdAt.slice(0, 10)}</span>
                                  </div>
                                  <p className="text-[var(--gl-text-secondary)] leading-relaxed font-sans">
                                    {w.message}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </section>
                    )}
                  </div>
                </div>
              );
            }

            if (layoutArch === "festive-celebration") {
              return (
                <div className="pt-6 border-t border-[var(--gl-border-card)] space-y-6">
                  {/* Segmented Switcher if both are enabled */}
                  {data.enableRsvp && data.enableWishes && (
                    <div
                      role="tablist"
                      aria-label="Pilih interaksi tamu"
                      className="flex items-center justify-center gap-1.5 p-1 max-w-sm mx-auto rounded-full bg-[var(--gl-bg)] border border-[var(--gl-border-card)]"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={festiveTab === "wishes"}
                        onClick={() => setFestiveTab("wishes")}
                        className={`flex-1 py-1.5 px-3 rounded-full text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5 ${
                          festiveTab === "wishes"
                            ? "bg-[var(--gl-surface)] text-[var(--gl-text)] border border-[var(--gl-border-card)]"
                            : "text-[var(--gl-text-secondary)] hover:text-[var(--gl-text)]"
                        }`}
                      >
                        <MessageChatIcon className="w-3.5 h-3.5" />
                        <span>Doa &amp; Ucapan ({wishes.length})</span>
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={festiveTab === "rsvp"}
                        onClick={() => setFestiveTab("rsvp")}
                        className={`flex-1 py-1.5 px-3 rounded-full text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5 ${
                          festiveTab === "rsvp"
                            ? "bg-[var(--gl-surface)] text-[var(--gl-text)] border border-[var(--gl-border-card)]"
                            : "text-[var(--gl-text-secondary)] hover:text-[var(--gl-text)]"
                        }`}
                      >
                        <CheckBadgeIcon className="w-3.5 h-3.5" />
                        <span>Konfirmasi Hadir ({rsvps.length})</span>
                      </button>
                    </div>
                  )}

                  {/* View 1: Wishes / Doa */}
                  {data.enableWishes && (!data.enableRsvp || festiveTab === "wishes") && (
                    <section aria-labelledby={`wishes-heading-${slug}`} className="max-w-xl mx-auto space-y-6 text-center sm:text-left">
                      <div className="text-center space-y-1">
                        <h2 id={`wishes-heading-${slug}`} className="font-serif-heading text-xl font-bold text-[var(--gl-text)]">
                          Kirimkan Doa &amp; Ucapan Ceria
                        </h2>
                        <p className="text-xs sm:text-sm text-[var(--gl-text-secondary)] max-w-md mx-auto">
                          Tuliskan harapan dan doa terbaik Anda untuk menyemarakkan momen berharga ini.
                        </p>
                      </div>

                      <form onSubmit={handleWishSubmit} className="space-y-3">
                        <div>
                          <label htmlFor={`wish-name-${slug}`} className="block text-xs font-bold uppercase tracking-wider text-[var(--gl-text-secondary)] mb-1">
                            Nama Pengirim
                          </label>
                          <input
                            id={`wish-name-${slug}`}
                            type="text"
                            value={wishName}
                            onChange={(e) => setWishName(e.target.value)}
                            placeholder="Contoh: Om Budi & Tante Sarah"
                            className="gl-input text-sm"
                            required
                          />
                        </div>
                        <div>
                          <label htmlFor={`wish-msg-${slug}`} className="block text-xs font-bold uppercase tracking-wider text-[var(--gl-text-secondary)] mb-1">
                            Pesan Hangat
                          </label>
                          <textarea
                            id={`wish-msg-${slug}`}
                            rows={3}
                            value={wishMessage}
                            onChange={(e) => setWishMessage(e.target.value)}
                            placeholder="Tuliskan ucapan selamat dan doa tulus Anda..."
                            className="gl-input text-sm"
                            required
                          />
                        </div>

                        {wishFeedback && (
                          <div
                            role="status"
                            className="py-2 px-3 rounded-xl text-xs font-bold text-center bg-[var(--gl-chip-success-bg)] text-[var(--gl-chip-success-text)] border border-[var(--gl-chip-success-border)] flex items-center justify-center gap-1.5"
                          >
                            <CheckBadgeIcon className="w-4 h-4 shrink-0" />
                            <span>{wishFeedback}</span>
                          </div>
                        )}

                        <button
                          type="submit"
                          className={allowPrimaryButton ? "gl-btn-primary text-sm w-full py-2.5" : "gl-btn-secondary text-sm w-full py-2.5"}
                        >
                          Kirim Doa &amp; Ucapan
                        </button>
                      </form>

                      {/* Festive Wish Stream */}
                      <div className="pt-4 border-t border-[var(--gl-border-card)] space-y-3">
                        <div className="flex items-center justify-between text-xs text-[var(--gl-text-secondary)]">
                          <span className="font-bold uppercase tracking-wider">Kotak Pesan Ceria</span>
                          <span className="font-mono-code">{wishes.length} Pesan</span>
                        </div>
                        {wishes.length === 0 ? (
                          <p className="text-xs text-[var(--gl-text-muted)] text-center py-3">Belum ada ucapan tertulis. Jadilah yang pertama!</p>
                        ) : (
                          <div className="divide-y divide-[var(--gl-border-subtle)] max-h-64 overflow-y-auto">
                            {wishes.map((w, idx) => {
                              const color = FESTIVE_AVATAR_COLORS[idx % FESTIVE_AVATAR_COLORS.length];
                              return (
                                <div key={w.id} className="py-3 flex items-start gap-3">
                                  <div
                                    className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 select-none border border-[var(--gl-border-card)]"
                                    style={{ backgroundColor: color.bg, color: color.text }}
                                  >
                                    {getGuestInitials(w.guestName)}
                                  </div>
                                  <div className="space-y-0.5 min-w-0 flex-1">
                                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                                      <span className="font-bold text-xs sm:text-sm text-[var(--gl-text)]">{w.guestName}</span>
                                      <span className="text-xs text-[var(--gl-text-muted)]">{w.createdAt.slice(0, 10)}</span>
                                    </div>
                                    <p className="text-xs sm:text-sm text-[var(--gl-text-secondary)] leading-relaxed">
                                      {w.message}
                                    </p>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </section>
                  )}

                  {/* View 2: RSVP */}
                  {data.enableRsvp && (!data.enableWishes || festiveTab === "rsvp") && (
                    <section aria-labelledby={`rsvp-heading-${slug}`} className="max-w-xl mx-auto space-y-6 text-center sm:text-left">
                      <div className="text-center space-y-1">
                        <h2 id={`rsvp-heading-${slug}`} className="font-serif-heading text-xl font-bold text-[var(--gl-text)]">
                          Konfirmasi Kehadiran Pesta
                        </h2>
                        <p className="text-xs sm:text-sm text-[var(--gl-text-secondary)] max-w-md mx-auto">
                          Bantu kami mempersiapkan jamuan dan tempat terbaik dengan mengonfirmasi kehadiran Anda.
                        </p>
                      </div>

                      <form onSubmit={handleRsvpSubmit} className="space-y-4">
                        <div>
                          <label htmlFor={`rsvp-name-${slug}`} className="block text-xs font-bold uppercase tracking-wider text-[var(--gl-text-secondary)] mb-1">
                            Nama Tamu / Keluarga
                          </label>
                          <input
                            id={`rsvp-name-${slug}`}
                            type="text"
                            value={rsvpName}
                            onChange={(e) => setRsvpName(e.target.value)}
                            placeholder="Contoh: Keluarga Bpk. Ardiansyah"
                            className="gl-input text-sm"
                            required
                          />
                        </div>

                        <div>
                          <span className="block text-xs font-bold uppercase tracking-wider text-[var(--gl-text-secondary)] mb-1.5">
                            Apakah Anda Berkenan Hadir?
                          </span>
                          <div className="grid grid-cols-3 gap-2">
                            {(
                              [
                                { val: "hadir", label: "Pasti Hadir" },
                                { val: "tidak_hadir", label: "Berhalangan" },
                                { val: "masih_ragu", label: "Masih Ragu" },
                              ] as const
                            ).map((opt) => (
                              <button
                                key={opt.val}
                                type="button"
                                onClick={() => setRsvpAttendance(opt.val)}
                                data-selected={rsvpAttendance === opt.val}
                                className="gl-filter-chip justify-center text-xs py-2"
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {rsvpAttendance === "hadir" && (
                          <div>
                            <label htmlFor={`rsvp-pax-${slug}`} className="block text-xs font-bold uppercase tracking-wider text-[var(--gl-text-secondary)] mb-1">
                              Jumlah Sahabat &amp; Keluarga Hadir
                            </label>
                            <select
                              id={`rsvp-pax-${slug}`}
                              value={rsvpPax}
                              onChange={(e) => setRsvpPax(Number(e.target.value))}
                              className="gl-input text-sm"
                            >
                              {[1, 2, 3, 4, 5].map((n) => (
                                <option key={n} value={n}>
                                  {n} Orang
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        {rsvpFeedback && (
                          <div
                            role="status"
                            className="py-2 px-3 rounded-xl text-xs font-bold text-center bg-[var(--gl-chip-success-bg)] text-[var(--gl-chip-success-text)] border border-[var(--gl-chip-success-border)] flex items-center justify-center gap-1.5"
                          >
                            <CheckBadgeIcon className="w-4 h-4 shrink-0" />
                            <span>{rsvpFeedback}</span>
                          </div>
                        )}

                        <button
                          type="submit"
                          className={allowPrimaryButton ? "gl-btn-primary text-sm w-full py-2.5" : "gl-btn-secondary text-sm w-full py-2.5"}
                        >
                          Kirim Konfirmasi Kehadiran
                        </button>
                      </form>

                      <div className="pt-4 border-t border-[var(--gl-border-subtle)] space-y-2">
                        <div className="flex items-center justify-between text-xs text-[var(--gl-text-secondary)]">
                          <span className="font-bold uppercase tracking-wider">Daftar Konfirmasi</span>
                          <span className="font-mono-code">{rsvps.length} Respon Masuk</span>
                        </div>
                        {rsvps.length === 0 ? (
                          <p className="text-xs text-[var(--gl-text-muted)] text-center py-2">Belum ada konfirmasi kehadiran yang tercatat.</p>
                        ) : (
                          <div className="divide-y divide-[var(--gl-border-subtle)] max-h-36 overflow-y-auto">
                            {rsvps.map((r) => (
                              <div key={r.id} className="py-2 flex items-center justify-between text-xs">
                                <span className="font-medium text-[var(--gl-text)]">{r.guestName}</span>
                                <span className={`gl-status-chip ${r.attendance === "hadir" ? "gl-status-success" : r.attendance === "tidak_hadir" ? "gl-status-error" : "gl-status-warn"}`}>
                                  {r.attendance === "hadir" ? `Hadir (${r.paxCount} org)` : r.attendance === "tidak_hadir" ? "Berhalangan" : "Masih Ragu"}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </section>
                  )}
                </div>
              );
            }

            // Default: Regal Heirloom (Ceremonial Sequential Ledger)
            return (
              <div className="pt-8 border-t border-[var(--gl-border-card)] space-y-12">
                {data.enableRsvp && (
                  <section aria-labelledby={`rsvp-heading-${slug}`} className="max-w-xl mx-auto space-y-6 text-center">
                    <div className="space-y-1.5">
                      <div className="inline-flex items-center justify-center gap-2 mb-1">
                        <TemplateBotanicalMotif componentKey={template.componentKey} accentHex={themePalette.primary} />
                      </div>
                      <h2 id={`rsvp-heading-${slug}`} className="font-serif-heading text-xl sm:text-2xl font-bold text-[var(--gl-text)]">
                        Konfirmasi Kehadiran
                      </h2>
                      <p className="text-xs sm:text-sm text-[var(--gl-text-secondary)] leading-relaxed max-w-md mx-auto">
                        Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir memberikan doa restu.
                      </p>
                    </div>

                    <form onSubmit={handleRsvpSubmit} className="space-y-4 text-left">
                      <div>
                        <label htmlFor={`rsvp-name-${slug}`} className="block text-xs font-semibold uppercase tracking-wider text-[var(--gl-text-secondary)] mb-1">
                          Nama Tamu Undangan
                        </label>
                        <input
                          id={`rsvp-name-${slug}`}
                          type="text"
                          value={rsvpName}
                          onChange={(e) => setRsvpName(e.target.value)}
                          placeholder="Contoh: Bpk. Hendra & Keluarga"
                          className="gl-input text-sm"
                          required
                        />
                      </div>

                      <div>
                        <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--gl-text-secondary)] mb-1.5">
                          Kepastian Kehadiran
                        </span>
                        <div className="grid grid-cols-3 gap-2">
                          {(
                            [
                              { val: "hadir", label: "Hadir" },
                              { val: "tidak_hadir", label: "Berhalangan" },
                              { val: "masih_ragu", label: "Masih Ragu" },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.val}
                              type="button"
                              onClick={() => setRsvpAttendance(opt.val)}
                              data-selected={rsvpAttendance === opt.val}
                              className="gl-filter-chip justify-center text-xs py-2"
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {rsvpAttendance === "hadir" && (
                        <div>
                          <label htmlFor={`rsvp-pax-${slug}`} className="block text-xs font-semibold uppercase tracking-wider text-[var(--gl-text-secondary)] mb-1">
                            Jumlah Tamu Hadir
                          </label>
                          <select
                            id={`rsvp-pax-${slug}`}
                            value={rsvpPax}
                            onChange={(e) => setRsvpPax(Number(e.target.value))}
                            className="gl-input text-sm"
                          >
                            {[1, 2, 3, 4, 5].map((n) => (
                              <option key={n} value={n}>
                                {n} Orang
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {rsvpFeedback && (
                        <div
                          role="status"
                          className="py-2 px-4 rounded-full text-xs font-serif-heading font-bold text-center bg-[var(--gl-chip-success-bg)] text-[var(--gl-chip-success-text)] border border-[var(--gl-chip-success-border)] flex items-center justify-center gap-1.5 max-w-sm mx-auto"
                        >
                          <CheckBadgeIcon className="w-3.5 h-3.5 shrink-0" />
                          <span>{rsvpFeedback}</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        className={allowPrimaryButton ? "gl-btn-primary text-sm w-full py-2.5" : "gl-btn-secondary text-sm w-full py-2.5"}
                      >
                        Kirim Konfirmasi Kehadiran
                      </button>
                    </form>

                    <div className="pt-4 border-t border-[var(--gl-border-subtle)] space-y-2 text-left">
                      <div className="flex items-center justify-between text-xs text-[var(--gl-text-secondary)]">
                        <span className="font-semibold uppercase tracking-wider">Daftar Konfirmasi</span>
                        <span className="font-mono-code">{rsvps.length} Respon</span>
                      </div>
                      {rsvps.length === 0 ? (
                        <p className="text-xs text-[var(--gl-text-muted)] text-center py-2">Belum ada konfirmasi kehadiran yang tercatat.</p>
                      ) : (
                        <div className="divide-y divide-[var(--gl-border-subtle)] max-h-36 overflow-y-auto">
                          {rsvps.map((r) => (
                            <div key={r.id} className="py-2 flex items-center justify-between text-xs">
                              <span className="font-medium text-[var(--gl-text)]">{r.guestName}</span>
                              <span className={`gl-status-chip ${r.attendance === "hadir" ? "gl-status-success" : r.attendance === "tidak_hadir" ? "gl-status-error" : "gl-status-warn"}`}>
                                {r.attendance === "hadir" ? `Hadir (${r.paxCount} org)` : r.attendance === "tidak_hadir" ? "Berhalangan" : "Masih Ragu"}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </section>
                )}

                {data.enableWishes && (
                  <section aria-labelledby={`wishes-heading-${slug}`} className="max-w-2xl mx-auto space-y-6 pt-8 border-t border-[var(--gl-border-card)]">
                    <div className="text-center space-y-1">
                      <h2 id={`wishes-heading-${slug}`} className="font-serif-heading text-xl sm:text-2xl font-bold text-[var(--gl-text)]">
                        Untaian Doa &amp; Ucapan Restu
                      </h2>
                      <p className="text-xs sm:text-sm text-[var(--gl-text-secondary)] max-w-md mx-auto">
                        Tuliskan doa tulus dan pesan hangat untuk melengkapi kebahagiaan kami sekeluarga.
                      </p>
                    </div>

                    <form onSubmit={handleWishSubmit} className="space-y-3 max-w-xl mx-auto">
                      <div>
                        <label htmlFor={`wish-name-${slug}`} className="block text-xs font-semibold uppercase tracking-wider text-[var(--gl-text-secondary)] mb-1">
                          Nama Pengirim
                        </label>
                        <input
                          id={`wish-name-${slug}`}
                          type="text"
                          value={wishName}
                          onChange={(e) => setWishName(e.target.value)}
                          placeholder="Nama Anda atau keluarga"
                          className="gl-input text-sm"
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor={`wish-msg-${slug}`} className="block text-xs font-semibold uppercase tracking-wider text-[var(--gl-text-secondary)] mb-1">
                          Pesan Doa &amp; Harapan
                        </label>
                        <textarea
                          id={`wish-msg-${slug}`}
                          rows={3}
                          value={wishMessage}
                          onChange={(e) => setWishMessage(e.target.value)}
                          placeholder="Tuliskan doa dan harapan terbaik Anda..."
                          className="gl-input text-sm"
                          required
                        />
                      </div>

                      {wishFeedback && (
                        <div
                          role="status"
                          className="py-2 px-4 rounded-full text-xs font-serif-heading font-bold text-center bg-[var(--gl-chip-success-bg)] text-[var(--gl-chip-success-text)] border border-[var(--gl-chip-success-border)] flex items-center justify-center gap-1.5 max-w-sm mx-auto"
                        >
                          <CheckBadgeIcon className="w-3.5 h-3.5 shrink-0" />
                          <span>{wishFeedback}</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        className={allowPrimaryButton && !data.enableRsvp ? "gl-btn-primary text-sm w-full py-2.5" : "gl-btn-secondary text-sm w-full py-2.5"}
                      >
                        Kirim Ucapan Doa
                      </button>
                    </form>

                    <div className="pt-4 border-t border-[var(--gl-border-card)] space-y-3">
                      <div className="flex items-center justify-between text-xs text-[var(--gl-text-secondary)]">
                        <span className="font-semibold uppercase tracking-wider">Buku Tamu Kehormatan</span>
                        <span className="font-mono-code">{wishes.length} Pesan Tertulis</span>
                      </div>
                      {wishes.length === 0 ? (
                        <p className="text-xs text-[var(--gl-text-muted)] text-center py-4">Belum ada ucapan tertulis.</p>
                      ) : (
                        <div className="divide-y divide-[var(--gl-border-subtle)] max-h-72 overflow-y-auto">
                          {wishes.map((w) => (
                            <div key={w.id} className="py-3.5 flex items-start gap-3">
                              <div
                                className="w-9 h-9 rounded-full flex items-center justify-center font-serif-heading font-bold text-xs shrink-0 select-none"
                                style={{ backgroundColor: themePalette.stageFill, color: themePalette.primary }}
                              >
                                {getGuestInitials(w.guestName)}
                              </div>
                              <div className="space-y-1 min-w-0 flex-1">
                                <div className="flex flex-wrap items-baseline justify-between gap-2">
                                  <span className="font-serif-heading font-bold text-sm text-[var(--gl-text)]">{w.guestName}</span>
                                  <span className="text-xs text-[var(--gl-text-muted)] font-mono-code">{w.createdAt.slice(0, 10)}</span>
                                </div>
                                <p className="text-xs sm:text-sm text-[var(--gl-text-secondary)] leading-relaxed italic">
                                  &ldquo;{w.message}&rdquo;
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </section>
                )}
              </div>
            );
          })()}

          {/* Footer of Invitation Card */}
          {!compactMode && (
            <div className="pt-4 border-t border-[var(--gl-border-card)] flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--gl-text-secondary)]">
              <span>Dibuat dengan inviteme</span>
              {onReportContent && (
                <button
                  type="button"
                  onClick={() => setReportOpen((prev) => !prev)}
                  className="text-xs text-[var(--gl-text-secondary)] hover:text-[var(--gl-text)] underline underline-offset-4 cursor-pointer py-1"
                >
                  Laporkan Konten
                </button>
              )}
            </div>
          )}

          {reportOpen && onReportContent && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const res = onReportContent(reporterName, reportReason);
                setReportFeedback(res.message);
                if (res.ok) {
                  setReportReason("");
                }
              }}
              className="pt-4 border-t border-[var(--gl-border-card)] space-y-3"
            >
              <h3 className="font-serif-heading text-sm font-bold">
                Laporkan Konten Undangan
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor={`rep-name-${slug}`}
                    className="block text-xs font-medium mb-1"
                  >
                    Nama Pelapor (Opsional)
                  </label>
                  <input
                    id={`rep-name-${slug}`}
                    type="text"
                    value={reporterName}
                    onChange={(e) => setReporterName(e.target.value)}
                    placeholder="Tamu"
                    className="gl-input text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`rep-reason-${slug}`}
                    className="block text-xs font-medium mb-1"
                  >
                    Alasan Laporan
                  </label>
                  <input
                    id={`rep-reason-${slug}`}
                    type="text"
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    placeholder="Jelaskan alasan laporan..."
                    className="gl-input text-sm"
                    required
                  />
                </div>
              </div>
              {reportFeedback && (
                <p className="text-xs font-medium text-[var(--gl-primary-text)]">
                  {reportFeedback}
                </p>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReportOpen(false)}
                  className="gl-btn-ghost text-xs"
                >
                  Batal
                </button>
                <button type="submit" className="gl-btn-secondary text-xs">
                  Kirim Laporan
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </article>
  );
}
