"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useInvitme } from "@/context/InvitmeContext";
import { EVENT_CATEGORIES } from "@/lib/initial-data";
import {
  EventCategorySlug,
  InvitationTemplate,
  TemplateTier,
} from "@/types/invitme";
import {
  InvitationPreviewCard,
  THEME_COLOR_PALETTES,
  TemplateSpecimenCanvas,
  getTemplateLayoutLabel,
} from "@/components/InvitationPreviewCard";
import { UIStateWrapper } from "@/components/UIStateView";
import { TemplateCatalogSlider } from "@/components/TemplateCatalogSlider";
import { SlideReveal } from "@/components/SlideReveal";

export default function HomePage() {
  const router = useRouter();
  const {
    templates,
    coinPackages,
    currentUser,
    getUserFreeQuotaRemaining,
    getUserCoinBalance,
    createDraftInvitation,
    settings,
  } = useInvitme();

  const [selectedCategory, setSelectedCategory] = useState<
    EventCategorySlug | "all"
  >("all");
  const [selectedTier, setSelectedTier] = useState<TemplateTier | "all">("all");
  const [catalogViewMode, setCatalogViewMode] = useState<"slider" | "grid">(
    "slider"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [heroTemplateId, setHeroTemplateId] = useState("tpl-01");
  const [previewModalTemplate, setPreviewModalTemplate] =
    useState<InvitationTemplate | null>(null);

  const [calcHasFreeQuota, setCalcHasFreeQuota] = useState(true);
  const [calcTier, setCalcTier] = useState<TemplateTier>("premium_1");
  const [calcExtendMonths, setCalcExtendMonths] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewModalTemplate(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const activeTemplates = useMemo(
    () => templates.filter((t) => t.isActive),
    [templates]
  );

  const freeTemplatesCount = useMemo(
    () => activeTemplates.filter((t) => t.tier === "free").length,
    [activeTemplates]
  );

  const filteredTemplates = useMemo(() => {
    return activeTemplates.filter((tpl) => {
      if (selectedCategory !== "all" && tpl.categorySlug !== selectedCategory) {
        return false;
      }
      if (selectedTier !== "all" && tpl.tier !== selectedTier) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          tpl.name.toLowerCase().includes(q) ||
          tpl.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [activeTemplates, selectedCategory, selectedTier, searchQuery]);

  const heroTemplate =
    activeTemplates.find((t) => t.id === heroTemplateId) || activeTemplates[0];

  const handleUseTemplate = (templateId: string) => {
    if (!currentUser) {
      router.push("/login?next=/dashboard/new");
      return;
    }
    const created = createDraftInvitation(templateId);
    if (created) {
      router.push(`/editor/${created.id}`);
    }
  };

  const simulatedCoinTotal = useMemo(() => {
    const base = calcHasFreeQuota ? 0 : settings.baseInvitationCoinCost;
    const surcharge =
      calcTier === "premium_1"
        ? settings.premium1CoinSurcharge
        : calcTier === "premium_2"
        ? settings.premium2CoinSurcharge
        : 0;
    const ext = calcExtendMonths ? settings.extensionCoinCost : 0;
    return base + surcharge + ext;
  }, [calcHasFreeQuota, calcTier, calcExtendMonths, settings]);

  const freeQuotaRemaining = currentUser
    ? getUserFreeQuotaRemaining(currentUser.id)
    : settings.defaultFreeQuota;
  const userBalance = currentUser ? getUserCoinBalance(currentUser.id) : 0;

  const starterPackage =
    coinPackages.find((p) => p.id === "pkg-starter") || coinPackages[0];
  const popularPackage =
    coinPackages.find((p) => p.highlightLabel === "Populer") ||
    coinPackages[1] ||
    coinPackages[0];

  const productFaqs = [
    {
      q: "Kapan kuota gratis atau koin digunakan?",
      a: "Kuota gratis maupun koin hanya digunakan saat Anda menerbitkan tautan undangan publik. Selama berstatus draf, Anda bebas mengisi acara, mengatur galeri foto, dan mencoba seluruh template tanpa biaya.",
    },
    {
      q: "Jika undangan yang sudah terbit dihapus, apakah kuota gratis kembali?",
      a: `Tidak. Setiap akun memperoleh ${settings.defaultFreeQuota} kuota undangan gratis. Menghapus undangan yang sudah diterbitkan tidak mengembalikan kuota gratis maupun koin yang telah digunakan.`,
    },
    {
      q: "Bagaimana jika saya memiliki kuota gratis tetapi memilih template Premium?",
      a: `Kuota gratis menanggung biaya dasar undangan (senilai ${settings.baseInvitationCoinCost} koin). Jika Anda memilih template Premium (+${settings.premium1CoinSurcharge} koin) atau Premium Plus (+${settings.premium2CoinSurcharge} koin), Anda cukup membayar selisih koin templatenya saja.`,
    },
    {
      q: "Berapa lama masa aktif tautan undangan setelah acara selesai?",
      a: `Undangan tetap aktif hingga ${settings.activeDaysAfterEvent} hari setelah tanggal acara berlangsung. Setelah itu, Anda dapat memperpanjang masa aktif kapan saja dengan ${settings.extensionCoinCost} koin untuk tambahan ${settings.extensionMonths} bulan.`,
    },
    {
      q: "Apakah saldo koin memiliki masa berlaku?",
      a: "Saldo koin tidak memiliki masa kedaluwarsa. Paket koin yang baru dibeli dan belum digunakan sama sekali dapat diajukan pengembalian dana dalam waktu 7 hari sejak pembelian.",
    },
  ];

  const getTemplateSurchargeLabel = (tier: TemplateTier) => {
    if (tier === "free") return "Dasar";
    if (tier === "premium_2")
      return `Premium Plus (+${settings.premium2CoinSurcharge} Koin)`;
    return `Premium (+${settings.premium1CoinSurcharge} Koin)`;
  };

  return (
    <div className="space-y-16 md:space-y-24 pb-8">
      {/* Section 1: Hero */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 md:pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-6 space-y-6">
            <h1 className="font-serif-heading text-display-gl text-[var(--gl-text)]">
              Undangan Digital yang Tenang dan Rapi, Bayar Hanya Saat Siap Dibagikan
            </h1>

            <p className="text-base sm:text-lg text-[var(--gl-text-secondary)] leading-relaxed">
              Susun sendiri undangan pernikahan, ulang tahun, aqiqah, wisuda, hingga acara kolega. Setiap akun langsung mendapatkan{" "}
              <strong className="text-[var(--gl-text)]">
                {settings.defaultFreeQuota} kuota undangan gratis
              </strong>{" "}
              dan akses ke{" "}
              <strong className="text-[var(--gl-text)]">
                {freeTemplatesCount} template dasar
              </strong>{" "}
              lengkap dengan konfirmasi kehadiran dan ucapan tamu.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/dashboard/new"
                className={
                  previewModalTemplate
                    ? "gl-btn-secondary text-base"
                    : "gl-btn-primary text-base"
                }
              >
                Buat Undangan Gratis
              </Link>
              <a
                href="#katalog-template"
                className="gl-btn-ghost text-base px-4"
              >
                Lihat Katalog Template
              </a>
            </div>

            <div className="pt-4 border-t border-[var(--gl-border-card)] space-y-2.5 text-xs sm:text-sm text-[var(--gl-text-secondary)]">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <span className="inline-flex items-center gap-1.5 font-medium text-[var(--gl-text)]">
                  <span className="text-[var(--gl-primary-text)]">✓</span>
                  {settings.defaultFreeQuota} Kuota Undangan Gratis
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-[var(--gl-text)]">
                  <span className="text-[var(--gl-primary-text)]">✓</span>
                  Bebas Ganti Template Saat Draf
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-[var(--gl-text)]">
                  <span className="text-[var(--gl-primary-text)]">✓</span>
                  Aktif {settings.activeDaysAfterEvent} Hari Pasca Acara
                </span>
              </div>
              <p className="text-xs text-[var(--gl-text-muted)]">
                Status akun ({currentUser ? currentUser.name : "Tamu"}): sisa{" "}
                <strong className="font-mono-code text-[var(--gl-text)]">
                  {freeQuotaRemaining}/{settings.defaultFreeQuota}
                </strong>{" "}
                kuota gratis · saldo{" "}
                <strong className="font-mono-code text-[var(--gl-text)]">
                  {userBalance} koin
                </strong>
                {starterPackage
                  ? ` (mulai Rp ${starterPackage.pricePerCoinIdr.toLocaleString("id-ID")}/koin)`
                  : ""}
              </p>
            </div>
          </div>

          {/* Right Column: Live Miniature Preview */}
          <div className="lg:col-span-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <span className="text-xs font-medium text-[var(--gl-text-secondary)]">
                Pratinjau desain
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "tpl-01", label: "Pernikahan" },
                  { id: "tpl-04", label: "Ulang Tahun" },
                  { id: "tpl-08", label: "Premium" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setHeroTemplateId(tab.id)}
                    data-selected={heroTemplateId === tab.id}
                    className="gl-filter-chip text-xs min-h-[36px] py-1 px-3"
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {heroTemplate && (
              <InvitationPreviewCard
                template={heroTemplate}
                data={heroTemplate.defaultData}
                slug={heroTemplate.slug}
                compactMode={true}
                allowPrimaryButton={false}
              />
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs px-1">
              <span className="text-[var(--gl-text-secondary)]">
                Ingin melihat tampilan halaman tamu secara utuh?
              </span>
              <Link
                href="/rina-adhi?to=Bpk.+Hendra+Wijaya"
                className="font-medium text-[var(--gl-primary-text)] hover:underline underline-offset-4 py-1"
              >
                Buka Contoh Undangan Tamu →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Template Catalog */}
      <section
        id="katalog-template"
        className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-serif-heading text-headline-gl text-[var(--gl-text)]">
              Katalog Template Undangan
            </h2>
            <p className="text-sm sm:text-base text-[var(--gl-text-secondary)] max-w-[60ch] leading-relaxed">
              Pilih template sesuai jenis acara Anda. Seluruh data acara tersimpan terpisah dari tampilan, sehingga Anda dapat berganti template kapan saja dari&nbsp;editor.
            </p>
          </div>

          <div className="w-full lg:w-72">
            <label
              htmlFor="catalog-search"
              className="block text-xs font-medium text-[var(--gl-text-secondary)] mb-1.5"
            >
              Cari Template
            </label>
            <input
              id="catalog-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama atau tema acara..."
              className="gl-input text-sm"
            />
          </div>
        </div>

        {/* Category & Tier Filter Chips */}
        <div className="gl-card p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              data-selected={selectedCategory === "all"}
              className="gl-filter-chip"
            >
              Semua Acara ({activeTemplates.length})
            </button>
            {EVENT_CATEGORIES.map((cat) => {
              const count = activeTemplates.filter(
                (t) => t.categorySlug === cat.slug
              ).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.slug)}
                  data-selected={selectedCategory === cat.slug}
                  className="gl-filter-chip"
                >
                  {cat.name} ({count})
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--gl-border-card)]">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { val: "all", label: "Semua Tingkat" },
                  { val: "free", label: "Dasar (Tanpa Tambahan Koin)" },
                  {
                    val: "premium_1",
                    label: `Premium (+${settings.premium1CoinSurcharge} Koin)`,
                  },
                  {
                    val: "premium_2",
                    label: `Premium Plus (+${settings.premium2CoinSurcharge} Koin)`,
                  },
                ] as const
              ).map((t) => (
                <button
                  key={t.val}
                  type="button"
                  onClick={() => setSelectedTier(t.val)}
                  data-selected={selectedTier === t.val}
                  className="gl-filter-chip"
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div
              className="flex items-center gap-1.5"
              role="group"
              aria-label="Mode tampilan katalog"
            >
              <button
                type="button"
                aria-pressed={catalogViewMode === "slider"}
                data-selected={catalogViewMode === "slider"}
                onClick={() => setCatalogViewMode("slider")}
                className="gl-filter-chip text-xs"
              >
                Mode Slide
              </button>
              <button
                type="button"
                aria-pressed={catalogViewMode === "grid"}
                data-selected={catalogViewMode === "grid"}
                onClick={() => setCatalogViewMode("grid")}
                className="gl-filter-chip text-xs"
              >
                Mode Grid
              </button>
            </div>
          </div>
        </div>

        <UIStateWrapper
          loadingText="Memuat katalog template..."
          emptyTitle="Tidak Ada Template yang Cocok"
          emptyDescription="Coba ubah kategori acara, tingkat template, atau kata kunci pencarian."
          emptyActionLabel="Tampilkan Semua Template"
          onEmptyAction={() => {
            setSelectedCategory("all");
            setSelectedTier("all");
            setSearchQuery("");
          }}
          errorTitle="Gagal Memuat Katalog Template"
          errorDescription="Terjadi kendala saat mengambil daftar template. Silakan muat ulang tampilan."
          isDataEmpty={filteredTemplates.length === 0}
        >
          {catalogViewMode === "slider" ? (
            <SlideReveal direction="up">
              <TemplateCatalogSlider
                templates={filteredTemplates}
                onPreview={setPreviewModalTemplate}
                onUseTemplate={handleUseTemplate}
              />
            </SlideReveal>
          ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTemplates.map((tpl) => {
              const catName =
                EVENT_CATEGORIES.find((c) => c.slug === tpl.categorySlug)
                  ?.name || tpl.categorySlug;
              const pal =
                THEME_COLOR_PALETTES[tpl.componentKey] ||
                THEME_COLOR_PALETTES["botanical-ivory"];
              return (
                <div
                  key={tpl.id}
                  className="gl-card p-6 flex flex-col justify-between space-y-6"
                  style={{
                    borderTopColor: pal.primary,
                    borderTopWidth: "3px",
                  }}
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[var(--gl-text)]">
                          {catName}
                        </span>
                        <div className="flex items-center gap-1" aria-hidden="true">
                          <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: pal.primary }} />
                          <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: pal.secondary }} />
                          <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: pal.gold }} />
                        </div>
                      </div>
                      <span
                        className={`gl-status-chip ${
                          tpl.tier === "free"
                            ? "gl-status-success"
                            : "gl-status-warn"
                        }`}
                      >
                        {getTemplateSurchargeLabel(tpl.tier)}
                      </span>
                    </div>

                    <div className="py-3 border-y border-[var(--gl-border-card)] text-center space-y-2">
                      <TemplateSpecimenCanvas template={tpl} />
                      <div className="flex items-center justify-between px-1 pt-1 text-xs">
                        <span className="px-2.5 py-1 rounded font-mono-code text-xs font-semibold" style={{ backgroundColor: pal.stageFill, color: pal.primary }}>
                          Layout: {getTemplateLayoutLabel(tpl.componentKey)}
                        </span>
                        <span className="text-[var(--gl-text-secondary)] text-xs font-medium">
                          {tpl.defaultData.eventDate}
                        </span>
                      </div>
                      <p className="font-serif-heading text-sm font-bold text-[var(--gl-text)]">
                        {tpl.defaultData.hostPrimary}
                        {tpl.defaultData.hostSecondary
                          ? ` & ${tpl.defaultData.hostSecondary}`
                          : ""}
                      </p>
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-serif-heading text-lg font-bold text-[var(--gl-text)]">
                          {tpl.name}
                        </h3>
                        {tpl.badgeLabel && (
                          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[var(--gl-primary-soft)] text-[var(--gl-primary-text)] border border-[var(--gl-primary)]">
                            {tpl.badgeLabel}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-[var(--gl-text-secondary)] mt-1 leading-relaxed">
                        {tpl.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[var(--gl-border-card)] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewModalTemplate(tpl)}
                      className="gl-btn-ghost text-xs px-3 py-2"
                    >
                      Pratinjau
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUseTemplate(tpl.id)}
                      className="gl-btn-secondary text-xs"
                    >
                      Pakai Template
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          )}
        </UIStateWrapper>
      </section>

      {/* Section 3: How It Works */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="max-w-xl space-y-2">
          <h2 className="font-serif-heading text-headline-gl text-[var(--gl-text)]">
            Empat Langkah Menyusun Undangan
          </h2>
          <p className="text-sm sm:text-base text-[var(--gl-text-secondary)] max-w-[60ch] leading-relaxed">
            Susun seluruh isi undangan Anda terlebih dahulu dengan tenang sebelum memutuskan untuk&nbsp;menerbitkannya.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              step: "Langkah 1",
              title: "Pilih Template & Isi Draf",
              desc: `Coba semua template yang tersedia. Perubahan teks, jadwal acara, peta lokasi, dan galeri foto tersimpan otomatis sebagai draf.`,
              meta: "0 Koin",
            },
            {
              step: "Langkah 2",
              title: "Terbitkan Tautan Unik",
              desc: `Saat siap dibagikan, sistem menampilkan rincian biaya secara transparan sebelum memotong kuota gratis atau saldo koin Anda.`,
              meta: `Kuota Gratis / ${settings.baseInvitationCoinCost} Koin`,
            },
            {
              step: "Langkah 3",
              title: "Bagikan & Pantau Tamu",
              desc: `Bagikan tautan personal ke WhatsApp. Tamu dapat langsung membuka undangan di ponsel dan mengisi konfirmasi kehadiran serta doa.`,
              meta: `Aktif ${settings.activeDaysAfterEvent} Hari Pasca Acara`,
            },
            {
              step: "Langkah 4",
              title: "Arsip atau Perpanjang",
              desc: `Setelah masa aktif berakhir, data tamu tetap tersimpan di dashboard dan masa aktif undangan dapat diperpanjang kapan saja.`,
              meta: `${settings.extensionCoinCost} Koin / +${settings.extensionMonths} Bulan`,
            },
          ].map((item) => (
            <div
              key={item.step}
              className="gl-card p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <span className="text-xs font-semibold text-[var(--gl-primary-text)]">
                  {item.step}
                </span>
                <h3 className="font-serif-heading text-base font-bold text-[var(--gl-text)]">
                  {item.title}
                </h3>
                <p className="text-sm text-[var(--gl-text-secondary)] leading-relaxed">
                  {item.desc}
                </p>
              </div>
              <div className="pt-3 border-t border-[var(--gl-border-card)]">
                <span className="gl-status-chip gl-status-neutral">
                  {item.meta}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 4: Coin Packages & Cost Calculator */}
      <section
        id="paket-koin"
        className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12"
      >
        <div className="max-w-xl space-y-2">
          <h2 className="font-serif-heading text-headline-gl text-[var(--gl-text)]">
            Paket Koin Sekali Beli Tanpa Langganan
          </h2>
          <p className="text-sm sm:text-base text-[var(--gl-text-secondary)] max-w-[60ch] leading-relaxed">
            Koin hanya dibutuhkan jika Anda memilih template premium, menerbitkan lebih dari {settings.defaultFreeQuota} undangan, atau memperpanjang masa&nbsp;aktif.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {coinPackages
            .filter((p) => p.isActive)
            .map((pkg) => (
              <div
                key={pkg.id}
                className="gl-card p-6 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-serif-heading text-lg font-bold text-[var(--gl-text)]">
                      {pkg.name}
                    </h3>
                    {pkg.highlightLabel && (
                      <span className="gl-status-chip gl-status-success">
                        {pkg.highlightLabel}
                      </span>
                    )}
                  </div>

                  <div className="py-3 border-y border-[var(--gl-border-card)] space-y-0.5">
                    <span className="font-mono-code text-2xl font-bold text-[var(--gl-primary-text)] block">
                      {pkg.coins} Koin
                    </span>
                    <span className="font-serif-heading text-base font-bold text-[var(--gl-text)] block">
                      Rp {pkg.priceIdr.toLocaleString("id-ID")}
                    </span>
                    <span className="block text-xs text-[var(--gl-text-secondary)]">
                      Rp {pkg.pricePerCoinIdr.toLocaleString("id-ID")} / koin
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-[var(--gl-text-secondary)] leading-relaxed">
                    {pkg.suitableFor}
                  </p>
                </div>

                <Link
                  href={`/dashboard/coins?package=${pkg.id}`}
                  className="gl-btn-ghost text-sm w-full border border-[var(--gl-border-card)]"
                >
                  Pilih {pkg.coins} Koin
                </Link>
              </div>
            ))}
        </div>

        {/* Interactive Coin Cost Simulator */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 gl-card p-6 space-y-6">
            <div>
              <h3 className="font-serif-heading text-lg font-bold text-[var(--gl-text)]">
                Kalkulator Kebutuhan Koin
              </h3>
              <p className="text-xs text-[var(--gl-text-secondary)] mt-1">
                Perkirakan jumlah koin yang dibutuhkan sebelum menerbitkan undangan Anda.
              </p>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <span className="block font-medium mb-1.5">
                  Status kuota gratis akun ({settings.defaultFreeQuota} undangan pertama)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setCalcHasFreeQuota(true)}
                    data-selected={calcHasFreeQuota}
                    className="gl-filter-chip justify-center text-xs"
                  >
                    Masih Ada Kuota Gratis (0 Koin)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCalcHasFreeQuota(false)}
                    data-selected={!calcHasFreeQuota}
                    className="gl-filter-chip justify-center text-xs"
                  >
                    Kuota Habis ({settings.baseInvitationCoinCost} Koin)
                  </button>
                </div>
              </div>

              <div>
                <span className="block font-medium mb-1.5">
                  Tingkat template yang dipilih
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setCalcTier("free")}
                    data-selected={calcTier === "free"}
                    className="gl-filter-chip justify-center text-xs"
                  >
                    Dasar (+0)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCalcTier("premium_1")}
                    data-selected={calcTier === "premium_1"}
                    className="gl-filter-chip justify-center text-xs"
                  >
                    Premium (+{settings.premium1CoinSurcharge})
                  </button>
                  <button
                    type="button"
                    onClick={() => setCalcTier("premium_2")}
                    data-selected={calcTier === "premium_2"}
                    className="gl-filter-chip justify-center text-xs"
                  >
                    Premium Plus (+{settings.premium2CoinSurcharge})
                  </button>
                </div>
              </div>

              <div>
                <label className="inline-flex items-center gap-2.5 cursor-pointer min-h-[40px] text-xs sm:text-sm">
                  <input
                    type="checkbox"
                    checked={calcExtendMonths}
                    onChange={(e) => setCalcExtendMonths(e.target.checked)}
                    className="w-4 h-4 accent-[var(--gl-primary)]"
                  />
                  <span>
                    Tambahkan perpanjangan masa aktif +{settings.extensionMonths} bulan (+{settings.extensionCoinCost} koin)
                  </span>
                </label>
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--gl-border-card)] flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="block text-xs text-[var(--gl-text-secondary)]">
                  Estimasi saat diterbitkan
                </span>
                <strong className="font-mono-code text-xl text-[var(--gl-primary-text)]">
                  {simulatedCoinTotal} Koin
                </strong>
                {popularPackage && (
                  <span className="block text-xs text-[var(--gl-text-secondary)]">
                    {simulatedCoinTotal === 0
                      ? "Rp 0 (Memakai kuota gratis)"
                      : `Setara ~Rp ${(
                          simulatedCoinTotal * popularPackage.pricePerCoinIdr
                        ).toLocaleString("id-ID")} pada paket ${
                          popularPackage.name
                        }`}
                  </span>
                )}
              </div>
              <Link href="/dashboard/new" className="gl-btn-ghost text-xs border border-[var(--gl-border-card)]">
                Mulai Susun Draf →
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 gl-card p-6 space-y-3 overflow-x-auto">
            <h3 className="font-serif-heading text-lg font-bold text-[var(--gl-text)]">
              Rincian Penggunaan Koin
            </h3>
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[var(--gl-border-card)] text-[var(--gl-text-secondary)]">
                  <th className="py-2.5 pr-3 font-medium">Keperluan</th>
                  <th className="py-2.5 pl-3 font-medium text-right">Koin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--gl-border-card)]">
                <tr>
                  <td className="py-3 pr-3">
                    Menerbitkan {settings.defaultFreeQuota} undangan pertama dengan template dasar
                  </td>
                  <td className="py-3 pl-3 font-mono-code font-semibold text-[var(--gl-primary-text)] text-right">
                    0 Koin
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-3">
                    Menerbitkan undangan baru setelah kuota gratis habis
                  </td>
                  <td className="py-3 pl-3 font-mono-code font-semibold text-right">
                    {settings.baseInvitationCoinCost} Koin
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-3">
                    Tambahan penggunaan template Premium
                  </td>
                  <td className="py-3 pl-3 font-mono-code font-semibold text-right">
                    +{settings.premium1CoinSurcharge} Koin
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-3">
                    Tambahan penggunaan template Premium Plus
                  </td>
                  <td className="py-3 pl-3 font-mono-code font-semibold text-right">
                    +{settings.premium2CoinSurcharge} Koin
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-3">
                    Perpanjangan masa aktif undangan (+{settings.extensionMonths} bulan)
                  </td>
                  <td className="py-3 pl-3 font-mono-code font-semibold text-right">
                    {settings.extensionCoinCost} Koin
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Section 5: FAQ */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="space-y-1.5">
          <h2 className="font-serif-heading text-headline-gl text-[var(--gl-text)]">
            Pertanyaan yang Sering Diajukan
          </h2>
          <p className="text-sm text-[var(--gl-text-secondary)]">
            Penjelasan singkat mengenai kuota gratis, penggunaan koin, dan masa aktif undangan.
          </p>
        </div>

        <div className="space-y-3">
          {productFaqs.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={faq.q} className="gl-card p-0 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full text-left px-6 py-4 min-h-[52px] flex items-center justify-between gap-4 font-serif-heading text-base font-bold text-[var(--gl-text)] hover:bg-[var(--gl-bg)] cursor-pointer transition-colors"
                >
                  <span>{faq.q}</span>
                  <span className="text-xs font-sans font-medium text-[var(--gl-primary-text)] shrink-0">
                    {isOpen ? "Tutup" : "Lihat"}
                  </span>
                </button>
                {isOpen && (
                  <div className="px-6 pb-4 pt-2 text-sm text-[var(--gl-text-secondary)] border-t border-[var(--gl-border-card)] bg-[var(--gl-bg)] leading-relaxed">
                    <p className="max-w-[60ch]">{faq.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Template Preview Modal */}
      {previewModalTemplate && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-modal-title"
          onClick={() => setPreviewModalTemplate(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: "var(--gl-scrim)" }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[var(--gl-surface)] border border-[var(--gl-border-card)] rounded-xl max-w-3xl w-full max-h-[90dvh] overflow-y-auto p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--gl-border-card)] pb-3">
              <div>
                <p className="text-xs text-[var(--gl-text-secondary)]">
                  Pratinjau Template
                </p>
                <h3
                  id="demo-modal-title"
                  className="font-serif-heading text-xl font-bold"
                >
                  {previewModalTemplate.name}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  autoFocus
                  onClick={() => setPreviewModalTemplate(null)}
                  className="gl-btn-ghost text-xs px-3 py-1.5 min-h-[40px]"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const id = previewModalTemplate.id;
                    setPreviewModalTemplate(null);
                    handleUseTemplate(id);
                  }}
                  className="gl-btn-primary text-xs"
                >
                  Gunakan Template Ini
                </button>
              </div>
            </div>

            <InvitationPreviewCard
              template={previewModalTemplate}
              data={previewModalTemplate.defaultData}
              slug={previewModalTemplate.slug}
              isDraftWatermark={true}
              allowPrimaryButton={false}
            />
          </div>
        </div>
      )}
    </div>
  );
}
