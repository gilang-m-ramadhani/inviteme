"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useInvitme } from "@/context/InvitmeContext";

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const safeNext =
    nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
      ? nextPath
      : "/dashboard";
  const { registerWithEmail, settings } = useInvitme();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreeTerms) {
      setFeedback({
        ok: false,
        text: "Mohon setujui Syarat Layanan dan Kebijakan Privasi terlebih dahulu.",
      });
      return;
    }
    if (password.length < 8) {
      setFeedback({
        ok: false,
        text: "Kata sandi wajib minimal 8 karakter.",
      });
      return;
    }
    setSubmitting(true);
    setFeedback(null);
    const res = await registerWithEmail(email, password, fullName);
    setSubmitting(false);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setTimeout(() => router.push(safeNext), 300);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 md:py-16">
      <div className="gl-card p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[var(--gl-text-secondary)]">
            Pendaftaran Akun Baru
          </p>
          <h1 className="font-serif-heading text-2xl sm:text-3xl font-bold text-[var(--gl-text)]">
            Dapatkan {settings.defaultFreeQuota} Kuota Undangan Gratis
          </h1>
          <p className="text-sm text-[var(--gl-text-secondary)] leading-relaxed">
            Buat akun untuk mulai menyusun draf undangan dan memantau daftar kehadiran tamu acara Anda.
          </p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label
              htmlFor="reg-name"
              className="block text-sm font-medium mb-1.5"
            >
              Nama Lengkap
            </label>
            <input
              id="reg-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ketik nama lengkap Anda"
              className="gl-input text-sm"
              required
            />
          </div>

          <div>
            <label
              htmlFor="reg-email"
              className="block text-sm font-medium mb-1.5"
            >
              Alamat Email Aktif
            </label>
            <input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@domain.id"
              className="gl-input text-sm"
              required
            />
            <p className="text-xs text-[var(--gl-text-muted)] mt-1">
              Tautan verifikasi email dan bukti pembelian koin akan dikirimkan ke alamat ini.
            </p>
          </div>

          <div>
            <label
              htmlFor="reg-password"
              className="block text-sm font-medium mb-1.5"
            >
              Kata Sandi Baru
            </label>
            <div className="relative">
              <input
                id="reg-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 8 karakter"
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

          <div className="pt-1">
            <label className="inline-flex items-start gap-2.5 cursor-pointer min-h-[40px]">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="w-4 h-4 mt-1 accent-[var(--gl-primary)] shrink-0"
              />
              <span className="text-xs sm:text-sm text-[var(--gl-text-secondary)] leading-relaxed">
                Saya menyetujui Syarat Layanan dan Kebijakan Privasi inviteme.
              </span>
            </label>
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

          <button
            type="submit"
            disabled={submitting}
            className="gl-btn-primary text-sm w-full"
          >
            {submitting ? "Mendaftarkan..." : "Daftar & Masuk ke Dashboard"}
          </button>
        </form>

        <div className="pt-4 border-t border-[var(--gl-border-card)] flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="text-[var(--gl-text-secondary)]">
            Sudah memiliki akun?
          </span>
          <Link
            href={
              nextPath
                ? `/login?next=${encodeURIComponent(safeNext)}`
                : "/login"
            }
            className="font-medium text-[var(--gl-primary-text)] hover:underline underline-offset-4 py-1"
          >
            Masuk ke Akun
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-2xl mx-auto px-4 py-16 text-center text-sm text-[var(--gl-text-secondary)]">
          Memuat halaman pendaftaran...
        </div>
      }
    >
      <RegisterContent />
    </Suspense>
  );
}
