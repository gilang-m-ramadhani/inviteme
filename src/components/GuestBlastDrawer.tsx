"use client";

import React, { useEffect, useMemo, useState } from "react";

export interface BlastGuestItem {
  id: string;
  name: string;
  sent: boolean;
  sentAt: string | null;
}

interface GuestBlastDrawerProps {
  invitationId: string;
  invitationTitle: string;
  invitationSlug: string;
  onClose: () => void;
}

const DEFAULT_MESSAGE_TEMPLATE =
  "Halo {nama}, tanpa mengurangi rasa hormat kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara {acara}. Silakan buka undangan digital kami di tautan berikut: {tautan}";

function getStorageKey(invitationId: string) {
  return `inviteme_guest_blast_v1_${invitationId}`;
}

interface StoredBlastState {
  guests: BlastGuestItem[];
  messageTemplate: string;
}

export function GuestBlastDrawer({
  invitationId,
  invitationTitle,
  invitationSlug,
  onClose,
}: GuestBlastDrawerProps) {
  const [guests, setGuests] = useState<BlastGuestItem[]>([]);
  const [messageTemplate, setMessageTemplate] = useState(
    DEFAULT_MESSAGE_TEMPLATE
  );
  const [bulkInput, setBulkInput] = useState("");
  const [filterMode, setFilterMode] = useState<"all" | "pending" | "sent">(
    "all"
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showTemplateEditor, setShowTemplateEditor] = useState(false);
  const [siteOrigin, setSiteOrigin] = useState("https://inviteme.id");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setSiteOrigin(window.location.origin);
    try {
      const raw = localStorage.getItem(getStorageKey(invitationId));
      if (raw) {
        const parsed = JSON.parse(raw) as StoredBlastState;
        if (Array.isArray(parsed.guests)) setGuests(parsed.guests);
        if (typeof parsed.messageTemplate === "string") {
          setMessageTemplate(parsed.messageTemplate);
        }
      }
    } catch {
      // Ignore storage read errors
    } finally {
      setHydrated(true);
    }
  }, [invitationId]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: StoredBlastState = { guests, messageTemplate };
      localStorage.setItem(
        getStorageKey(invitationId),
        JSON.stringify(payload)
      );
    } catch {
      // Ignore storage write errors
    }
  }, [guests, messageTemplate, invitationId, hydrated]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const buildGuestUrl = (guestName: string) =>
    `${siteOrigin}/${invitationSlug}?to=${encodeURIComponent(guestName.trim())}`;

  const buildGuestMessage = (guestName: string) => {
    const url = buildGuestUrl(guestName);
    return messageTemplate
      .replace(/\{nama\}/g, guestName.trim())
      .replace(/\{acara\}/g, invitationTitle)
      .replace(/\{tautan\}/g, url);
  };

  const handleAddBulk = () => {
    const lines = bulkInput
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
    if (lines.length === 0) return;

    const existingLower = new Set(guests.map((g) => g.name.toLowerCase()));
    const newItems: BlastGuestItem[] = [];
    lines.forEach((name, idx) => {
      if (!existingLower.has(name.toLowerCase())) {
        existingLower.add(name.toLowerCase());
        newItems.push({
          id: `gst-${Date.now()}-${idx}`,
          name,
          sent: false,
          sentAt: null,
        });
      }
    });

    if (newItems.length > 0) {
      setGuests((prev) => [...newItems, ...prev]);
    }
    setBulkInput("");
  };

  const handleToggleSent = (guestId: string, forceSent?: boolean) => {
    setGuests((prev) =>
      prev.map((g) => {
        if (g.id !== guestId) return g;
        const nextSent = typeof forceSent === "boolean" ? forceSent : !g.sent;
        return {
          ...g,
          sent: nextSent,
          sentAt: nextSent ? new Date().toISOString() : null,
        };
      })
    );
  };

  const handleDeleteGuest = (guestId: string) => {
    setGuests((prev) => prev.filter((g) => g.id !== guestId));
  };

  const handleCopyMessage = (guest: BlastGuestItem) => {
    const text = buildGuestMessage(guest.name);
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(guest.id);
    window.setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportCsv = () => {
    const header = ["Nama Tamu", "Status Kirim", "Waktu Kirim", "Tautan Undangan"];
    const rows = guests.map((g) => [
      `"${g.name.replace(/"/g, '""')}"`,
      g.sent ? "Sudah Dikirim" : "Belum Dikirim",
      g.sentAt ? g.sentAt.slice(0, 16).replace("T", " ") : "-",
      `"${buildGuestUrl(g.name)}"`,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `daftar-tamu-${invitationSlug}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const sentCount = useMemo(
    () => guests.filter((g) => g.sent).length,
    [guests]
  );
  const pendingCount = guests.length - sentCount;

  const filteredGuests = useMemo(() => {
    if (filterMode === "sent") return guests.filter((g) => g.sent);
    if (filterMode === "pending") return guests.filter((g) => !g.sent);
    return guests;
  }, [guests, filterMode]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="guest-blast-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
      style={{ backgroundColor: "var(--gl-scrim)" }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="gl-card-elevated w-full max-w-3xl max-h-[90dvh] flex flex-col p-0 overflow-hidden"
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-[var(--gl-border-card)] flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[var(--gl-text-secondary)]">
              Generator Kirim Massal WhatsApp
            </p>
            <h2
              id="guest-blast-title"
              className="font-serif-heading text-xl font-bold text-[var(--gl-text)]"
            >
              {invitationTitle}
            </h2>
            <p className="text-xs text-[var(--gl-text-secondary)]">
              Tempel daftar nama tamu sekaligus untuk membuat tautan personal dan kirim cepat lewat WhatsApp.
            </p>
          </div>
          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="gl-btn-ghost text-xs px-3 py-2 shrink-0"
          >
            Tutup
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1">
          {/* Bulk Input */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="bulk-guest-names"
                className="text-sm font-medium text-[var(--gl-text)]"
              >
                Tambah Daftar Nama Tamu (1 nama per baris)
              </label>
              <button
                type="button"
                onClick={() => setShowTemplateEditor((prev) => !prev)}
                className="text-xs font-medium text-[var(--gl-primary-text)] hover:underline underline-offset-4 cursor-pointer py-1"
              >
                {showTemplateEditor
                  ? "Sembunyikan Template Pesan"
                  : "Ubah Template Pesan WA"}
              </button>
            </div>

            <textarea
              id="bulk-guest-names"
              rows={3}
              value={bulkInput}
              onChange={(e) => setBulkInput(e.target.value)}
              placeholder={
                "Bpk. Hendra Wijaya & Keluarga\nIbu Ratna Dewi\nDimas Pratama & Partner"
              }
              className="gl-input text-sm"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-[var(--gl-text-muted)]">
                Nama duplikat dilewati otomatis. Daftar tersimpan di browser ini.
              </span>
              <button
                type="button"
                onClick={handleAddBulk}
                disabled={!bulkInput.trim()}
                className="gl-btn-secondary text-xs"
              >
                Tambahkan ke Daftar
              </button>
            </div>
          </div>

          {/* Optional Message Template Editor */}
          {showTemplateEditor && (
            <div className="p-4 rounded-lg bg-[var(--gl-bg-alt)] border border-[var(--gl-border-card)] space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="wa-message-template"
                  className="text-xs font-semibold text-[var(--gl-text)]"
                >
                  Template Pesan WhatsApp
                </label>
                <button
                  type="button"
                  onClick={() => setMessageTemplate(DEFAULT_MESSAGE_TEMPLATE)}
                  className="text-xs text-[var(--gl-primary-text)] hover:underline cursor-pointer"
                >
                  Reset ke Default
                </button>
              </div>
              <textarea
                id="wa-message-template"
                rows={3}
                value={messageTemplate}
                onChange={(e) => setMessageTemplate(e.target.value)}
                className="gl-input text-xs"
              />
              <p className="text-xs text-[var(--gl-text-secondary)]">
                Variabel tersedia:{" "}
                <code className="font-mono-code text-xs">{"{nama}"}</code>,{" "}
                <code className="font-mono-code text-xs">{"{acara}"}</code>,{" "}
                <code className="font-mono-code text-xs">{"{tautan}"}</code>
              </p>
            </div>
          )}

          {/* Summary & Filters */}
          <div className="pt-4 border-t border-[var(--gl-border-card)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: "all", label: `Semua (${guests.length})` },
                    { id: "pending", label: `Belum Dikirim (${pendingCount})` },
                    { id: "sent", label: `Sudah Dikirim (${sentCount})` },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={filterMode === f.id}
                    data-selected={filterMode === f.id}
                    onClick={() => setFilterMode(f.id)}
                    className="gl-filter-chip gl-nums text-xs"
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {guests.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="gl-btn-ghost text-xs border border-[var(--gl-border-card)]"
                >
                  Unduh CSV
                </button>
              )}
            </div>

            {/* Guest List */}
            {filteredGuests.length === 0 ? (
              <div className="p-8 rounded-lg border border-dashed border-[var(--gl-border-input)] text-center space-y-1.5">
                <p className="font-serif-heading text-sm font-bold text-[var(--gl-text)]">
                  {guests.length === 0
                    ? "Belum Ada Daftar Tamu"
                    : "Tidak Ada Tamu pada Filter Ini"}
                </p>
                <p className="text-xs text-[var(--gl-text-secondary)] max-w-md mx-auto">
                  {guests.length === 0
                    ? "Tempel daftar nama tamu di kotak atas, lalu klik Tambahkan ke Daftar untuk mulai mengirim undangan lewat WhatsApp."
                    : "Ubah filter status pengiriman untuk melihat tamu lainnya."}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[var(--gl-border-card)] border-y border-[var(--gl-border-card)]">
                {filteredGuests.map((guest) => {
                  const waUrl = `https://wa.me/?text=${encodeURIComponent(
                    buildGuestMessage(guest.name)
                  )}`;
                  return (
                    <div
                      key={guest.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <input
                          type="checkbox"
                          checked={guest.sent}
                          onChange={() => handleToggleSent(guest.id)}
                          aria-label={`Tandai ${guest.name} sudah dikirim`}
                          className="w-4 h-4 mt-1 accent-[var(--gl-primary)] shrink-0 cursor-pointer"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`text-sm font-semibold truncate ${
                                guest.sent
                                  ? "text-[var(--gl-text-secondary)] line-through"
                                  : "text-[var(--gl-text)]"
                              }`}
                            >
                              {guest.name}
                            </span>
                            {guest.sent && (
                              <span className="gl-status-chip gl-status-success">
                                Terkirim
                              </span>
                            )}
                          </div>
                          <p className="font-mono-code text-[11px] text-[var(--gl-text-muted)] truncate">
                            /{invitationSlug}?to={encodeURIComponent(guest.name)}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0 pl-7 sm:pl-0">
                        <button
                          type="button"
                          onClick={() => handleCopyMessage(guest)}
                          className="gl-btn-ghost text-xs px-2.5 py-1.5 border border-[var(--gl-border-card)]"
                        >
                          {copiedId === guest.id ? "Disalin" : "Salin Pesan"}
                        </button>
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => handleToggleSent(guest.id, true)}
                          className="gl-btn-secondary text-xs px-3 py-1.5"
                        >
                          Kirim WA
                        </a>
                        <button
                          type="button"
                          onClick={() => handleDeleteGuest(guest.id)}
                          aria-label={`Hapus ${guest.name}`}
                          className="gl-btn-ghost text-xs px-2 py-1.5 text-[var(--gl-chip-error-text)]"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
