"use client";

import React, { useEffect, useState } from "react";
import { InvitationTemplate } from "@/types/invitme";
import {
  THEME_COLOR_PALETTES,
  TemplateSpecimenCanvas,
  getTemplateLayoutLabel,
} from "@/components/InvitationPreviewCard";
import { EVENT_CATEGORIES } from "@/lib/initial-data";
import { useInvitme } from "@/context/InvitmeContext";

interface TemplateCatalogSliderProps {
  templates: InvitationTemplate[];
  onPreview: (tpl: InvitationTemplate) => void;
  onUseTemplate: (templateId: string) => void;
}

export function TemplateCatalogSlider({
  templates,
  onPreview,
  onUseTemplate,
}: TemplateCatalogSliderProps) {
  const { settings } = useInvitme();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  const count = templates.length;

  useEffect(() => {
    if (activeIndex >= count && count > 0) {
      setActiveIndex(0);
    }
  }, [activeIndex, count]);

  useEffect(() => {
    if (count <= 1 || !isPlaying || isHovered) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [count, isPlaying, isHovered]);

  if (count === 0) return null;

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + count) % count);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % count);

  return (
    <div
      className="space-y-4"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      aria-roledescription="carousel"
      aria-label="Slider Katalog Template Undangan"
    >
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-[var(--gl-text-secondary)]">
          <span className="gl-status-chip gl-status-success gl-nums">
            Slide {activeIndex + 1} / {count}
          </span>
          <span className="hidden sm:inline">
            Geser otomatis setiap 4,5 detik (berhenti saat kursor di atas kartu)
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            aria-label={isPlaying ? "Jeda slide otomatis" : "Putar slide otomatis"}
            className="gl-btn-ghost text-xs px-3 py-1.5 border border-[var(--gl-border-card)]"
          >
            {isPlaying ? "Jeda" : "Putar"}
          </button>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Template sebelumnya"
            className="gl-btn-ghost text-sm px-3 py-1.5 border border-[var(--gl-border-card)]"
          >
            ←
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Template berikutnya"
            className="gl-btn-ghost text-sm px-3 py-1.5 border border-[var(--gl-border-card)]"
          >
            →
          </button>
        </div>
      </div>

      {/* Sliding Track Viewport */}
      <div className="overflow-hidden rounded-xl border border-[var(--gl-border-card)] bg-[var(--gl-surface)]">
        <div
          className="gl-slide-track"
          style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
        >
          {templates.map((tpl) => {
            const cat = EVENT_CATEGORIES.find(
              (c) => c.slug === tpl.categorySlug
            );
            const pal =
              THEME_COLOR_PALETTES[tpl.componentKey] ||
              THEME_COLOR_PALETTES["botanical-ivory"];
            const surcharge =
              tpl.tier === "free"
                ? 0
                : tpl.tier === "premium_2"
                ? settings.premium2CoinSurcharge
                : settings.premium1CoinSurcharge;

            return (
              <div
                key={tpl.id}
                className="w-full shrink-0 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
                style={{
                  borderTop: `4px solid ${pal.primary}`,
                }}
              >
                <div className="lg:col-span-7">
                  <TemplateSpecimenCanvas template={tpl} />
                </div>

                <div className="lg:col-span-5 space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="gl-status-chip gl-status-neutral">
                      {cat?.name || tpl.categorySlug}
                    </span>
                    <span
                      className={`gl-status-chip ${
                        tpl.tier === "free"
                          ? "gl-status-success"
                          : "gl-status-warn"
                      }`}
                    >
                      {tpl.tier === "free"
                        ? "Dasar (+0 Koin)"
                        : `Premium (+${surcharge} Koin)`}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-serif-heading text-2xl font-bold text-[var(--gl-text)]">
                      {tpl.name}
                    </h3>
                    <p className="text-xs font-medium text-[var(--gl-text-secondary)]">
                      Tata Letak: {getTemplateLayoutLabel(tpl.componentKey)} · Motif: {pal.motifLabel} · Font: {pal.fontLabel}
                    </p>
                  </div>

                  <p className="text-sm text-[var(--gl-text-secondary)] leading-relaxed">
                    {tpl.description}
                  </p>

                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-xs text-[var(--gl-text-muted)]">
                      Palet:
                    </span>
                    {[pal.primary, pal.secondary, pal.gold].map((hex, i) => (
                      <span
                        key={i}
                        className="w-4 h-4 rounded-full border border-[var(--gl-border-card)]"
                        style={{ backgroundColor: hex }}
                        aria-hidden="true"
                      />
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => onUseTemplate(tpl.id)}
                      className="gl-btn-secondary text-sm"
                    >
                      Pakai Template
                    </button>
                    <button
                      type="button"
                      onClick={() => onPreview(tpl)}
                      className="gl-btn-ghost text-sm"
                    >
                      Pratinjau Penuh →
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dot Indicators */}
      <div
        className="flex flex-wrap items-center justify-center gap-2"
        role="tablist"
        aria-label="Pilih slide template"
      >
        {templates.map((tpl, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={tpl.id}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`Tampilkan template ${tpl.name}`}
              onClick={() => setActiveIndex(idx)}
              className={`h-2.5 rounded-full transition-all cursor-pointer ${
                active
                  ? "w-8 bg-[var(--gl-primary)]"
                  : "w-2.5 bg-[var(--gl-border-input)] hover:bg-[var(--gl-border-hover)]"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
