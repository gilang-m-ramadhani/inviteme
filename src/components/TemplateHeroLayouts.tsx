"use client";

import React from "react";
import { InvitationContentData, InvitationTemplate } from "@/types/invitme";
import { TemplateThemeConfig } from "@/lib/template-themes";
import { TemplateArtworkSvg } from "@/components/TemplateArtworkSvg";

interface TemplateHeroLayoutsProps {
  template: InvitationTemplate;
  data: InvitationContentData;
  theme: TemplateThemeConfig;
  formattedDate: string;
  compactMode?: boolean;
}

export function TemplateHeroLayouts({
  template,
  data,
  theme,
  formattedDate,
  compactMode = false,
}: TemplateHeroLayoutsProps) {
  const parentsBlock = !compactMode &&
    (data.hostParentsPrimary || data.hostParentsSecondary) && (
      <div className="text-xs sm:text-sm text-[var(--gl-text-secondary)] space-y-0.5">
        {data.hostParentsPrimary && <p>{data.hostParentsPrimary}</p>}
        {data.hostParentsSecondary && <p>{data.hostParentsSecondary}</p>}
      </div>
    );

  switch (template.componentKey) {
    case "botanical-ivory":
      // 1. Cathedral Botanical Arch Center
      return (
        <div
          className="rounded-t-[140px] rounded-b-xl border p-6 sm:p-8 text-center space-y-4"
          style={{
            backgroundColor: theme.surfaceBg,
            borderColor: theme.borderColor,
          }}
        >
          <span
            className="inline-block text-xs font-semibold uppercase tracking-[0.2em] px-3 py-1 rounded-full"
            style={{ backgroundColor: theme.stageFill, color: theme.primary }}
          >
            {data.eventTitle}
          </span>
          <h2
            className="font-serif-heading text-3xl sm:text-4xl font-bold leading-tight"
            style={{ color: theme.primary }}
          >
            {data.hostPrimary}
            {data.hostSecondary && (
              <span className="block text-2xl sm:text-3xl font-normal italic mt-1" style={{ color: theme.secondary }}>
                &amp; {data.hostSecondary}
              </span>
            )}
          </h2>
          {parentsBlock}
          {!compactMode && (
            <div className="max-w-sm mx-auto pt-1">
              <TemplateArtworkSvg componentKey={template.componentKey} pal={theme} />
            </div>
          )}
          <p className="text-sm text-[var(--gl-text-secondary)] max-w-lg mx-auto leading-relaxed">
            {data.greetingText}
          </p>
        </div>
      );

    case "forest-serif":
      // 2. Javanese Pendopo Deep Teak Sidebar + Editorial Right
      return (
        <div className="grid grid-cols-1 md:grid-cols-12 rounded-xl overflow-hidden border" style={{ borderColor: theme.borderColor }}>
          <div
            className="md:col-span-5 p-6 flex flex-col justify-between gap-4 text-left"
            style={{ backgroundColor: theme.deepFill, color: "#FAFAF5" }}
          >
            <span className="text-xs uppercase tracking-[0.2em] font-semibold" style={{ color: "#FDE68A" }}>
              {data.eventTitle}
            </span>
            <div className="space-y-2">
              <h2 className="font-serif-heading text-2xl sm:text-3xl font-bold leading-tight text-white">
                {data.hostPrimary}
                {data.hostSecondary && (
                  <span className="block text-xl font-normal italic mt-1" style={{ color: "#FDE68A" }}>
                    &amp; {data.hostSecondary}
                  </span>
                )}
              </h2>
              <p className="text-xs opacity-85">{formattedDate}</p>
            </div>
            {!compactMode && (
              <TemplateArtworkSvg componentKey={template.componentKey} pal={theme} />
            )}
          </div>
          <div
            className="md:col-span-7 p-6 flex flex-col justify-center space-y-4 text-left"
            style={{ backgroundColor: theme.surfaceBg }}
          >
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: theme.secondary }}>
              Salam Hangat &amp; Doa Restu
            </p>
            <p className="text-sm text-[var(--gl-text-secondary)] leading-relaxed">
              {data.greetingText}
            </p>
            {parentsBlock && (
              <div className="border-l-2 pl-3" style={{ borderColor: theme.gold }}>
                {parentsBlock}
              </div>
            )}
          </div>
        </div>
      );

    case "linen-pressed":
      // 3. Swiss Editorial Grid — Vertical Date Block + Crisp Typography
      return (
        <div
          className="border-y-2 py-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
          style={{ borderColor: theme.primary }}
        >
          <div
            className="md:col-span-4 rounded-lg p-5 text-center space-y-2"
            style={{ backgroundColor: theme.deepFill, color: "#FFFFFF" }}
          >
            <span className="font-mono-code text-[11px] uppercase tracking-widest block" style={{ color: "#86EFAC" }}>
              Tanggal Acara
            </span>
            <p className="font-serif-heading text-lg font-bold leading-snug">
              {formattedDate}
            </p>
            <p className="font-mono-code text-xs opacity-85">
              {data.eventTime}
            </p>
          </div>
          <div className="md:col-span-8 space-y-3 text-left">
            <span className="font-mono-code text-xs uppercase tracking-widest block" style={{ color: theme.gold }}>
              {data.eventTitle}
            </span>
            <h2 className="font-serif-heading text-2xl sm:text-4xl font-bold tracking-tight" style={{ color: theme.primary }}>
              {data.hostPrimary}
              {data.hostSecondary && ` & ${data.hostSecondary}`}
            </h2>
            {parentsBlock}
            <p className="text-sm text-[var(--gl-text-secondary)] leading-relaxed">
              {data.greetingText}
            </p>
          </div>
        </div>
      );

    case "clay-minimal":
      // 4. Playful Carnival Rounded Banner Card
      return (
        <div
          className="rounded-2xl border-2 p-6 sm:p-8 text-center space-y-4"
          style={{
            backgroundColor: theme.surfaceBg,
            borderColor: theme.primary,
          }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold" style={{ backgroundColor: theme.stageFill, color: theme.primary }}>
            <span>★</span>
            <span>{data.eventTitle}</span>
            <span>★</span>
          </div>
          <h2 className="font-serif-heading text-3xl sm:text-4xl font-bold" style={{ color: theme.primary }}>
            {data.hostPrimary}
            {data.hostSecondary && (
              <span className="block text-xl font-semibold mt-1" style={{ color: theme.secondary }}>
                {data.hostSecondary}
              </span>
            )}
          </h2>
          {!compactMode && (
            <div className="max-w-md mx-auto">
              <TemplateArtworkSvg componentKey={template.componentKey} pal={theme} />
            </div>
          )}
          {parentsBlock}
          <p className="text-sm text-[var(--gl-text-secondary)] max-w-lg mx-auto leading-relaxed">
            {data.greetingText}
          </p>
        </div>
      );

    case "sage-garden":
      // 5. Islamic Dome Sanctum — Deep Emerald Arch Header
      return (
        <div
          className="rounded-t-[120px] rounded-b-xl p-6 sm:p-8 text-center space-y-4"
          style={{ backgroundColor: theme.deepFill, color: "#FAFAF5" }}
        >
          <span
            className="inline-block text-xs font-semibold uppercase tracking-[0.2em] px-3 py-1 rounded-full"
            style={{ backgroundColor: "rgba(253,230,138,0.16)", color: "#FDE68A" }}
          >
            {data.eventTitle}
          </span>
          <h2 className="font-serif-heading text-3xl sm:text-4xl font-bold text-white">
            {data.hostPrimary}
            {data.hostSecondary && (
              <span className="block text-lg font-normal mt-1" style={{ color: "#86EFAC" }}>
                {data.hostSecondary}
              </span>
            )}
          </h2>
          {!compactMode && (data.hostParentsPrimary || data.hostParentsSecondary) && (
            <div className="text-xs sm:text-sm space-y-0.5" style={{ color: "#D1FAE5" }}>
              {data.hostParentsPrimary && <p>{data.hostParentsPrimary}</p>}
              {data.hostParentsSecondary && <p>{data.hostParentsSecondary}</p>}
            </div>
          )}
          <p className="text-sm max-w-lg mx-auto leading-relaxed" style={{ color: "#ECFDF5" }}>
            {data.greetingText}
          </p>
        </div>
      );

    case "olive-classic":
      // 6. Formal Certificate Double-Border Banner
      return (
        <div
          className="rounded-lg border-2 overflow-hidden"
          style={{ borderColor: theme.primary, backgroundColor: theme.surfaceBg }}
        >
          <div
            className="px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold uppercase tracking-widest"
            style={{ backgroundColor: theme.deepFill, color: "#ECFCCB" }}
          >
            <span>{data.eventTitle}</span>
            <span style={{ color: "#FDE047" }}>{formattedDate}</span>
          </div>
          <div className="p-6 sm:p-8 text-center space-y-4">
            <h2 className="font-serif-heading text-2xl sm:text-3xl font-bold" style={{ color: theme.primary }}>
              {data.hostPrimary}
              {data.hostSecondary && (
                <span className="block text-base sm:text-lg font-normal mt-1" style={{ color: theme.secondary }}>
                  {data.hostSecondary}
                </span>
              )}
            </h2>
            {!compactMode && (
              <div className="max-w-sm mx-auto">
                <TemplateArtworkSvg componentKey={template.componentKey} pal={theme} />
              </div>
            )}
            {parentsBlock}
            <p className="text-sm text-[var(--gl-text-secondary)] max-w-xl mx-auto leading-relaxed">
              {data.greetingText}
            </p>
          </div>
        </div>
      );

    case "terracotta-warm":
      // 7. Perforated Event Gala Ticket Header
      return (
        <div className="grid grid-cols-1 md:grid-cols-12 rounded-xl overflow-hidden border" style={{ borderColor: theme.primary }}>
          <div className="md:col-span-8 p-6 space-y-3 text-left" style={{ backgroundColor: theme.surfaceBg }}>
            <span
              className="inline-block text-xs font-bold uppercase tracking-widest px-2.5 py-1 rounded"
              style={{ backgroundColor: theme.stageFill, color: theme.primary }}
            >
              {data.eventTitle}
            </span>
            <h2 className="font-serif-heading text-2xl sm:text-3xl font-bold" style={{ color: theme.primary }}>
              {data.hostPrimary}
              {data.hostSecondary && (
                <span className="block text-lg font-semibold mt-1" style={{ color: theme.secondary }}>
                  {data.hostSecondary}
                </span>
              )}
            </h2>
            <p className="text-sm text-[var(--gl-text-secondary)] leading-relaxed">
              {data.greetingText}
            </p>
          </div>
          <div
            className="md:col-span-4 p-6 border-t md:border-t-0 md:border-l border-dashed flex flex-col justify-between gap-3 text-left"
            style={{
              backgroundColor: theme.deepFill,
              borderColor: "#FDE68A",
              color: "#FAFAF5",
            }}
          >
            <span className="font-mono-code text-xs uppercase tracking-widest" style={{ color: "#FDE68A" }}>
              Guest Pass
            </span>
            <div className="space-y-1">
              <p className="text-sm font-bold text-white">{formattedDate}</p>
              <p className="text-xs opacity-85">{data.eventTime}</p>
              <p className="text-xs opacity-85">{data.venueName}</p>
            </div>
            <span className="font-mono-code text-[11px] uppercase tracking-wider" style={{ color: "#FDE68A" }}>
              /{template.slug}
            </span>
          </div>
        </div>
      );

    case "emerald-heirloom":
      // 8. Royal Emerald & Gold Double-Framed Sanctuary
      return (
        <div
          className="rounded-xl p-3 sm:p-4"
          style={{ backgroundColor: theme.deepFill }}
        >
          <div
            className="rounded-lg border-2 p-6 sm:p-8 text-center space-y-4"
            style={{
              backgroundColor: theme.surfaceBg,
              borderColor: theme.gold,
            }}
          >
            <span className="text-xs font-bold uppercase tracking-[0.25em] block" style={{ color: theme.gold }}>
              {data.eventTitle}
            </span>
            <h2 className="font-serif-heading text-2xl sm:text-4xl font-bold" style={{ color: theme.primary }}>
              {data.hostPrimary}
              {data.hostSecondary && (
                <span className="block text-xl sm:text-2xl font-normal mt-1" style={{ color: theme.secondary }}>
                  &amp; {data.hostSecondary}
                </span>
              )}
            </h2>
            {!compactMode && (
              <div className="max-w-sm mx-auto">
                <TemplateArtworkSvg componentKey={template.componentKey} pal={theme} />
              </div>
            )}
            {parentsBlock}
            <p className="text-sm text-[var(--gl-text-secondary)] max-w-lg mx-auto leading-relaxed">
              {data.greetingText}
            </p>
          </div>
        </div>
      );

    case "canopy-atelier":
      // 9. Glasshouse Conservatory Magazine Editorial
      return (
        <div className="space-y-4 border-b pb-6" style={{ borderColor: theme.borderColor }}>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-6 space-y-3 text-left">
              <span className="text-xs uppercase tracking-[0.22em] font-semibold block" style={{ color: theme.secondary }}>
                {data.eventTitle}
              </span>
              <h2 className="font-serif-heading text-3xl sm:text-4xl font-bold leading-tight" style={{ color: theme.primary }}>
                {data.hostPrimary}
                {data.hostSecondary && (
                  <span className="block text-2xl font-normal italic mt-1" style={{ color: theme.secondary }}>
                    &amp; {data.hostSecondary}
                  </span>
                )}
              </h2>
              {parentsBlock}
            </div>
            {!compactMode && (
              <div className="md:col-span-6">
                <TemplateArtworkSvg componentKey={template.componentKey} pal={theme} />
              </div>
            )}
          </div>
          <blockquote
            className="p-4 rounded-lg border-l-4 text-sm italic text-[var(--gl-text-secondary)] leading-relaxed"
            style={{
              backgroundColor: theme.stageFill,
              borderColor: theme.primary,
            }}
          >
            {data.greetingText}
          </blockquote>
        </div>
      );

    case "solstice-grand":
    default:
      // 10. Triptych Grand Stage (Midnight Indigo + Warm Terracotta Wings)
      return (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
          <div
            className="hidden md:flex md:col-span-2 rounded-lg border p-3 flex-col justify-between items-center text-center"
            style={{ backgroundColor: theme.stageFill, borderColor: theme.borderColor }}
          >
            <span className="text-[11px] font-bold uppercase tracking-widest" style={{ color: theme.secondary }}>
              Solstis
            </span>
            <span className="text-lg" style={{ color: theme.gold }}>✦</span>
            <span className="text-[11px] font-semibold" style={{ color: theme.primary }}>
              {data.eventDate.slice(0, 4)}
            </span>
          </div>
          <div
            className="md:col-span-8 rounded-xl border-2 p-6 sm:p-8 text-center space-y-4"
            style={{
              backgroundColor: theme.deepFill,
              borderColor: theme.gold,
              color: "#FAFAF5",
            }}
          >
            <span className="text-xs font-bold uppercase tracking-[0.22em] block" style={{ color: "#FDE68A" }}>
              {data.eventTitle}
            </span>
            <h2 className="font-serif-heading text-3xl sm:text-4xl font-bold text-white">
              {data.hostPrimary}
              {data.hostSecondary && (
                <span className="block text-xl sm:text-2xl font-normal mt-1" style={{ color: "#FDE68A" }}>
                  &amp; {data.hostSecondary}
                </span>
              )}
            </h2>
            {!compactMode && (data.hostParentsPrimary || data.hostParentsSecondary) && (
              <div className="text-xs sm:text-sm space-y-0.5 opacity-85">
                {data.hostParentsPrimary && <p>{data.hostParentsPrimary}</p>}
                {data.hostParentsSecondary && <p>{data.hostParentsSecondary}</p>}
              </div>
            )}
            <p className="text-sm max-w-lg mx-auto leading-relaxed opacity-90">
              {data.greetingText}
            </p>
          </div>
          <div
            className="hidden md:flex md:col-span-2 rounded-lg border p-3 flex-col justify-between items-center text-center"
            style={{ backgroundColor: theme.stageFill, borderColor: theme.borderColor }}
          >
            <span className="text-[11px] font-bold uppercase tracking-widest" style={{ color: theme.secondary }}>
              Edisi
            </span>
            <span className="text-lg" style={{ color: theme.gold }}>✦</span>
            <span className="text-[11px] font-semibold" style={{ color: theme.primary }}>
              Artisan
            </span>
          </div>
        </div>
      );
  }
}
