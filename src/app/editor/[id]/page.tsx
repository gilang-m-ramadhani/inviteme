"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useInvitme } from "@/context/InvitmeContext";
import { ROYALTY_FREE_TRACKS } from "@/lib/initial-data";
import {
  InvitationPreviewCard,
  TemplateSpecimenCanvas,
} from "@/components/InvitationPreviewCard";
import { GuestBlastDrawer } from "@/components/GuestBlastDrawer";

export default function EditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const {
    currentUser,
    invitations,
    templates,
    rsvps,
    wishes,
    getPublishCostBreakdown,
    checkSlugAvailability,
    updateInvitationDraft,
    publishInvitation,
    submitGuestRsvp,
    submitGuestWish,
    settings,
  } = useInvitme();

  const invitation = invitations.find((i) => i.id === id) || null;
  const currentTemplate =
    templates.find((t) => t.id === invitation?.templateId) || templates[0];

  const [activeTab, setActiveTab] = useState<
    "utama" | "jadwal" | "media" | "pengaturan"
  >("utama");
  const [mobilePane, setMobilePane] = useState<"edit" | "preview">("edit");
  const [slugInput, setSlugInput] = useState(invitation?.slug || "");
  const [slugMessage, setSlugMessage] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [saveFeedback, setSaveFeedback] = useState<string>(
    invitation?.status === "published"
      ? "Perubahan tersimpan otomatis."
      : "Perubahan tersimpan otomatis di draf."
  );
  const [previewCoverGate, setPreviewCoverGate] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<
    "full" | "tablet" | "mobile"
  >("full");
  const [fullscreenPreview, setFullscreenPreview] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [blastDrawerOpen, setBlastDrawerOpen] = useState(false);
  const [publishResult, setPublishResult] = useState<{
    ok: boolean;
    needsCoins: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (invitation) {
      setSlugInput(invitation.slug);
    }
  }, [invitation]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPublishModalOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!currentUser) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="gl-card p-8 space-y-4">
          <h1 className="font-serif-heading text-2xl font-bold">
            Masuk untuk Menyunting Undangan
          </h1>
          <p className="text-sm text-[var(--gl-text-secondary)]">
            Silakan masuk ke akun Anda untuk membuka editor undangan ini.
          </p>
          <Link
            href={`/login?next=/editor/${id}`}
            className="gl-btn-primary text-sm"
          >
            Masuk ke Akun
          </Link>
        </div>
      </div>
    );
  }

  if (
    !invitation ||
    (invitation.userId !== currentUser.id && currentUser.role !== "super_admin")
  ) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="gl-card p-8 space-y-4">
          <h1 className="font-serif-heading text-2xl font-bold">
            Undangan Tidak Ditemukan
          </h1>
          <p className="text-sm text-[var(--gl-text-secondary)]">
            Tautan editor ini tidak tersedia atau bukan milik akun Anda.
          </p>
          <Link href="/dashboard" className="gl-btn-primary text-sm">
            Kembali ke Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const costBreakdown = getPublishCostBreakdown(
    invitation.userId,
    invitation.templateId
  );

  const uploadCompressedImageToServer = async (
    file: File,
    quality: number
  ): Promise<string | null> => {
    const blob = await new Promise<Blob | null>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 960;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(file);
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          canvas.toBlob((out) => resolve(out || file), "image/jpeg", quality);
        };
        img.onerror = () => resolve(file);
        if (typeof reader.result === "string") img.src = reader.result;
        else resolve(file);
      };
      reader.onerror = () => resolve(file);
      reader.readAsDataURL(file);
    });

    if (!blob) return null;
    const formData = new FormData();
    const uploadFile = new File(
      [blob],
      file.name.replace(/\.[^.]+$/, "") + ".jpg",
      { type: blob.type || "image/jpeg" }
    );
    formData.append("file", uploadFile);
    formData.append("invitationId", invitation.id);

    const res = await fetch("/api/media/upload", {
      method: "POST",
      credentials: "include",
      body: formData,
    });
    const payload = await res.json();
    if (!res.ok || !payload?.ok || !payload?.data?.url) {
      throw new Error(payload?.error || "Gagal mengunggah foto ke server.");
    }
    return payload.data.url as string;
  };

  const handleCoverPhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadError(null);
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setUploadError("Format foto harus JPG, PNG, atau WebP.");
      return;
    }
    const maxBytes = settings.maxPhotoSizeMb * 1024 * 1024;
    if (file.size > maxBytes) {
      setUploadError(
        `Ukuran foto melebihi batas maksimal ${settings.maxPhotoSizeMb}MB.`
      );
      return;
    }
    setSaveFeedback("Mengunggah foto sampul...");
    try {
      const uploadedUrl = await uploadCompressedImageToServer(file, 0.82);
      if (uploadedUrl) {
        handleFieldChange("coverPhotoUrl", uploadedUrl);
        setSaveFeedback("Foto sampul terunggah dan tersimpan.");
      }
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Gagal mengunggah foto sampul."
      );
      setSaveFeedback("");
    }
  };

  const handleGalleryPhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadError(null);
    if (invitation.data.galleryItems.length >= settings.maxPhotosPerInvitation) {
      setUploadError(
        `Maksimal ${settings.maxPhotosPerInvitation} foto per undangan.`
      );
      return;
    }
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setUploadError("Format foto harus JPG, PNG, atau WebP.");
      return;
    }
    const maxBytes = settings.maxPhotoSizeMb * 1024 * 1024;
    if (file.size > maxBytes) {
      setUploadError(
        `Ukuran foto melebihi batas maksimal ${settings.maxPhotoSizeMb}MB.`
      );
      return;
    }
    setSaveFeedback("Mengunggah foto galeri...");
    try {
      const uploadedUrl = await uploadCompressedImageToServer(file, 0.8);
      if (uploadedUrl) {
        const nextIdx = invitation.data.galleryItems.length + 1;
        const nextItems = [
          ...invitation.data.galleryItems,
          {
            id: `gal-${Date.now()}`,
            caption: file.name.replace(/\.[^.]+$/, "") || `Momen ${nextIdx}`,
            aspectLabel: "4:5 Potret",
            fileSizeMb: Number((file.size / (1024 * 1024)).toFixed(2)),
            imageUrl: uploadedUrl,
          },
        ];
        updateInvitationDraft(invitation.id, {
          data: { galleryItems: nextItems },
        });
        setSaveFeedback("Foto galeri terunggah dan tersimpan otomatis.");
      }
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Gagal mengunggah foto galeri."
      );
      setSaveFeedback("");
    }
  };

  const handleFieldChange = (
    field: keyof typeof invitation.data,
    value: string | boolean
  ) => {
    const res = updateInvitationDraft(invitation.id, {
      data: { [field]: value },
      ...(field === "eventTitle" && typeof value === "string"
        ? { title: value }
        : {}),
      ...(field === "eventDate" && typeof value === "string"
        ? { eventDate: value }
        : {}),
    });
    setSaveFeedback(res.message);
  };

  const handleCheckAndSaveSlug = () => {
    const res = updateInvitationDraft(invitation.id, { slug: slugInput });
    setSlugMessage({ ok: res.ok, text: res.message });
  };

  const handleAddScheduleItem = () => {
    const nextList = [
      ...invitation.data.schedules,
      {
        id: `sch-${Date.now()}`,
        title: "Sesi Acara Tambahan",
        timeRange: "13:00 - 15:00 WIB",
        venue: invitation.data.venueName,
        address: invitation.data.venueAddress,
      },
    ];
    updateInvitationDraft(invitation.id, {
      data: { schedules: nextList },
    });
  };

  const handleRemoveScheduleItem = (schId: string) => {
    const nextList = invitation.data.schedules.filter((s) => s.id !== schId);
    updateInvitationDraft(invitation.id, {
      data: { schedules: nextList },
    });
  };

  const handleAddPhotoItem = () => {
    if (invitation.data.galleryItems.length >= settings.maxPhotosPerInvitation) {
      setSaveFeedback(
        `Batas maksimum ${settings.maxPhotosPerInvitation} foto per undangan telah tercapai.`
      );
      return;
    }
    const nextGallery = [
      ...invitation.data.galleryItems,
      {
        id: `gal-${Date.now()}`,
        caption: `Momen Kebersamaan #${invitation.data.galleryItems.length + 1}`,
        aspectLabel: "4:5 Potret",
      },
    ];
    updateInvitationDraft(invitation.id, {
      data: { galleryItems: nextGallery },
    });
  };

  const handleMovePhotoItem = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (
      targetIndex < 0 ||
      targetIndex >= invitation.data.galleryItems.length
    ) {
      return;
    }
    const items = [...invitation.data.galleryItems];
    const [moved] = items.splice(index, 1);
    items.splice(targetIndex, 0, moved);
    const res = updateInvitationDraft(invitation.id, {
      data: { galleryItems: items },
    });
    setSaveFeedback(res.message);
  };

  const invRsvps = rsvps.filter((r) => r.invitationId === invitation.id);
  const invWishes = wishes.filter((w) => w.invitationId === invitation.id);

  const statusLabel: Record<string, string> = {
    draft: "Draf",
    published: "Terbit",
    ended: "Selesai",
    archived: "Arsip",
    suspended: "Ditangguhkan",
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-12 space-y-8">
      {/* Top Editor Header */}
      <div className="gl-card p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`gl-status-chip ${
                invitation.status === "published"
                  ? "gl-status-success"
                  : "gl-status-warn"
              }`}
            >
              {statusLabel[invitation.status] || invitation.status}
            </span>
            <span className="text-xs text-[var(--gl-text-secondary)]">
              {saveFeedback}
            </span>
          </div>
          <h1 className="font-serif-heading text-xl sm:text-2xl font-bold text-[var(--gl-text)]">
            {invitation.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link href="/dashboard" className="gl-btn-ghost text-sm px-3 py-2">
            Kembali ke Dashboard
          </Link>
          <Link
            href={`/${invitation.slug}`}
            className="gl-btn-ghost text-sm px-3 py-2"
          >
            Lihat Halaman Tamu
          </Link>
          <button
            type="button"
            onClick={() => {
              if (slugInput && slugInput !== invitation.slug) {
                const res = updateInvitationDraft(invitation.id, {
                  slug: slugInput,
                });
                setSlugMessage({ ok: res.ok, text: res.message });
              }
              setPublishResult(null);
              setPublishModalOpen(true);
            }}
            className={
              publishModalOpen
                ? "gl-btn-secondary text-sm"
                : "gl-btn-primary text-sm"
            }
          >
            {invitation.status === "published"
              ? "Bagikan Undangan"
              : "Terbitkan Undangan"}
          </button>
        </div>
      </div>

      {/* Mobile Edit / Preview Switcher */}
      <div
        role="tablist"
        aria-label="Mode Tampilan Editor Mobile"
        className="lg:hidden grid grid-cols-2 gap-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === "edit"}
          onClick={() => setMobilePane("edit")}
          data-selected={mobilePane === "edit"}
          className="gl-filter-chip justify-center min-h-[44px] text-sm"
        >
          Sunting Konten
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === "preview"}
          onClick={() => setMobilePane("preview")}
          data-selected={mobilePane === "preview"}
          className="gl-filter-chip justify-center min-h-[44px] text-sm"
        >
          Lihat Pratinjau
        </button>
      </div>

      {/* Main Split Editor + Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Form Controls */}
        <div
          className={`lg:col-span-5 gl-card p-6 space-y-6 ${
            mobilePane === "preview" ? "hidden lg:block" : ""
          }`}
        >
          {/* Section Navigation Tabs — Clean 2x2 Grid */}
          <div
            role="tablist"
            aria-label="Bagian Editor"
            className="grid grid-cols-2 gap-2 border-b border-[var(--gl-border-card)] pb-4"
          >
            {(
              [
                { id: "utama", label: "Data Acara" },
                { id: "jadwal", label: "Jadwal & Cerita" },
                { id: "media", label: "Musik & Foto" },
                { id: "pengaturan", label: "Tautan & Tema" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                id={`editor-tab-${tab.id}`}
                role="tab"
                type="button"
                aria-selected={activeTab === tab.id}
                aria-controls={`editor-panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                data-selected={activeTab === tab.id}
                className="gl-filter-chip justify-center text-sm px-3 py-2 min-h-[40px] whitespace-nowrap"
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab 1: Data Acara */}
          {activeTab === "utama" && (
            <div
              id="editor-panel-utama"
              role="tabpanel"
              aria-labelledby="editor-tab-utama"
              className="space-y-4"
            >
              <div>
                <label
                  htmlFor="ed-title"
                  className="block text-sm font-medium mb-1.5"
                >
                  Judul Acara
                </label>
                <input
                  id="ed-title"
                  type="text"
                  value={invitation.data.eventTitle}
                  onChange={(e) =>
                    handleFieldChange("eventTitle", e.target.value)
                  }
                  className="gl-input text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="ed-host1"
                    className="block text-sm font-medium mb-1.5"
                  >
                    Nama Utama / Mempelai 1
                  </label>
                  <input
                    id="ed-host1"
                    type="text"
                    value={invitation.data.hostPrimary}
                    onChange={(e) =>
                      handleFieldChange("hostPrimary", e.target.value)
                    }
                    className="gl-input text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ed-host2"
                    className="block text-sm font-medium mb-1.5"
                  >
                    Nama Pasangan / Subjudul
                  </label>
                  <input
                    id="ed-host2"
                    type="text"
                    value={invitation.data.hostSecondary}
                    onChange={(e) =>
                      handleFieldChange("hostSecondary", e.target.value)
                    }
                    className="gl-input text-sm"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="ed-parents1"
                  className="block text-sm font-medium mb-1.5"
                >
                  Keterangan Orang Tua / Penyelenggara 1
                </label>
                <input
                  id="ed-parents1"
                  type="text"
                  value={invitation.data.hostParentsPrimary}
                  onChange={(e) =>
                    handleFieldChange("hostParentsPrimary", e.target.value)
                  }
                  className="gl-input text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="ed-parents2"
                  className="block text-sm font-medium mb-1.5"
                >
                  Keterangan Orang Tua / Penyelenggara 2 (Opsional)
                </label>
                <input
                  id="ed-parents2"
                  type="text"
                  value={invitation.data.hostParentsSecondary}
                  onChange={(e) =>
                    handleFieldChange("hostParentsSecondary", e.target.value)
                  }
                  className="gl-input text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="ed-greeting"
                  className="block text-sm font-medium mb-1.5"
                >
                  Kalimat Sapaan Pembuka
                </label>
                <textarea
                  id="ed-greeting"
                  rows={3}
                  value={invitation.data.greetingText}
                  onChange={(e) =>
                    handleFieldChange("greetingText", e.target.value)
                  }
                  className="gl-input text-sm"
                />
              </div>

              <div className="pt-6 border-t border-[var(--gl-border-card)] space-y-4">
                <h2 className="font-serif-heading text-base font-bold text-[var(--gl-text)]">
                  Waktu &amp; Lokasi Utama
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="ed-date"
                      className="block text-sm font-medium mb-1.5"
                    >
                      Tanggal Acara
                    </label>
                    <input
                      id="ed-date"
                      type="date"
                      value={invitation.data.eventDate}
                      onChange={(e) =>
                        handleFieldChange("eventDate", e.target.value)
                      }
                      className="gl-input text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="ed-time"
                      className="block text-sm font-medium mb-1.5"
                    >
                      Waktu Pelaksanaan
                    </label>
                    <input
                      id="ed-time"
                      type="text"
                      value={invitation.data.eventTime}
                      onChange={(e) =>
                        handleFieldChange("eventTime", e.target.value)
                      }
                      className="gl-input text-sm"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="ed-venue"
                  className="block text-sm font-medium mb-1.5"
                >
                  Nama Gedung / Tempat Acara
                </label>
                <input
                  id="ed-venue"
                  type="text"
                  value={invitation.data.venueName}
                  onChange={(e) =>
                    handleFieldChange("venueName", e.target.value)
                  }
                  className="gl-input text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="ed-address"
                  className="block text-sm font-medium mb-1.5"
                >
                  Alamat Lengkap Lokasi
                </label>
                <textarea
                  id="ed-address"
                  rows={2}
                  value={invitation.data.venueAddress}
                  onChange={(e) =>
                    handleFieldChange("venueAddress", e.target.value)
                  }
                  className="gl-input text-sm"
                />
              </div>
            </div>
          )}

          {/* Tab 2: Jadwal & Cerita */}
          {activeTab === "jadwal" && (
            <div
              id="editor-panel-jadwal"
              role="tabpanel"
              aria-labelledby="editor-tab-jadwal"
              className="space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif-heading text-base font-bold">
                  Susunan Acara
                </h2>
                <button
                  type="button"
                  onClick={handleAddScheduleItem}
                  className="gl-btn-ghost text-xs px-3 py-1.5 min-h-[38px] text-[var(--gl-primary-text)]"
                >
                  + Tambah Sesi
                </button>
              </div>

              <div className="divide-y divide-[var(--gl-border-card)] border-y border-[var(--gl-border-card)]">
                {invitation.data.schedules.map((sch, idx) => (
                  <div
                    key={sch.id}
                    className="py-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[var(--gl-text-secondary)]">
                        Sesi {idx + 1}
                      </span>
                      {invitation.data.schedules.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveScheduleItem(sch.id)}
                          className="text-xs font-medium text-[var(--gl-chip-error-text)] hover:underline cursor-pointer py-1 px-2"
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      aria-label={`Nama sesi ${idx + 1}`}
                      value={sch.title}
                      onChange={(e) => {
                        const updated = invitation.data.schedules.map((item) =>
                          item.id === sch.id
                            ? { ...item, title: e.target.value }
                            : item
                        );
                        updateInvitationDraft(invitation.id, {
                          data: { schedules: updated },
                        });
                      }}
                      placeholder="Nama Sesi (Misal: Akad Nikah)"
                      className="gl-input text-sm"
                    />
                    <input
                      type="text"
                      aria-label={`Waktu sesi ${idx + 1}`}
                      value={sch.timeRange}
                      onChange={(e) => {
                        const updated = invitation.data.schedules.map((item) =>
                          item.id === sch.id
                            ? { ...item, timeRange: e.target.value }
                            : item
                        );
                        updateInvitationDraft(invitation.id, {
                          data: { schedules: updated },
                        });
                      }}
                      placeholder="Waktu (Misal: 08:30 - 10:00 WIB)"
                      className="gl-input text-sm"
                    />
                    <input
                      type="text"
                      aria-label={`Ruangan sesi ${idx + 1}`}
                      value={sch.venue}
                      onChange={(e) => {
                        const updated = invitation.data.schedules.map((item) =>
                          item.id === sch.id
                            ? { ...item, venue: e.target.value }
                            : item
                        );
                        updateInvitationDraft(invitation.id, {
                          data: { schedules: updated },
                        });
                      }}
                      placeholder="Nama Ruangan / Area"
                      className="gl-input text-sm"
                    />
                  </div>
                ))}
              </div>

              <div className="pt-2 space-y-2">
                <label
                  htmlFor="ed-story"
                  className="block text-sm font-medium"
                >
                  Catatan Cerita / Doa
                </label>
                <textarea
                  id="ed-story"
                  rows={3}
                  value={invitation.data.storyNote}
                  onChange={(e) =>
                    handleFieldChange("storyNote", e.target.value)
                  }
                  className="gl-input text-sm"
                />
              </div>
            </div>
          )}

          {/* Tab 3: Musik, Galeri & Bagian Opsional */}
          {activeTab === "media" && (
            <div
              id="editor-panel-media"
              role="tabpanel"
              aria-labelledby="editor-tab-media"
              className="space-y-6"
            >
              <div>
                <label
                  htmlFor="ed-music"
                  className="block text-sm font-medium mb-1.5"
                >
                  Musik Latar Undangan
                </label>
                <select
                  id="ed-music"
                  value={invitation.data.musicTrackId}
                  onChange={(e) =>
                    handleFieldChange("musicTrackId", e.target.value)
                  }
                  className="gl-input text-sm"
                >
                  {ROYALTY_FREE_TRACKS.map((tr) => (
                    <option key={tr.id} value={tr.id}>
                      {tr.title} ({tr.duration})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 pt-3 border-t border-[var(--gl-border-card)]">
                <span className="block text-sm font-semibold">
                  Bagian yang Ditampilkan
                </span>
                {(
                  [
                    {
                      key: "enableRsvp",
                      label: "Konfirmasi Kehadiran (RSVP)",
                    },
                    {
                      key: "enableWishes",
                      label: "Ucapan & Doa Tamu",
                    },
                    {
                      key: "enableStory",
                      label: "Catatan Cerita / Doa",
                    },
                    {
                      key: "enableGallery",
                      label: "Galeri Foto",
                    },
                  ] as const
                ).map((toggle) => (
                  <label
                    key={toggle.key}
                    className="flex items-center gap-2.5 cursor-pointer min-h-[40px] text-sm text-[var(--gl-text)]"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(invitation.data[toggle.key])}
                      onChange={(e) =>
                        handleFieldChange(toggle.key, e.target.checked)
                      }
                      className="w-4 h-4 accent-[var(--gl-primary)]"
                    />
                    <span>{toggle.label}</span>
                  </label>
                ))}
              </div>

              {/* Cover Photo Upload */}
              <div className="space-y-3 pt-4 border-t border-[var(--gl-border-card)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="block font-serif-heading text-base font-bold text-[var(--gl-text)]">
                      Foto Sampul Utama
                    </span>
                    <span className="gl-helper">
                      JPG/PNG/WebP, maks {settings.maxPhotoSizeMb}MB. Otomatis dikompresi agar ringan dibuka tamu.
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="gl-btn-secondary text-xs cursor-pointer">
                      <span>
                        {invitation.data.coverPhotoUrl
                          ? "Ganti Foto Sampul"
                          : "Unggah Foto Sampul"}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleCoverPhotoUpload}
                        className="sr-only"
                      />
                    </label>
                    {invitation.data.coverPhotoUrl && (
                      <button
                        type="button"
                        onClick={() => handleFieldChange("coverPhotoUrl", "")}
                        className="gl-btn-ghost text-xs text-[var(--gl-chip-error-text)]"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </div>
                {uploadError && (
                  <p
                    role="alert"
                    className="text-xs font-medium text-[var(--gl-chip-error-text)]"
                  >
                    {uploadError}
                  </p>
                )}
              </div>

              {/* Reorderable Photo Thumbnail Grid */}
              <div className="space-y-3 pt-4 border-t border-[var(--gl-border-card)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="block font-serif-heading text-base font-bold text-[var(--gl-text)]">
                      Galeri Foto ({invitation.data.galleryItems.length}/
                      {settings.maxPhotosPerInvitation})
                    </span>
                    <span className="gl-helper">
                      Maksimal {settings.maxPhotoSizeMb}MB per foto. Gunakan panah untuk mengurutkan.
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <label
                      className={`gl-btn-secondary text-xs cursor-pointer ${
                        invitation.data.galleryItems.length >=
                        settings.maxPhotosPerInvitation
                          ? "opacity-40 pointer-events-none"
                          : ""
                      }`}
                    >
                      <span>Unggah Foto</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={
                          invitation.data.galleryItems.length >=
                          settings.maxPhotosPerInvitation
                        }
                        onChange={handleGalleryPhotoUpload}
                        className="sr-only"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={handleAddPhotoItem}
                      disabled={
                        invitation.data.galleryItems.length >=
                        settings.maxPhotosPerInvitation
                      }
                      className="gl-btn-ghost text-xs px-3 py-1.5 min-h-[38px] text-[var(--gl-primary-text)] disabled:opacity-40"
                    >
                      + Slot Contoh
                    </button>
                  </div>
                </div>

                {invitation.data.galleryItems.length === 0 ? (
                  <div className="py-6 border-y border-[var(--gl-border-card)] text-center text-xs text-[var(--gl-text-secondary)]">
                    Belum ada foto di galeri. Klik <strong>+ Tambah Foto</strong> untuk menambahkan.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {invitation.data.galleryItems.map((g, idx) => (
                      <div
                        key={g.id}
                        className="pt-3 border-t border-[var(--gl-border-card)] space-y-2.5 flex flex-col justify-between"
                      >
                        <div className="flex items-center justify-between gap-1 text-xs">
                          <span className="font-medium text-[var(--gl-text-secondary)]">
                            Foto {idx + 1}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              aria-label={`Geser foto ${idx + 1} ke kiri`}
                              disabled={idx === 0}
                              onClick={() => handleMovePhotoItem(idx, -1)}
                              className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded border border-[var(--gl-border-card)] bg-[var(--gl-bg)] text-[var(--gl-text)] disabled:opacity-30 cursor-pointer"
                            >
                              ←
                            </button>
                            <button
                              type="button"
                              aria-label={`Geser foto ${idx + 1} ke kanan`}
                              disabled={
                                idx === invitation.data.galleryItems.length - 1
                              }
                              onClick={() => handleMovePhotoItem(idx, 1)}
                              className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded border border-[var(--gl-border-card)] bg-[var(--gl-bg)] text-[var(--gl-text)] disabled:opacity-30 cursor-pointer"
                            >
                              →
                            </button>
                            <button
                              type="button"
                              aria-label={`Keluarkan foto ${idx + 1}`}
                              onClick={() => {
                                const updated =
                                  invitation.data.galleryItems.filter(
                                    (item) => item.id !== g.id
                                  );
                                updateInvitationDraft(invitation.id, {
                                  data: { galleryItems: updated },
                                });
                              }}
                              className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded text-[var(--gl-text-secondary)] hover:text-[var(--gl-text)] cursor-pointer"
                            >
                              ×
                            </button>
                          </div>
                        </div>

                        <div
                          className="w-full aspect-[4/3] rounded-lg flex flex-col items-center justify-center p-3 text-center"
                          style={{
                            background:
                              idx % 2 === 0
                                ? "linear-gradient(160deg, var(--gl-primary-soft) 0%, var(--gl-bg-alt) 100%)"
                                : "linear-gradient(160deg, var(--gl-bg-alt) 0%, var(--gl-bg) 100%)",
                          }}
                        >
                          <svg
                            aria-hidden="true"
                            width="22"
                            height="22"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            className="text-[var(--gl-primary-text)] opacity-75 mb-1"
                          >
                            <rect x="3" y="3" width="18" height="18" rx="3" />
                            <circle cx="8.5" cy="8.5" r="1.5" />
                            <path d="M21 15l-5-5L5 21" />
                          </svg>
                          <span className="text-[11px] text-[var(--gl-text-secondary)] line-clamp-1">
                            {g.caption}
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          <input
                            type="text"
                            aria-label={`Keterangan foto ${idx + 1}`}
                            value={g.caption}
                            onChange={(e) => {
                              const updated = invitation.data.galleryItems.map(
                                (item) =>
                                  item.id === g.id
                                    ? { ...item, caption: e.target.value }
                                    : item
                              );
                              updateInvitationDraft(invitation.id, {
                                data: { galleryItems: updated },
                              });
                            }}
                            placeholder="Keterangan foto"
                            className="gl-input text-xs py-1.5 min-h-[38px]"
                          />
                          <select
                            aria-label={`Rasio foto ${idx + 1}`}
                            value={g.aspectLabel}
                            onChange={(e) => {
                              const updated = invitation.data.galleryItems.map(
                                (item) =>
                                  item.id === g.id
                                    ? { ...item, aspectLabel: e.target.value }
                                    : item
                              );
                              updateInvitationDraft(invitation.id, {
                                data: { galleryItems: updated },
                              });
                            }}
                            className="gl-input text-xs py-1 min-h-[38px]"
                          >
                            <option value="4:5 Potret">4:5 Potret</option>
                            <option value="1:1 Persegi">1:1 Persegi</option>
                            <option value="16:9 Lanskap">16:9 Lanskap</option>
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab 4: Slug Link & Ganti Template */}
          {activeTab === "pengaturan" && (
            <div
              id="editor-panel-pengaturan"
              role="tabpanel"
              aria-labelledby="editor-tab-pengaturan"
              className="space-y-6"
            >
              <div className="space-y-3">
                <div className="space-y-1">
                  <label
                    htmlFor="ed-slug"
                    className="block font-serif-heading text-base font-bold text-[var(--gl-text)]"
                  >
                    Tautan Undangan Unik
                  </label>
                  <p className="gl-helper leading-relaxed">
                    {invitation.status === "published"
                      ? "Undangan sudah terbit. Tautan dikunci agar undangan yang sudah dibagikan ke tamu tetap aktif."
                      : "Gunakan huruf kecil, angka, dan tanda hubung. Sistem akan memberikan saran jika tautan sudah terpakai."}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch gap-3">
                  <input
                    id="ed-slug"
                    type="text"
                    disabled={invitation.status === "published"}
                    value={slugInput}
                    onChange={(e) => setSlugInput(e.target.value)}
                    className="gl-input font-mono-code text-sm flex-1"
                  />
                  <button
                    type="button"
                    disabled={invitation.status === "published"}
                    onClick={handleCheckAndSaveSlug}
                    className="gl-btn-secondary text-sm min-h-[44px] px-4 shrink-0"
                  >
                    Simpan Tautan
                  </button>
                </div>

                {slugMessage && (
                  <p
                    role="status"
                    className={`text-xs font-medium pt-1 ${
                      slugMessage.ok
                        ? "text-[var(--gl-primary-text)]"
                        : "text-[var(--gl-chip-error-text)]"
                    }`}
                  >
                    {slugMessage.text}
                  </p>
                )}
                {!slugMessage && slugInput && (
                  <p className="gl-helper">
                    Status:{" "}
                    <strong className="text-[var(--gl-text)]">
                      {checkSlugAvailability(slugInput, invitation.id).available
                        ? "Tersedia"
                        : `Sudah dipakai (Saran: ${
                            checkSlugAvailability(slugInput, invitation.id)
                              .suggestion
                          })`}
                    </strong>
                  </p>
                )}
              </div>

              <div className="pt-6 border-t border-[var(--gl-border-card)] space-y-4">
                <div className="space-y-1">
                  <label
                    htmlFor="ed-template-switch"
                    className="block font-serif-heading text-base font-bold text-[var(--gl-text)]"
                  >
                    Desain Template
                  </label>
                  <p className="gl-helper leading-relaxed">
                    Ganti desain kapan saja tanpa kehilangan data acara yang sudah Anda isi.
                  </p>
                </div>

                <select
                  id="ed-template-switch"
                  value={invitation.templateId}
                  onChange={(e) =>
                    updateInvitationDraft(invitation.id, {
                      templateId: e.target.value,
                    })
                  }
                  className="gl-input text-sm"
                >
                  {templates
                    .filter((t) => t.isActive)
                    .map((t) => {
                      const surcharge =
                        t.tier === "free"
                          ? 0
                          : t.tier === "premium_2"
                          ? settings.premium2CoinSurcharge
                          : settings.premium1CoinSurcharge;
                      return (
                        <option key={t.id} value={t.id}>
                          {t.name} (
                          {surcharge === 0
                            ? "Dasar · Tanpa Tambahan Koin"
                            : `+${surcharge} Koin`}
                          )
                        </option>
                      );
                    })}
                </select>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  {templates
                    .filter((t) => t.isActive)
                    .map((t) => {
                      const isCurrent = t.id === invitation.templateId;
                      const surcharge =
                        t.tier === "free"
                          ? 0
                          : t.tier === "premium_2"
                          ? settings.premium2CoinSurcharge
                          : settings.premium1CoinSurcharge;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          aria-pressed={isCurrent}
                          onClick={() =>
                            updateInvitationDraft(invitation.id, {
                              templateId: t.id,
                            })
                          }
                          className={`text-left p-3 rounded-xl border space-y-3 transition-colors cursor-pointer group ${
                            isCurrent
                              ? "border-2 border-[var(--gl-primary)] bg-[var(--gl-primary-soft)]"
                              : "border-[var(--gl-border-card)] bg-[var(--gl-surface)] hover:border-[var(--gl-border-hover)]"
                          }`}
                        >
                          <TemplateSpecimenCanvas template={t} compact />
                          <div className="space-y-1">
                            <p
                              className={`font-serif-heading text-sm font-bold leading-snug ${
                                isCurrent
                                  ? "text-[var(--gl-primary-text)]"
                                  : "text-[var(--gl-text)] group-hover:text-[var(--gl-primary-text)]"
                              }`}
                            >
                              {t.name}
                            </p>
                            <div className="flex items-center justify-between gap-2 text-xs gl-nums">
                              <span className="text-[var(--gl-text-secondary)]">
                                {surcharge === 0
                                  ? "Dasar"
                                  : `+${surcharge} Koin`}
                              </span>
                              {isCurrent && (
                                <span className="font-semibold text-[var(--gl-primary-text)]">
                                  Dipakai
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Live Interactive Invitation Preview */}
        <div
          className={`lg:col-span-7 space-y-3 ${
            mobilePane === "edit" ? "hidden lg:block" : ""
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs px-1 text-[var(--gl-text-secondary)]">
            <span className="font-medium">
              Pratinjau Langsung — {currentTemplate.name}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "mobile", label: "390px" },
                  { id: "tablet", label: "768px" },
                  { id: "full", label: "Penuh" },
                ] as const
              ).map((dev) => (
                <button
                  key={dev.id}
                  type="button"
                  aria-pressed={previewDevice === dev.id}
                  data-selected={previewDevice === dev.id}
                  onClick={() => setPreviewDevice(dev.id)}
                  className="gl-filter-chip text-xs py-1 px-2.5"
                >
                  {dev.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPreviewCoverGate(false)}
                data-selected={!previewCoverGate}
                className="gl-filter-chip text-xs py-1 px-2.5"
              >
                Isi
              </button>
              <button
                type="button"
                onClick={() => setPreviewCoverGate(true)}
                data-selected={previewCoverGate}
                className="gl-filter-chip text-xs py-1 px-2.5"
              >
                Sampul
              </button>
              <button
                type="button"
                onClick={() => setFullscreenPreview(true)}
                className="gl-btn-ghost text-xs px-2.5 py-1 border border-[var(--gl-border-card)]"
              >
                Layar Penuh
              </button>
            </div>
          </div>

          <div
            className={`mx-auto transition-all ${
              previewDevice === "mobile"
                ? "max-w-[390px]"
                : previewDevice === "tablet"
                ? "max-w-[768px]"
                : "w-full"
            }`}
          >
            <InvitationPreviewCard
              template={currentTemplate}
              data={invitation.data}
              slug={invitation.slug}
              status={invitation.status}
              forceCoverGate={previewCoverGate}
              isDraftWatermark={invitation.status === "draft"}
              allowPrimaryButton={false}
              rsvps={invRsvps}
              wishes={invWishes}
              onSubmitRsvp={(guestName, attendance, paxCount) =>
                submitGuestRsvp(invitation.id, guestName, attendance, paxCount)
              }
              onSubmitWish={(guestName, message) =>
                submitGuestWish(invitation.id, guestName, message)
              }
            />
          </div>

          {fullscreenPreview && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Pratinjau Layar Penuh"
              className="fixed inset-0 z-50 overflow-y-auto bg-[var(--gl-bg)] p-4 sm:p-8"
            >
              <div className="max-w-4xl mx-auto space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-serif-heading text-base font-bold text-[var(--gl-text)]">
                    Pratinjau Layar Penuh — {invitation.title}
                  </span>
                  <button
                    type="button"
                    autoFocus
                    onClick={() => setFullscreenPreview(false)}
                    className="gl-btn-secondary text-xs"
                  >
                    Tutup Pratinjau
                  </button>
                </div>
                <InvitationPreviewCard
                  template={currentTemplate}
                  data={invitation.data}
                  slug={invitation.slug}
                  status={invitation.status}
                  forceCoverGate={previewCoverGate}
                  isDraftWatermark={invitation.status === "draft"}
                  allowPrimaryButton={false}
                  rsvps={invRsvps}
                  wishes={invWishes}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Publish & Cost Breakdown Modal */}
      {publishModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="publish-modal-title"
          onClick={() => setPublishModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: "var(--gl-scrim)" }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="gl-card-elevated max-w-lg w-full max-h-[90dvh] overflow-y-auto p-6 space-y-6"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--gl-border-card)] pb-3">
              <div>
                <p className="text-xs text-[var(--gl-text-secondary)]">
                  Konfirmasi Penerbitan
                </p>
                <h2
                  id="publish-modal-title"
                  className="font-serif-heading text-xl font-bold text-[var(--gl-text)]"
                >
                  Ringkasan Biaya Publish &amp; Tautan Tamu
                </h2>
              </div>
              <button
                type="button"
                autoFocus
                onClick={() => setPublishModalOpen(false)}
                className="gl-btn-ghost text-xs px-2.5 py-1.5 min-h-[40px]"
              >
                Tutup
              </button>
            </div>

            <div className="py-3 border-y border-[var(--gl-border-card)] space-y-2.5 text-xs sm:text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-[var(--gl-text-secondary)]">Judul Undangan</span>
                <strong className="text-right">{invitation.title}</strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--gl-text-secondary)]">Tautan Publik</span>
                <strong className="font-mono-code text-[var(--gl-primary-text)]">
                  inviteme.id/{invitation.slug}
                </strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--gl-text-secondary)]">Template</span>
                <strong>{currentTemplate.name}</strong>
              </div>
              <div className="flex justify-between gap-2 pt-2 border-t border-[var(--gl-border-card)]">
                <span className="text-[var(--gl-text-secondary)]">Biaya Dasar Undangan</span>
                <strong className="font-mono-code">
                  {costBreakdown.usesFreeQuota
                    ? "0 Koin (Kuota Gratis)"
                    : `${costBreakdown.baseCoinCost} Koin`}
                </strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--gl-text-secondary)]">Tambahan Template Premium</span>
                <strong className="font-mono-code">
                  +{costBreakdown.surchargeCoinCost} Koin
                </strong>
              </div>
              <div className="flex justify-between gap-2 pt-2 border-t border-[var(--gl-border-card)] text-base">
                <span className="font-semibold">Total Biaya Publish</span>
                <strong className="font-mono-code text-[var(--gl-primary-text)]">
                  {costBreakdown.totalCoinsRequired} Koin
                </strong>
              </div>
              <div className="flex justify-between gap-2 text-xs text-[var(--gl-text-secondary)]">
                <span>Saldo Koin Saat Ini / Setelah Publish</span>
                <span className="font-mono-code">
                  {costBreakdown.currentBalance} Koin → {costBreakdown.balanceAfter} Koin
                </span>
              </div>
            </div>

            {publishResult && (
              <p
                role="alert"
                className={`text-xs font-medium ${
                  publishResult.ok
                    ? "text-[var(--gl-primary-text)]"
                    : "text-[var(--gl-chip-error-text)]"
                }`}
              >
                {publishResult.message}
              </p>
            )}

            <div className="flex flex-wrap justify-end gap-2.5 pt-2">
              {invitation.status === "published" ? (
                <>
                  <Link
                    href={`/${invitation.slug}`}
                    className="gl-btn-ghost text-sm"
                  >
                    Buka Halaman Publik
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setPublishModalOpen(false);
                      setBlastDrawerOpen(true);
                    }}
                    className="gl-btn-secondary text-sm"
                  >
                    Kirim Massal WA
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(
                      `Halo, kami mengundang Anda ke acara ${invitation.title}. Buka undangan digital kami di: https://inviteme.id/${invitation.slug}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="gl-btn-primary text-sm"
                  >
                    Bagikan ke WhatsApp
                  </a>
                </>
              ) : !costBreakdown.canAfford ? (
                <button
                  type="button"
                  onClick={() =>
                    router.push(
                      `/dashboard/coins?returnTo=${encodeURIComponent(
                        `/editor/${invitation.id}`
                      )}`
                    )
                  }
                  className="gl-btn-primary text-sm w-full"
                >
                  Beli Koin Terlebih Dahulu
                </button>
              ) : (
                <button
                  type="button"
                  disabled={publishing}
                  onClick={async () => {
                    setPublishing(true);
                    setPublishResult(null);
                    const res = await publishInvitation(invitation.id);
                    setPublishing(false);
                    setPublishResult(res);
                  }}
                  className="gl-btn-primary text-sm w-full"
                >
                  {publishing
                    ? "Menerbitkan ke Server..."
                    : "Konfirmasi & Terbitkan Undangan"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {blastDrawerOpen && (
        <GuestBlastDrawer
          invitationId={invitation.id}
          invitationTitle={invitation.title}
          invitationSlug={invitation.slug}
          onClose={() => setBlastDrawerOpen(false)}
        />
      )}
    </div>
  );
}
