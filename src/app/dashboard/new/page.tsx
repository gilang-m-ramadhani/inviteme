"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useInvitme } from "@/context/InvitmeContext";
import { EVENT_CATEGORIES } from "@/lib/initial-data";
import { EventCategorySlug } from "@/types/invitme";
import { UIStateWrapper } from "@/components/UIStateView";
import {
  THEME_COLOR_PALETTES,
  TemplateSpecimenCanvas,
  getTemplateLayoutLabel,
} from "@/components/InvitationPreviewCard";

function NewInvitationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const templateParam = searchParams.get("template");
  const {
    templates,
    currentUser,
    getPublishCostBreakdown,
    createDraftInvitation,
    settings,
  } = useInvitme();

  const [selectedCategory, setSelectedCategory] = useState<
    EventCategorySlug | "all"
  >("all");
  const [customTitle, setCustomTitle] = useState("");
  const [selectedTemplateId, setSelectedTemplateId] = useState(
    templateParam || "tpl-01"
  );

  useEffect(() => {
    if (templateParam && templates.some((t) => t.id === templateParam)) {
      setSelectedTemplateId(templateParam);
    }
  }, [templateParam, templates]);

  const activeTemplates = useMemo(
    () =>
      templates.filter(
        (t) =>
          t.isActive &&
          (selectedCategory === "all" || t.categorySlug === selectedCategory)
      ),
    [templates, selectedCategory]
  );

  const selectedTemplate =
    templates.find((t) => t.id === selectedTemplateId) ||
    activeTemplates[0] ||
    templates[0];

  const costBreakdown = currentUser
    ? getPublishCostBreakdown(currentUser.id, selectedTemplate.id)
    : null;

  if (!currentUser) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="gl-card p-8 space-y-4">
          <h1 className="font-serif-heading text-2xl font-bold text-[var(--gl-text)]">
            Masuk untuk Membuat Undangan Baru
          </h1>
          <p className="text-sm text-[var(--gl-text-secondary)] max-w-md mx-auto">
            Setiap akun mendapatkan {settings.defaultFreeQuota} kuota undangan gratis dengan draf yang tersimpan otomatis.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <Link
              href="/login?next=/dashboard/new"
              className="gl-btn-primary text-sm"
            >
              Masuk ke Akun
            </Link>
            <Link href="/" className="gl-btn-ghost text-sm">
              Kembali ke Katalog
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const [createError, setCreateError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const handleCreateDraft = async (tplId: string) => {
    setCreating(true);
    setCreateError(null);
    const res = await createDraftInvitation(tplId, customTitle);
    setCreating(false);
    if (res.ok && res.invitation) {
      router.push(`/editor/${res.invitation.id}`);
    } else {
      setCreateError(res.message);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-12 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[var(--gl-border-card)] pb-6">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[var(--gl-text-secondary)]">
            Buat Undangan Baru
          </p>
          <h1 className="font-serif-heading text-2xl sm:text-3xl font-bold text-[var(--gl-text)]">
            Pilih Desain Template
          </h1>
          <p className="text-sm text-[var(--gl-text-secondary)] max-w-2xl leading-relaxed">
            Anda bebas mencoba seluruh template gratis maupun premium di editor. Kuota gratis atau koin baru akan digunakan saat undangan diterbitkan.
          </p>
        </div>
        <Link href="/dashboard" className="gl-btn-ghost text-sm shrink-0">
          ← Kembali ke Dashboard
        </Link>
      </div>

      {/* Custom Title + Selected Template Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 gl-card p-6 space-y-6">
          <div>
            <label
              htmlFor="new-inv-title"
              className="block text-sm font-medium mb-1.5"
            >
              Judul Acara (Opsional, dapat diubah di Editor)
            </label>
            <input
              id="new-inv-title"
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="Contoh: Pernikahan Rina & Adhi / Syukuran Aqiqah Alesha"
              className="gl-input text-sm"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-[var(--gl-text-secondary)]">
              Kategori Acara
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                data-selected={selectedCategory === "all"}
                className="gl-filter-chip"
              >
                Semua Kategori
              </button>
              {EVENT_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.slug)}
                  data-selected={selectedCategory === cat.slug}
                  className="gl-filter-chip"
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Selected Template Summary */}
        <div className="lg:col-span-5 gl-card p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--gl-text-secondary)]">
              Template Dipilih
            </span>
            <span className="gl-status-chip gl-status-success">
              Menyusun Draf Gratis
            </span>
          </div>
          <h2 className="font-serif-heading text-lg font-bold text-[var(--gl-text)]">
            {selectedTemplate.name}
          </h2>
          {costBreakdown && (
            <div className="text-xs space-y-1.5 py-3 border-y border-[var(--gl-border-card)]">
              <div className="flex justify-between">
                <span className="text-[var(--gl-text-secondary)]">
                  Biaya Dasar Undangan
                </span>
                <strong className="font-mono-code">
                  {costBreakdown.usesFreeQuota
                    ? "0 Koin (Kuota Gratis)"
                    : `${costBreakdown.baseCoinCost} Koin`}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--gl-text-secondary)]">
                  Tambahan Template
                </span>
                <strong className="font-mono-code">
                  +{costBreakdown.surchargeCoinCost} Koin
                </strong>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-[var(--gl-border-card)] text-sm">
                <span className="font-semibold">Estimasi Saat Publish</span>
                <strong className="font-mono-code text-[var(--gl-primary-text)]">
                  {costBreakdown.totalCoinsRequired} Koin
                </strong>
              </div>
            </div>
          )}
          {createError && (
            <p
              role="alert"
              className="text-xs font-medium text-[var(--gl-chip-error-text)]"
            >
              {createError}
            </p>
          )}

          <button
            type="button"
            disabled={settings.maintenanceMode || creating}
            onClick={() => handleCreateDraft(selectedTemplate.id)}
            className="gl-btn-primary text-sm w-full"
          >
            {creating ? "Menyiapkan Editor..." : "Lanjut ke Editor"}
          </button>
        </div>
      </div>

      <UIStateWrapper
        loadingText="Memuat daftar template..."
        emptyTitle="Tidak Ada Template pada Kategori Ini"
        emptyDescription="Silakan pilih kategori acara lainnya."
        emptyActionLabel="Tampilkan Semua Template"
        onEmptyAction={() => setSelectedCategory("all")}
        errorTitle="Gagal Memuat Daftar Template"
        errorDescription="Terjadi kendala saat memuat daftar template."
        isDataEmpty={activeTemplates.length === 0}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeTemplates.map((tpl) => {
            const isSelected = tpl.id === selectedTemplate.id;
            const cat = EVENT_CATEGORIES.find(
              (c) => c.slug === tpl.categorySlug
            );
            const surcharge =
              tpl.tier === "free"
                ? 0
                : tpl.tier === "premium_2"
                ? settings.premium2CoinSurcharge
                : settings.premium1CoinSurcharge;
            const pal =
              THEME_COLOR_PALETTES[tpl.componentKey] ||
              THEME_COLOR_PALETTES["botanical-ivory"];
            return (
              <div
                key={tpl.id}
                className={`gl-card p-6 flex flex-col justify-between space-y-4 ${
                  isSelected ? "border-[var(--gl-primary)]" : ""
                }`}
                style={{
                  borderTopColor: pal.primary,
                  borderTopWidth: "3px",
                }}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[var(--gl-text)]">
                        {cat?.name}
                      </span>
                      <div className="flex items-center gap-1" aria-hidden="true">
                        <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: pal.primary }} />
                        <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: pal.secondary }} />
                        <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: pal.gold }} />
                      </div>
                    </div>
                    {surcharge === 0 ? (
                      <span className="gl-status-chip gl-status-success">
                        Dasar (+0 Koin)
                      </span>
                    ) : (
                      <span className="gl-status-chip gl-status-warn">
                        {tpl.tier === "premium_2" ? "Premium Plus" : "Premium"}{" "}
                        (+{surcharge} Koin)
                      </span>
                    )}
                  </div>

                  <div className="py-3 border-y border-[var(--gl-border-card)] text-center space-y-2">
                    <TemplateSpecimenCanvas template={tpl} />
                    <div className="flex items-center justify-between px-1 text-xs">
                      <span className="px-2.5 py-1 rounded font-mono-code text-xs font-semibold" style={{ backgroundColor: pal.stageFill, color: pal.primary }}>
                        Layout: {getTemplateLayoutLabel(tpl.componentKey)}
                      </span>
                      <span className="font-serif-heading text-sm font-bold text-[var(--gl-text)] truncate max-w-[150px]">
                        {tpl.defaultData.hostPrimary}
                      </span>
                    </div>
                  </div>

                  <h3 className="font-serif-heading text-lg font-bold text-[var(--gl-text)]">
                    {tpl.name}
                  </h3>
                  <p className="text-sm text-[var(--gl-text-secondary)] leading-relaxed">
                    {tpl.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--gl-border-card)] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedTemplateId(tpl.id)}
                    className="gl-btn-ghost text-xs px-3 py-2"
                  >
                    {isSelected ? "Dipilih" : "Pilih Desain"}
                  </button>
                  <button
                    type="button"
                    disabled={settings.maintenanceMode}
                    onClick={() => handleCreateDraft(tpl.id)}
                    className="gl-btn-secondary text-xs"
                  >
                    Buka Editor
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </UIStateWrapper>
    </div>
  );
}

export default function NewInvitationPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-6xl mx-auto px-4 py-12 text-center text-sm text-[var(--gl-text-secondary)]">
          Memuat pilihan template...
        </div>
      }
    >
      <NewInvitationContent />
    </Suspense>
  );
}
