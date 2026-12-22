"use client";

import React from "react";
import { InvitationTemplate } from "@/types/invitme";
import { getTemplateTheme, TemplateThemeConfig } from "@/lib/template-themes";

export type ArtworkPalette = TemplateThemeConfig;

interface TemplateArtworkSvgProps {
  componentKey: InvitationTemplate["componentKey"];
  pal?: ArtworkPalette;
  className?: string;
  compact?: boolean;
}

export function TemplateArtworkSvg({
  componentKey,
  pal,
  className = "w-full aspect-[18/11] rounded-lg block",
  compact = false,
}: TemplateArtworkSvgProps) {
  const theme = pal || getTemplateTheme(componentKey);

  return (
    <div
      aria-hidden="true"
      className={`relative overflow-hidden select-none flex flex-col items-center justify-center text-center ${
        compact ? "p-3" : "p-6"
      } ${className}`}
      style={{
        backgroundColor: theme.kitBg,
        color: theme.kitFg,
        border: `1px solid ${theme.kitAccent}`,
      }}
    >
      {/* Inner fine border matching template-kit frame */}
      <div
        className={`pointer-events-none absolute rounded border ${
          compact ? "inset-1.5" : "inset-2"
        }`}
        style={{ borderColor: theme.kitAccent, opacity: 0.55 }}
      />

      {/* Top-left kit ornament SVG */}
      <img
        src={theme.ornamentUrl}
        alt=""
        className={`pointer-events-none absolute top-0 left-0 object-contain opacity-95 ${
          compact ? "w-12 h-12" : "w-20 sm:w-24 h-20 sm:h-24"
        }`}
      />

      {/* Bottom-right kit ornament SVG (rotated 180 deg) */}
      <img
        src={theme.ornamentUrl}
        alt=""
        className={`pointer-events-none absolute bottom-0 right-0 object-contain rotate-180 opacity-95 ${
          compact ? "w-12 h-12" : "w-20 sm:w-24 h-20 sm:h-24"
        }`}
      />

      {/* Center Typography Stage */}
      <div
        className={`relative z-10 max-w-[84%] ${
          compact ? "space-y-1" : "space-y-2"
        }`}
      >
        {!compact && (
          <span
            className="block text-[10px] font-semibold uppercase tracking-[0.22em]"
            style={{ color: theme.kitAccent, fontFamily: theme.bodyFont }}
          >
            {theme.sampleOverline}
          </span>
        )}
        <p
          className={`font-bold leading-tight ${
            compact ? "text-sm" : "text-xl sm:text-2xl"
          }`}
          style={{ color: theme.kitFg, fontFamily: theme.headingFont }}
        >
          {theme.sampleTitle}
        </p>
        <p
          className={`opacity-85 ${compact ? "text-[10px]" : "text-xs"}`}
          style={{ color: theme.kitFg, fontFamily: theme.bodyFont }}
        >
          {compact ? theme.kitName : theme.sampleMeta}
        </p>
        {!compact && (
          <div className="pt-1">
            <span
              className="inline-block px-3.5 py-1 rounded-full text-[10px] font-semibold tracking-wide"
              style={{
                backgroundColor: theme.kitAccent,
                color: theme.kitBg,
                fontFamily: theme.bodyFont,
              }}
            >
              Buka Undangan
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
