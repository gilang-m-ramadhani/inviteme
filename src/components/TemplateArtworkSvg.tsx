"use client";

import React from "react";
import { InvitationTemplate } from "@/types/invitme";
import { getTemplateTheme, TemplateThemeConfig } from "@/lib/template-themes";

export type ArtworkPalette = TemplateThemeConfig;

interface TemplateArtworkSvgProps {
  componentKey: InvitationTemplate["componentKey"];
  pal?: ArtworkPalette;
  className?: string;
}

export function TemplateArtworkSvg({
  componentKey,
  pal,
  className = "w-full aspect-[18/11] rounded-lg block",
}: TemplateArtworkSvgProps) {
  const theme = pal || getTemplateTheme(componentKey);

  return (
    <div
      aria-hidden="true"
      className={`relative overflow-hidden select-none flex flex-col items-center justify-center text-center p-5 ${className}`}
      style={{
        backgroundColor: theme.kitBg,
        color: theme.kitFg,
        border: `1px solid ${theme.kitAccent}`,
      }}
    >
      {/* Inner fine border matching template-kit frame */}
      <div
        className="pointer-events-none absolute inset-2 rounded border"
        style={{ borderColor: theme.kitAccent, opacity: 0.55 }}
      />

      {/* Top-left kit ornament SVG */}
      <img
        src={theme.ornamentUrl}
        alt=""
        className="pointer-events-none absolute top-0 left-0 w-20 sm:w-24 h-20 sm:h-24 object-contain opacity-95"
      />

      {/* Bottom-right kit ornament SVG (rotated 180 deg) */}
      <img
        src={theme.ornamentUrl}
        alt=""
        className="pointer-events-none absolute bottom-0 right-0 w-20 sm:w-24 h-20 sm:h-24 object-contain rotate-180 opacity-95"
      />

      {/* Center Typography Stage */}
      <div className="relative z-10 space-y-1.5 max-w-[82%]">
        <span
          className="block text-[10px] font-semibold uppercase tracking-[0.22em]"
          style={{ color: theme.kitAccent, fontFamily: theme.bodyFont }}
        >
          {theme.sampleOverline}
        </span>
        <p
          className="text-xl sm:text-2xl font-bold leading-tight"
          style={{ color: theme.kitFg, fontFamily: theme.headingFont }}
        >
          {theme.sampleTitle}
        </p>
        <p
          className="text-[11px] opacity-85"
          style={{ color: theme.kitFg, fontFamily: theme.bodyFont }}
        >
          {theme.sampleMeta}
        </p>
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
      </div>
    </div>
  );
}
