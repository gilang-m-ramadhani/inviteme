"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useInvitme } from "@/context/InvitmeContext";
import { PaymentMethod } from "@/types/invitme";
import { UIStateWrapper } from "@/components/UIStateView";

const SHOW_DEV_SIMULATION =
  process.env.NEXT_PUBLIC_ENABLE_PAYMENT_SIMULATOR === "true";

const PAYMENT_METHODS: {
  id: PaymentMethod;
  label: string;
  badge: string;
  feeNote: string;
}[] = [
  {
    id: "QRIS",
    label: "QRIS (E-Wallet & Mobile Banking)",
    badge: "QRIS",
    feeNote: "Konfirmasi otomatis",
  },
  {
    id: "BCA_VA",
    label: "BCA Virtual Account",
    badge: "BCA",
    feeNote: "Verifikasi otomatis",
  },
  {
    id: "MANDIRI_VA",
    label: "Mandiri Virtual Account",
    badge: "MANDIRI",
    feeNote: "Verifikasi otomatis",
  },
  {
    id: "BRI_VA",
    label: "BRI Virtual Account",
    badge: "BRI",
    feeNote: "Verifikasi otomatis",
  },
  {
    id: "GOPAY",
    label: "GoPay",
    badge: "GOPAY",
    feeNote: "Konfirmasi instan di aplikasi",
  },
  {
    id: "OVO",
    label: "OVO",
    badge: "OVO",
    feeNote: "Konfirmasi instan di aplikasi",
  },
];

