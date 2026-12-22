"use client";

import React from "react";
import { useInvitme } from "@/context/InvitmeContext";

interface UIStateWrapperProps {
  loadingText: string;
  emptyTitle: string;
  emptyDescription: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  errorTitle: string;
  errorDescription: string;
  isDataEmpty?: boolean;
  children: React.ReactNode;
}

export function UIStateWrapper({
  loadingText,
  emptyTitle,
  emptyDescription,
  emptyActionLabel,
  onEmptyAction,
  errorTitle,
  errorDescription,
  isDataEmpty = false,
  children,
}: UIStateWrapperProps) {
  const { uiStateMode, setUiStateMode } = useInvitme();

  if (uiStateMode === "loading") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="gl-card p-8 my-4 text-center"
      >
        <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-lg bg-[var(--gl-bg)] border border-[var(--gl-border-card)] mb-3">
          <span
            aria-hidden="true"
            className="w-2.5 h-2.5 rounded-full bg-[var(--gl-primary)] animate-pulse motion-reduce:animate-none"
          />
          <span className="font-medium text-sm text-[var(--gl-text)]">{loadingText}</span>
        </div>
        <p className="text-sm text-[var(--gl-text-secondary)] max-w-md mx-auto">
          Sedang mengambil data terbaru. Mohon tunggu sebentar.
        </p>
      </div>
    );
  }

  if (uiStateMode === "error") {
    return (
      <div
        role="alert"
        className="gl-card p-6 my-4 border-[var(--gl-chip-error-border)] bg-[var(--gl-chip-error-bg)] text-[var(--gl-chip-error-text)]"
      >
        <div className="max-w-xl space-y-2">
          <h3 className="font-serif-heading text-base font-bold">{errorTitle}</h3>
          <p className="text-sm">{errorDescription}</p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setUiStateMode("normal")}
              className="gl-btn-secondary text-xs"
            >
              Muat Ulang Data
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (uiStateMode === "empty" || isDataEmpty) {
    return (
      <div className="gl-card p-8 my-4 text-center space-y-2">
        <h3 className="font-serif-heading text-base font-bold text-[var(--gl-text)]">{emptyTitle}</h3>
        <p className="text-sm text-[var(--gl-text-secondary)] max-w-md mx-auto">
          {emptyDescription}
        </p>
        {(emptyActionLabel && onEmptyAction) || uiStateMode === "empty" ? (
          <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
            {emptyActionLabel && onEmptyAction && (
              <button type="button" onClick={onEmptyAction} className="gl-btn-secondary text-sm">
                {emptyActionLabel}
              </button>
            )}
            {uiStateMode === "empty" && (
              <button
                type="button"
                onClick={() => setUiStateMode("normal")}
                className="gl-btn-ghost text-xs"
              >
                Kembalikan tampilan normal
              </button>
            )}
          </div>
        ) : null}
      </div>
    );
  }

  return <>{children}</>;
}
