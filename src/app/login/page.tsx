"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useInvitme } from "@/context/InvitmeContext";

const SHOW_DEV_ACCOUNT_SWITCHER =
  process.env.NEXT_PUBLIC_DEV_TOOLS === "true";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const safeNext =
    nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
      ? nextPath
      : "/dashboard";

  const { users, currentUser, switchUser, loginWithEmail, logout, settings } =
    useInvitme();

  const [email, setEmail] = useState(
    SHOW_DEV_ACCOUNT_SWITCHER ? "rina.kartika@contoh.id" : ""
  );
  const [password, setPassword] = useState(
    SHOW_DEV_ACCOUNT_SWITCHER ? "rahasia123" : ""
  );
  const [showPassword, setShowPassword] = useState(false);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      setFeedback({
        ok: false,
        text: "Kata sandi minimal terdiri dari 6 karakter.",
      });
      return;
    }
    setSubmitting(true);
    setFeedback(null);
    const res = await loginWithEmail(email, password);
    setSubmitting(false);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setTimeout(() => router.push(safeNext), 300);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 md:py-16">
      <div
        className={
          SHOW_DEV_ACCOUNT_SWITCHER
            ? "grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            : "max-w-lg mx-auto"
        }
      >
        <div
          className={`${
            SHOW_DEV_ACCOUNT_SWITCHER ? "lg:col-span-7" : ""
          } gl-card p-6 sm:p-8 space-y-6`}
        >
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[var(--gl-text-secondary)]">
              Masuk ke Akun
            </p>
            <h1 className="font-serif-heading text-2xl sm:text-3xl font-bold text-[var(--gl-text)]">
              Kelola Undangan Anda
            </h1>
            <p className="text-sm text-[var(--gl-text-secondary)] leading-relaxed">
              Pantau konfirmasi kehadiran tamu, baca ucapan doa, atau lanjutkan menyusun draf undangan Anda.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-medium mb-1.5"
              >
                Alamat Email
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="gl-input text-sm"
                required
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-medium mb-1.5"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="gl-input text-sm pr-12"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? "Sembunyikan kata sandi"
                      : "Tampilkan kata sandi"
                  }
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-1 my-auto h-10 w-10 inline-flex items-center justify-center rounded-lg text-[var(--gl-text-secondary)] hover:text-[var(--gl-text)] hover:bg-[var(--gl-bg-alt)] transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <svg
                      aria-hidden="true"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg
                      aria-hidden="true"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {feedback && (
              <p
                role="alert"
                className={`py-2 border-y border-[var(--gl-border-card)] text-xs font-medium ${
                  feedback.ok
                    ? "text-[var(--gl-primary-text)]"
                    : "text-[var(--gl-chip-error-text)]"
                }`}
              >
                {feedback.text}
              </p>
            )}

            <div className="pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="gl-btn-primary text-sm w-full"
              >
                {submitting ? "Memproses..." : "Masuk dengan Email"}
              </button>
            </div>
          </form>

          <div className="pt-4 border-t border-[var(--gl-border-card)] flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="text-[var(--gl-text-secondary)]">
              Belum memiliki akun?
            </span>
            <Link
              href={
                nextPath
                  ? `/register?next=${encodeURIComponent(safeNext)}`
                  : "/register"
              }
              className="font-medium text-[var(--gl-primary-text)] hover:underline underline-offset-4 py-1"
            >
              Daftar Akun Baru (Gratis {settings.defaultFreeQuota} Undangan)
            </Link>
          </div>
        </div>

        {SHOW_DEV_ACCOUNT_SWITCHER && (
          <div className="lg:col-span-5 gl-card p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif-heading text-lg font-bold text-[var(--gl-text)]">
                Pilih Profil Akun
              </h2>
              <span className="gl-status-chip gl-status-neutral">
                Mode Dev
              </span>
            </div>
            <p className="text-xs text-[var(--gl-text-secondary)] leading-relaxed">
              Pilih salah satu profil pengujian di bawah ini untuk beralih sesi akun dengan cepat:
            </p>

            <div className="divide-y divide-[var(--gl-border-card)] border-y border-[var(--gl-border-card)]">
              {users.map((u) => {
                const active = currentUser?.id === u.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      switchUser(u.id);
                      router.push(
                        u.role === "super_admin" ? "/admin" : safeNext
                      );
                    }}
                    className="w-full text-left py-3.5 transition-colors cursor-pointer hover:text-[var(--gl-primary-text)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif-heading font-bold text-sm text-[var(--gl-text)]">
                        {u.name}
                      </span>
                      {active && (
                        <span className="gl-status-chip gl-status-success">
                          Aktif
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--gl-text-secondary)] mt-0.5">
                      {u.personaRole} · {u.email}
                    </p>
                    <p className="text-xs text-[var(--gl-primary-text)] gl-nums mt-1">
                      Kuota gratis terpakai: {u.freeQuotaUsed}/
                      {settings.defaultFreeQuota}
                    </p>
                  </button>
                );
              })}
            </div>

            {currentUser && (
              <div className="pt-3 border-t border-[var(--gl-border-card)]">
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setFeedback({
                      ok: true,
                      text: "Anda telah keluar dari sesi akun.",
                    });
                  }}
                  className="gl-btn-ghost text-xs w-full border border-[var(--gl-border-card)]"
                >
                  Keluar dari Akun ({currentUser.email})
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-5xl mx-auto px-4 py-16 text-center text-sm text-[var(--gl-text-secondary)]">
          Memuat halaman masuk...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