function CoinsDashboardContent() {
  const searchParams = useSearchParams();
  const rawReturnTo = searchParams.get("returnTo");
  const returnTo =
    rawReturnTo && rawReturnTo.startsWith("/") && !rawReturnTo.startsWith("//")
      ? rawReturnTo
      : null;
  const initialPkgParam = searchParams.get("package");

  const {
    currentUser,
    coinPackages,
    orders,
    coinLedger,
    getUserCoinBalance,
    getUserFreeQuotaRemaining,
    createCoinOrder,
    simulateWebhookPayment,
    settings,
  } = useInvitme();

  const activePackages = useMemo(
    () => coinPackages.filter((p) => p.isActive),
    [coinPackages]
  );

  const [selectedPkgId, setSelectedPkgId] = useState(
    initialPkgParam || "pkg-populer"
  );
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>("QRIS");
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const activeUser = currentUser;
  const userOrders = useMemo(
    () => (activeUser ? orders.filter((o) => o.userId === activeUser.id) : []),
    [orders, activeUser]
  );
  const userLedger = useMemo(
    () =>
      activeUser ? coinLedger.filter((l) => l.userId === activeUser.id) : [],
    [coinLedger, activeUser]
  );

  if (!activeUser) {
    return (
      <div className="studio-gate max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="gl-card p-8 space-y-4">
          <h1 className="font-serif-heading text-2xl font-bold">
            Masuk untuk Membeli Koin
          </h1>
          <Link
            href="/login?next=/dashboard/coins"
            className="gl-btn-primary text-sm"
          >
            Masuk ke Akun
          </Link>
        </div>
      </div>
    );
  }

  const balance = getUserCoinBalance(activeUser.id);
  const freeQuota = getUserFreeQuotaRemaining(activeUser.id);
  const selectedPkg =
    activePackages.find((p) => p.id === selectedPkgId) ||
    activePackages[1] ||
    activePackages[0] ||
    null;

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPkg) return;
    const res = createCoinOrder(selectedPkg.id, selectedMethod);
    setFeedback({ ok: res.ok, text: res.message });
  };

  const orderStatusLabel: Record<string, string> = {
    paid: "Lunas",
    pending: "Menunggu Pembayaran",
    expired: "Kedaluwarsa",
    failed: "Gagal",
    refunded: "Dikembalikan",
  };

  const ledgerTypeLabel: Record<string, string> = {
    purchase: "Pembelian",
    spend: "Pemakaian",
    refund: "Pengembalian",
    admin_adjust: "Penyesuaian",
    bonus: "Bonus",
  };

  return (
    <div className="studio-page wallet-page max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-12 space-y-12">
      {/* Header & Current Balance Summary */}
      <div className="studio-heading gl-card p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[var(--gl-text-secondary)]">
            Dompet &amp; Riwayat Koin
          </p>
          <h1 className="font-serif-heading text-2xl sm:text-3xl font-bold text-[var(--gl-text)]">
            Beli Koin Undangan
          </h1>
          <p className="text-sm text-[var(--gl-text-secondary)] max-w-xl leading-relaxed">
            Saldo koin Anda tidak memiliki masa kedaluwarsa dan dapat digunakan kapan saja untuk menerbitkan undangan atau memperpanjang masa aktif.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 shrink-0">
          <div className="studio-balance border-t sm:border-t-0 sm:border-l border-[var(--gl-border-card)] pt-4 sm:pt-0 sm:pl-6">
            <span className="block text-xs text-[var(--gl-text-secondary)]">
              Saldo Koin Aktif
            </span>
            <strong className="font-serif-heading gl-nums text-2xl font-bold text-[var(--gl-primary-text)]">
              {balance} Koin
            </strong>
            <span className="block text-xs gl-nums text-[var(--gl-text-muted)]">
              Kuota gratis:{" "}
              {activeUser.role === "super_admin"
                ? "Unlimited (Super Admin)"
                : `${freeQuota}/${settings.defaultFreeQuota}`}
            </span>
          </div>
          {returnTo ? (
            <Link href={returnTo} className="gl-btn-secondary text-sm">
              ← Kembali ke Editor
            </Link>
          ) : (
            <Link href="/dashboard" className="gl-btn-ghost text-sm">
              ← Kembali ke Dashboard
            </Link>
          )}
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className={`gl-card p-4 flex items-center justify-between gap-4 text-sm font-medium ${
            feedback.ok
              ? "bg-[var(--gl-chip-success-bg)] text-[var(--gl-chip-success-text)] border-[var(--gl-chip-success-border)]"
              : "bg-[var(--gl-chip-error-bg)] text-[var(--gl-chip-error-text)] border-[var(--gl-chip-error-border)]"
          }`}
        >
          <div className="flex flex-wrap items-center gap-3">
            <span>{feedback.text}</span>
            {feedback.ok && returnTo && (
              <Link
                href={returnTo}
                className="underline font-semibold hover:opacity-80"
              >
                Kembali ke Editor untuk Terbitkan →
              </Link>
            )}
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs underline cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Package Picker + Payment Checkout Form */}
      <form
        onSubmit={handleCheckout}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-serif-heading text-xl font-bold text-[var(--gl-text)]">
            1. Pilih Paket Koin
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {activePackages.map((pkg) => {
              const selected = selectedPkg?.id === pkg.id;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setSelectedPkgId(pkg.id)}
                  className={`coin-package gl-card text-left p-6 cursor-pointer transition-colors ${
                    selected
                      ? "bg-[var(--gl-primary-soft)] border-2 border-[var(--gl-primary)]"
                      : ""
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-serif-heading font-bold text-base text-[var(--gl-text)]">
                      Paket {pkg.name}
                    </span>
                    {pkg.highlightLabel && (
                      <span className="gl-status-chip gl-status-success">
                        {pkg.highlightLabel}
                      </span>
                    )}
                  </div>
                  <p className="font-serif-heading gl-nums text-2xl font-bold text-[var(--gl-primary-text)]">
                    {pkg.coins} Koin
                  </p>
                  <p className="font-serif-heading gl-nums text-base font-bold mt-1 text-[var(--gl-text)]">
                    Rp {pkg.priceIdr.toLocaleString("id-ID")}{" "}
                    <span className="text-xs font-normal text-[var(--gl-text-secondary)]">
                      (Rp {pkg.pricePerCoinIdr.toLocaleString("id-ID")}/koin)
                    </span>
                  </p>
                  <p className="text-xs text-[var(--gl-text-secondary)] mt-2 leading-relaxed">
                    {pkg.suitableFor}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="checkout-panel lg:col-span-5 gl-card p-6 space-y-6">
          <h2 className="font-serif-heading text-xl font-bold text-[var(--gl-text)]">
            2. Metode Pembayaran
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {PAYMENT_METHODS.map((pm) => {
              const active = selectedMethod === pm.id;
              return (
                <label
                  key={pm.id}
                  className={`flex items-start gap-2.5 p-3 cursor-pointer min-h-[56px] rounded-lg border transition-colors ${
                    active
                      ? "border-[var(--gl-primary)] bg-[var(--gl-primary-soft)]"
                      : "border-[var(--gl-border-card)] hover:border-[var(--gl-border-hover)]"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={pm.id}
                    checked={active}
                    onChange={() => setSelectedMethod(pm.id)}
                    className="w-4 h-4 mt-0.5 accent-[var(--gl-primary)] shrink-0"
                  />
                  <div className="text-xs min-w-0">
                    <span
                      className={`font-semibold block leading-snug ${
                        active
                          ? "text-[var(--gl-primary-text)]"
                          : "text-[var(--gl-text)]"
                      }`}
                    >
                      {pm.badge}
                    </span>
                    <span className="text-[var(--gl-text-secondary)] block truncate">
                      {pm.feeNote}
                    </span>
                  </div>
                </label>
              );
            })}
          </div>

          {selectedPkg && (
            <div className="pt-3 border-t border-[var(--gl-border-card)] space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[var(--gl-text-secondary)]">
                  Paket Dipilih
                </span>
                <strong className="gl-nums">
                  {selectedPkg.name} ({selectedPkg.coins} Koin)
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--gl-text-secondary)]">
                  Metode Pembayaran
                </span>
                <strong>{selectedMethod}</strong>
              </div>
              <div className="flex justify-between pt-2 border-t border-[var(--gl-border-card)] text-sm">
                <span className="font-semibold">Total Pembayaran</span>
                <strong className="gl-nums text-[var(--gl-primary-text)]">
                  Rp {selectedPkg.priceIdr.toLocaleString("id-ID")}
                </strong>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={!selectedPkg}
            className="gl-btn-primary text-sm w-full"
          >
            Buat Pesanan Pembayaran
          </button>
        </div>
      </form>

      {/* Orders List */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-serif-heading text-xl font-bold text-[var(--gl-text)]">
            Daftar Pesanan Pembayaran
          </h2>
          <p className="text-xs text-[var(--gl-text-secondary)]">
            Pesanan yang telah dibayar akan langsung menambah saldo koin Anda secara otomatis.
          </p>
        </div>

        <UIStateWrapper
          loadingText="Memuat daftar pesanan..."
          emptyTitle="Belum Ada Pesanan Koin"
          emptyDescription="Pilih salah satu paket koin di atas untuk membuat pesanan pertama Anda."
          errorTitle="Gagal Memuat Daftar Pesanan"
          errorDescription="Koneksi ke layanan transaksi terputus sementara."
          isDataEmpty={userOrders.length === 0}
        >
          <div className="gl-card p-0 overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[var(--gl-border-card)] bg-[var(--gl-bg)] text-[var(--gl-text-secondary)]">
                  <th className="py-3 px-4 font-medium">ID Pesanan</th>
                  <th className="py-3 px-4 font-medium">Paket</th>
                  <th className="py-3 px-4 font-medium">Nominal</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--gl-border-card)]">
                {userOrders.map((ord) => (
                  <tr key={ord.id}>
                    <td className="py-3 px-4 font-mono-code font-medium">
                      {ord.id}
                      <span className="block text-[11px] text-[var(--gl-text-muted)]">
                        {ord.gatewayRef}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <strong>{ord.packageName}</strong>
                      <span className="block text-xs text-[var(--gl-text-secondary)]">
                        {ord.createdAt.slice(0, 16).replace("T", " ")}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono-code">
                      Rp {ord.amountIdr.toLocaleString("id-ID")} (
                      {ord.paymentMethod})
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`gl-status-chip ${
                          ord.status === "paid"
                            ? "gl-status-success"
                            : ord.status === "pending"
                            ? "gl-status-warn"
                            : "gl-status-error"
                        }`}
                      >
                        {orderStatusLabel[ord.status] || ord.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {SHOW_DEV_SIMULATION ? (
                        <button
                          type="button"
                          onClick={() => {
                            const res = simulateWebhookPayment(ord.id);
                            setFeedback({ ok: res.ok, text: res.message });
                          }}
                          className={
                            ord.status === "pending"
                              ? "gl-btn-secondary text-xs"
                              : "gl-btn-ghost text-xs"
                          }
                        >
                          {ord.status === "pending"
                            ? "Simulasi Bayar (Dev)"
                            : "Periksa Status"}
                        </button>
                      ) : (
                        <span className="text-xs text-[var(--gl-text-secondary)]">
                          {ord.status === "pending"
                            ? `Selesaikan via ${ord.paymentMethod}`
                            : "Selesai"}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </UIStateWrapper>
      </section>

      {/* Coin Ledger History */}
      <section id="riwayat-ledger" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif-heading text-xl font-bold text-[var(--gl-text)]">
              Riwayat Transaksi Koin
            </h2>
            <p className="text-xs text-[var(--gl-text-secondary)]">
              Catatan lengkap penambahan dan penggunaan koin pada akun Anda.
            </p>
          </div>
          <span className="gl-status-chip gl-status-success">
            Saldo Akhir: {balance} Koin
          </span>
        </div>

        <UIStateWrapper
          loadingText="Memuat riwayat koin..."
          emptyTitle="Belum Ada Riwayat Transaksi Koin"
          emptyDescription="Transaksi pembelian paket koin dan penerbitan undangan akan tercatat di sini."
          errorTitle="Gagal Memuat Riwayat Koin"
          errorDescription="Terjadi kendala saat mengambil riwayat transaksi koin."
          isDataEmpty={userLedger.length === 0}
        >
          <div className="gl-card p-0 overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[var(--gl-border-card)] bg-[var(--gl-bg)] text-[var(--gl-text-secondary)]">
                  <th className="py-3 px-4 font-medium">ID</th>
                  <th className="py-3 px-4 font-medium">Jenis</th>
                  <th className="py-3 px-4 font-medium">Perubahan</th>
                  <th className="py-3 px-4 font-medium">Referensi</th>
                  <th className="py-3 px-4 font-medium">Keterangan</th>
                  <th className="py-3 px-4 font-medium">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--gl-border-card)]">
                {userLedger.map((row) => (
                  <tr key={row.id}>
                    <td className="py-3 px-4 font-mono-code font-medium">
                      {row.id}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`gl-status-chip ${
                          row.delta > 0
                            ? "gl-status-success"
                            : "gl-status-neutral"
                        }`}
                      >
                        {ledgerTypeLabel[row.type] || row.type}
                      </span>
                    </td>
                    <td
                      className={`py-3 px-4 font-mono-code font-semibold ${
                        row.delta > 0
                          ? "text-[var(--gl-primary-text)]"
                          : "text-[var(--gl-text)]"
                      }`}
                    >
                      {row.delta > 0 ? `+${row.delta}` : row.delta} Koin
                    </td>
                    <td className="py-3 px-4 font-mono-code text-xs">
                      {row.referenceId}
                    </td>
                    <td className="py-3 px-4 text-xs text-[var(--gl-text-secondary)]">
                      {row.note}
                    </td>
                    <td className="py-3 px-4 font-mono-code text-xs text-[var(--gl-text-muted)]">
                      {row.createdAt.slice(0, 16).replace("T", " ")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </UIStateWrapper>
      </section>
    </div>
  );
}

export default function CoinsDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-6xl mx-auto px-4 py-12 text-center text-sm text-[var(--gl-text-secondary)]">
          Memuat halaman dompet koin...
        </div>
      }
    >
      <CoinsDashboardContent />
    </Suspense>
  );
}
