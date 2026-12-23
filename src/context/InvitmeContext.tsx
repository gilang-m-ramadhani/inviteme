"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  AppSettings,
  AuditLogEntry,
  CoinLedgerEntry,
  CoinPackage,
  ContentReport,
  Invitation,
  InvitationContentData,
  InvitationStatus,
  InvitationTemplate,
  Order,
  PaymentMethod,
  RefundRequest,
  RSVPItem,
  TemplateTier,
  UIStateMode,
  UserProfile,
  WishItem,
} from "@/types/invitme";
import {
  INITIAL_APP_SETTINGS,
  INITIAL_AUDIT_LOGS,
  INITIAL_COIN_LEDGER,
  INITIAL_COIN_PACKAGES,
  INITIAL_INVITATIONS,
  INITIAL_ORDERS,
  INITIAL_REFUNDS,
  INITIAL_REPORTS,
  INITIAL_RSVPS,
  INITIAL_TEMPLATES,
  INITIAL_USERS,
  INITIAL_WISHES,
} from "@/lib/initial-data";
import { apiClient } from "@/lib/api-client";

export interface PublishCostBreakdown {
  usesFreeQuota: boolean;
  baseCoinCost: number;
  surchargeCoinCost: number;
  totalCoinsRequired: number;
  currentBalance: number;
  balanceAfter: number;
  canAfford: boolean;
  templateTier: TemplateTier;
}

interface InvitmeContextValue {
  theme: "light" | "dark";
  toggleTheme: () => void;
  uiStateMode: UIStateMode;
  setUiStateMode: (mode: UIStateMode) => void;
  storageError: string | null;
  clearStorageError: () => void;
  users: UserProfile[];
  currentUser: UserProfile | null;
  authLoading: boolean;
  switchUser: (userId: string) => void;
  loginWithEmail: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; message: string }>;
  registerWithEmail: (
    email: string,
    password: string,
    fullName: string
  ) => Promise<{ ok: boolean; message: string }>;
  logout: () => Promise<void>;
  admin2faVerified: boolean;
  verifyAdmin2fa: (totpCode: string) => boolean;
  templates: InvitationTemplate[];
  invitations: Invitation[];
  rsvps: RSVPItem[];
  wishes: WishItem[];
  coinPackages: CoinPackage[];
  orders: Order[];
  coinLedger: CoinLedgerEntry[];
  reports: ContentReport[];
  refunds: RefundRequest[];
  auditLogs: AuditLogEntry[];
  settings: AppSettings;
  getUserCoinBalance: (userId: string) => number;
  getUserFreeQuotaRemaining: (userId: string) => number;
  getPublishCostBreakdown: (userId: string, templateId: string) => PublishCostBreakdown;
  checkSlugAvailability: (slug: string, excludeInvitationId?: string) => {
    available: boolean;
    suggestion: string;
  };
  createDraftInvitation: (
    templateId: string,
    customTitle?: string
  ) => Promise<{ ok: boolean; invitation?: Invitation; message: string }>;
  duplicateInvitation: (invitationId: string) => Invitation | null;
  updateInvitationDraft: (
    invitationId: string,
    updates: {
      title?: string;
      slug?: string;
      eventDate?: string;
      templateId?: string;
      data?: Partial<InvitationContentData>;
    }
  ) => { ok: boolean; message: string };
  publishInvitation: (invitationId: string) => Promise<{
    ok: boolean;
    needsCoins: boolean;
    message: string;
  }>;
  extendInvitation: (invitationId: string) => { ok: boolean; message: string };
  deleteInvitation: (invitationId: string) => { ok: boolean; message: string };
  createCoinOrder: (
    packageId: string,
    paymentMethod: PaymentMethod
  ) => { ok: boolean; order?: Order; message: string };
  simulateWebhookPayment: (orderId: string) => { ok: boolean; message: string };
  submitGuestRsvp: (
    invitationId: string,
    guestName: string,
    attendance: "hadir" | "tidak_hadir" | "masih_ragu",
    paxCount: number
  ) => { ok: boolean; message: string };
  submitGuestWish: (
    invitationId: string,
    guestName: string,
    message: string
  ) => { ok: boolean; message: string };
  submitContentReport: (
    invitationId: string,
    reporterName: string,
    reason: string
  ) => { ok: boolean; message: string };
  adminToggleTemplateTier: (
    templateId: string,
    newTier: TemplateTier,
    reason: string
  ) => { ok: boolean; message: string; warning?: string };
  adminToggleTemplateActive: (
    templateId: string,
    reason: string
  ) => { ok: boolean; message: string };
  adminRegisterTemplate: (
    payload: {
      name: string;
      categorySlug: InvitationTemplate["categorySlug"];
      componentKey: InvitationTemplate["componentKey"];
      tier: TemplateTier;
      description: string;
    },
    reason: string
  ) => { ok: boolean; message: string };
  adminUpdateCoinPackage: (
    packageId: string,
    updates: { priceIdr: number; coins: number; isActive: boolean },
    reason: string
  ) => { ok: boolean; message: string };
  adminAdjustUserCoins: (
    userId: string,
    delta: number,
    reason: string,
    totpConfirmation?: string
  ) => { ok: boolean; message: string };
  adminToggleUserSuspend: (
    userId: string,
    reason: string
  ) => { ok: boolean; message: string };
  adminSetInvitationStatus: (
    invitationId: string,
    status: InvitationStatus,
    reason: string
  ) => { ok: boolean; message: string };
  adminDeleteSpamWish: (wishId: string, reason: string) => { ok: boolean; message: string };
  adminHandleReport: (
    reportId: string,
    status: ContentReport["status"],
    note: string,
    suspendInvitation: boolean
  ) => { ok: boolean; message: string };
  adminSyncOrderLedger: (orderId: string, reason: string) => { ok: boolean; message: string };
  adminProcessRefund: (
    refundId: string,
    approve: boolean,
    reason: string
  ) => { ok: boolean; message: string };
  adminUpdateSettings: (
    newSettings: AppSettings,
    reason: string
  ) => { ok: boolean; message: string };
  resetAllDemoData: () => void;
}

const STORAGE_KEY = "inviteme_greenleaf_state_v2";

const InvitmeContext = createContext<InvitmeContextValue | undefined>(undefined);

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 48);
}

function addMonths(dateInput: Date | number | string, months: number): Date {
  const d = new Date(dateInput);
  const originalDay = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + months);
  const daysInTargetMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(originalDay, daysInTargetMonth));
  return d;
}

export function InvitmeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [uiStateMode, setUiStateMode] = useState<UIStateMode>("normal");
  const [users, setUsers] = useState<UserProfile[]>(INITIAL_USERS);
  const [currentUserId, setCurrentUserId] = useState<string>("");
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [admin2faVerified, setAdmin2faVerified] = useState<boolean>(true);
  const [templates, setTemplates] = useState<InvitationTemplate[]>(INITIAL_TEMPLATES);
  const [invitations, setInvitations] = useState<Invitation[]>(INITIAL_INVITATIONS);
  const [rsvps, setRsvps] = useState<RSVPItem[]>(INITIAL_RSVPS);
  const [wishes, setWishes] = useState<WishItem[]>(INITIAL_WISHES);
  const [coinPackages, setCoinPackages] = useState<CoinPackage[]>(INITIAL_COIN_PACKAGES);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [coinLedger, setCoinLedger] = useState<CoinLedgerEntry[]>(INITIAL_COIN_LEDGER);
  const [reports, setReports] = useState<ContentReport[]>(INITIAL_REPORTS);
  const [refunds, setRefunds] = useState<RefundRequest[]>(INITIAL_REFUNDS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [settings, setSettings] = useState<AppSettings>(INITIAL_APP_SETTINGS);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const clearStorageError = () => setStorageError(null);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("inviteme_theme");
      if (savedTheme === "dark" || savedTheme === "light") {
        setTheme(savedTheme);
        document.documentElement.setAttribute("data-theme", savedTheme);
      } else {
        document.documentElement.setAttribute("data-theme", "light");
      }

      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.users) setUsers(parsed.users);
        if (parsed.templates) setTemplates(parsed.templates);
        if (parsed.invitations) setInvitations(parsed.invitations);
        if (parsed.rsvps) setRsvps(parsed.rsvps);
        if (parsed.wishes) setWishes(parsed.wishes);
        if (parsed.coinPackages) setCoinPackages(parsed.coinPackages);
        if (parsed.orders) setOrders(parsed.orders);
        if (parsed.coinLedger) setCoinLedger(parsed.coinLedger);
        if (parsed.reports) setReports(parsed.reports);
        if (parsed.refunds) setRefunds(parsed.refunds);
        if (parsed.auditLogs) setAuditLogs(parsed.auditLogs);
        if (parsed.settings) setSettings(parsed.settings);
      }
    } catch {
      // Ignore storage read errors in restricted environments.
    }
    setHydrated(true);

    // Restore authenticated session strictly from server (HttpOnly cookie / Supabase)
    apiClient.auth
      .me()
      .then(async (res) => {
        if (res.ok && res.data?.user) {
          const srvUser = res.data.user;
          setUsers((prev) => {
            const exists = prev.some((u) => u.id === srvUser.id);
            const mapped: UserProfile = {
              id: srvUser.id,
              name: srvUser.name,
              email: srvUser.email,
              personaRole:
                srvUser.role === "super_admin"
                  ? "Super Admin"
                  : "Pengguna Terdaftar",
              role: srvUser.role,
              emailVerified: true,
              freeQuotaTotal: INITIAL_APP_SETTINGS.defaultFreeQuota,
              freeQuotaUsed: srvUser.freeQuotaUsed,
              isSuspended: srvUser.isSuspended,
              riskFlags: [],
              createdAt: new Date().toISOString(),
            };
            if (!exists) return [mapped, ...prev];
            return prev.map((u) =>
              u.id === srvUser.id
                ? {
                    ...u,
                    name: srvUser.name,
                    email: srvUser.email,
                    role: srvUser.role,
                    freeQuotaUsed: srvUser.freeQuotaUsed,
                    isSuspended: srvUser.isSuspended,
                  }
                : u
            );
          });
          setCurrentUserId(srvUser.id);

          // Sync user's invitations from server so state survives reload & devices
          const invRes = await apiClient.invitations.list();
          if (invRes.ok && Array.isArray(invRes.data)) {
            const serverRows = invRes.data as Array<{
              id: string;
              user_id: string;
              template_id: string;
              slug: string;
              title: string;
              event_date: string | null;
              status: InvitationStatus;
              published_at: string | null;
              expires_at: string | null;
              paid_with: string | null;
              coins_spent: number;
              data: InvitationContentData;
              updated_at: string;
            }>;
            if (serverRows.length > 0) {
              setInvitations((prev) => {
                const byId = new Map(prev.map((item) => [item.id, item]));
                serverRows.forEach((row) => {
                  const tpl =
                    INITIAL_TEMPLATES.find((t) => t.id === row.template_id) ||
                    INITIAL_TEMPLATES[0];
                  byId.set(row.id, {
                    id: row.id,
                    userId: row.user_id,
                    templateId: row.template_id,
                    slug: row.slug,
                    title: row.title,
                    categorySlug: tpl.categorySlug,
                    eventDate: row.event_date || tpl.defaultData.eventDate,
                    status: row.status,
                    publishedAt: row.published_at,
                    expiresAt: row.expires_at,
                    paidWith:
                      row.paid_with === "free_quota"
                        ? "free_quota"
                        : row.paid_with
                        ? "coin"
                        : null,
                    coinsSpent: row.coins_spent || 0,
                    viewsCount: byId.get(row.id)?.viewsCount || 0,
                    data:
                      row.data && Object.keys(row.data).length > 0
                        ? row.data
                        : tpl.defaultData,
                    updatedAt: row.updated_at,
                  });
                });
                return Array.from(byId.values());
              });
            }
          }
        } else {
          setCurrentUserId("");
        }
      })
      .catch(() => {
        setCurrentUserId("");
      })
      .finally(() => {
        setAuthLoading(false);
      });

    // Sync all public app settings from backend API (H08)
    apiClient.public.getSettings().then((res) => {
      if (res.ok && res.data) {
        const s = res.data as Record<string, unknown>;
        setSettings((prev) => ({
          ...prev,
          maintenanceMode: Boolean(s.maintenance_mode ?? s.maintenanceMode ?? prev.maintenanceMode),
          defaultFreeQuota: Number(s.free_invitation_quota ?? s.defaultFreeQuota ?? prev.defaultFreeQuota),
          baseInvitationCoinCost: Number(s.coin_cost_invitation ?? s.baseInvitationCoinCost ?? prev.baseInvitationCoinCost),
          premium1CoinSurcharge: Number(s.coin_cost_premium_default ?? s.premium1CoinSurcharge ?? prev.premium1CoinSurcharge),
          premium2CoinSurcharge: Number(s.coin_cost_premium_plus_default ?? s.premium2CoinSurcharge ?? prev.premium2CoinSurcharge),
          extensionCoinCost: Number(s.coin_cost_extension ?? s.extensionCoinCost ?? prev.extensionCoinCost),
          extensionMonths: Number(s.extension_months ?? s.extensionMonths ?? prev.extensionMonths),
          activeDaysAfterEvent: Number(s.active_days_after_event ?? s.activeDaysAfterEvent ?? prev.activeDaysAfterEvent),
          maxPhotoSizeMb: Number(s.upload_max_photo_mb ?? s.maxPhotoSizeMb ?? prev.maxPhotoSizeMb),
          maxPhotosPerInvitation: Number(s.upload_max_photos ?? s.maxPhotosPerInvitation ?? prev.maxPhotosPerInvitation),
        }));
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          users,
          currentUserId,
          templates,
          invitations,
          rsvps,
          wishes,
          coinPackages,
          orders,
          coinLedger,
          reports,
          refunds,
          auditLogs,
          settings,
        })
      );
      if (storageError) setStorageError(null);
    } catch (err: unknown) {
      const isQuota =
        err instanceof DOMException &&
        (err.code === 22 ||
          err.code === 1014 ||
          err.name === "QuotaExceededError" ||
          err.name === "NS_ERROR_DOM_QUOTA_REACHED");
      if (isQuota) {
        setStorageError(
          "Penyimpanan lokal penuh. Hapus beberapa foto atau draf agar perubahan tersimpan."
        );
      }
    }
  }, [
    hydrated,
    users,
    currentUserId,
    templates,
    invitations,
    rsvps,
    wishes,
    coinPackages,
    orders,
    coinLedger,
    reports,
    refunds,
    auditLogs,
    settings,
  ]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("inviteme_theme", next);
      } catch {
        // Ignore storage errors.
      }
      return next;
    });
  };

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) || null,
    [users, currentUserId]
  );

  const getUserCoinBalance = (userId: string): number => {
    return coinLedger
      .filter((entry) => entry.userId === userId)
      .reduce((sum, entry) => sum + entry.delta, 0);
  };

  const getUserFreeQuotaRemaining = (userId: string): number => {
    const u = users.find((item) => item.id === userId);
    if (!u) return 0;
    if (u.role === "super_admin") return Number.POSITIVE_INFINITY;
    return Math.max(0, settings.defaultFreeQuota - u.freeQuotaUsed);
  };

  const getPublishCostBreakdown = (
    userId: string,
    templateId: string
  ): PublishCostBreakdown => {
    const u = users.find((item) => item.id === userId);
    const tpl = templates.find((t) => t.id === templateId) || templates[0];
    const currentBalance = getUserCoinBalance(userId);
    if (u?.role === "super_admin") {
      return {
        usesFreeQuota: true,
        baseCoinCost: 0,
        surchargeCoinCost: 0,
        totalCoinsRequired: 0,
        currentBalance,
        balanceAfter: currentBalance,
        canAfford: true,
        templateTier: tpl.tier,
      };
    }
    const freeRemaining = getUserFreeQuotaRemaining(userId);
    const usesFreeQuota = freeRemaining > 0;
    const baseCoinCost = usesFreeQuota ? 0 : settings.baseInvitationCoinCost;
    const surchargeCoinCost =
      tpl.tier === "premium_1"
        ? settings.premium1CoinSurcharge
        : tpl.tier === "premium_2"
        ? settings.premium2CoinSurcharge
        : 0;
    const totalCoinsRequired = baseCoinCost + surchargeCoinCost;
    return {
      usesFreeQuota,
      baseCoinCost,
      surchargeCoinCost,
      totalCoinsRequired,
      currentBalance,
      balanceAfter: currentBalance - totalCoinsRequired,
      canAfford: currentBalance >= totalCoinsRequired,
      templateTier: tpl.tier,
    };
  };

  const checkSlugAvailability = (slug: string, excludeInvitationId?: string) => {
    const clean = slugify(slug || "undangan-baru");
    const conflict = invitations.some(
      (inv) => inv.slug === clean && inv.id !== excludeInvitationId
    );
    if (!conflict) {
      return { available: true, suggestion: clean };
    }
    let counter = 1;
    let candidate = `${clean}-${counter}`;
    while (invitations.some((inv) => inv.slug === candidate && inv.id !== excludeInvitationId)) {
      counter += 1;
      candidate = `${clean}-${counter}`;
    }
    return { available: false, suggestion: candidate };
  };

  const switchUser = (userId: string) => {
    setCurrentUserId(userId);
  };

  const loginWithEmail = async (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      return { ok: false, message: "Masukkan alamat email yang valid." };
    }
    const res = await apiClient.auth.login(cleanEmail, password);
    if (!res.ok || !res.data?.user) {
      return {
        ok: false,
        message: res.error || "Email atau kata sandi tidak sesuai.",
      };
    }
    const srvUser = res.data.user;
    const mapped: UserProfile = {
      id: srvUser.id,
      name: srvUser.name,
      email: srvUser.email,
      personaRole:
        srvUser.role === "super_admin" ? "Super Admin" : "Pengguna Terdaftar",
      role: srvUser.role,
      emailVerified: true,
      freeQuotaTotal: settings.defaultFreeQuota,
      freeQuotaUsed: srvUser.freeQuotaUsed,
      isSuspended: srvUser.isSuspended,
      riskFlags: [],
      createdAt: srvUser.createdAt,
    };
    setUsers((prev) =>
      prev.some((u) => u.id === mapped.id)
        ? prev.map((u) => (u.id === mapped.id ? mapped : u))
        : [mapped, ...prev]
    );
    setCurrentUserId(mapped.id);

    // Sync logged-in user's invitations immediately from server (C01/C02)
    try {
      const invRes = await apiClient.invitations.list();
      if (invRes.ok && Array.isArray(invRes.data)) {
        const serverRows = invRes.data as Array<{
          id: string;
          user_id: string;
          template_id: string;
          slug: string;
          title: string;
          event_date: string | null;
          status: InvitationStatus;
          published_at: string | null;
          expires_at: string | null;
          paid_with: string | null;
          coins_spent: number;
          data: InvitationContentData;
          updated_at: string;
        }>;
        setInvitations((prev) => {
          const byId = new Map(prev.map((item) => [item.id, item]));
          serverRows.forEach((row) => {
            const tpl =
              INITIAL_TEMPLATES.find((t) => t.id === row.template_id) ||
              INITIAL_TEMPLATES[0];
            byId.set(row.id, {
              id: row.id,
              userId: row.user_id,
              templateId: row.template_id,
              slug: row.slug,
              title: row.title,
              categorySlug: tpl.categorySlug,
              eventDate: row.event_date || tpl.defaultData.eventDate,
              status: row.status,
              publishedAt: row.published_at,
              expiresAt: row.expires_at,
              paidWith:
                row.paid_with === "free_quota"
                  ? "free_quota"
                  : row.paid_with
                  ? "coin"
                  : null,
              coinsSpent: row.coins_spent || 0,
              viewsCount: byId.get(row.id)?.viewsCount || 0,
              data:
                row.data && Object.keys(row.data).length > 0
                  ? row.data
                  : tpl.defaultData,
              updatedAt: row.updated_at,
            });
          });
          return Array.from(byId.values());
        });
      }
    } catch {
      // Non-fatal: dashboard will still render available invitations
    }

    return {
      ok: true,
      message: res.message || `Selamat datang kembali, ${mapped.name}.`,
    };
  };

  const registerWithEmail = async (
    email: string,
    password: string,
    fullName: string
  ) => {
    const res = await apiClient.auth.register(email, password, fullName);
    if (!res.ok || !res.data?.user) {
      return {
        ok: false,
        message: res.error || "Gagal mendaftar akun baru.",
      };
    }
    const srvUser = res.data.user;
    const mapped: UserProfile = {
      id: srvUser.id,
      name: srvUser.name,
      email: srvUser.email,
      personaRole: "Pengguna Terdaftar",
      role: "user",
      emailVerified: true,
      freeQuotaTotal: settings.defaultFreeQuota,
      freeQuotaUsed: srvUser.freeQuotaUsed,
      isSuspended: srvUser.isSuspended,
      riskFlags: [],
      createdAt: srvUser.createdAt,
    };
    setUsers((prev) => [mapped, ...prev.filter((u) => u.id !== mapped.id)]);
    setCurrentUserId(mapped.id);
    return {
      ok: true,
      message:
        res.message ||
        `Akun berhasil dibuat. Anda mendapat ${settings.defaultFreeQuota} kuota undangan gratis.`,
    };
  };

  const logout = async () => {
    await apiClient.auth.logout().catch(() => {});
    setCurrentUserId("");
    setAdmin2faVerified(false);
    // Isolate browser cache between accounts: drop private drafts on logout
    setInvitations((prev) => prev.filter((inv) => inv.status === "published"));
  };

  const verifyAdmin2fa = (totpCode: string) => {
    // Client helper kept for interface compatibility; actual admin MFA is enforced server-side via /api/admin/mfa/verify
    const isSixDigits = /^\d{6}$/.test(totpCode.trim());
    if (isSixDigits) {
      setAdmin2faVerified(true);
      return true;
    }
    return false;
  };

  const appendAuditLog = (
    action: string,
    target: string,
    beforeValue: string,
    afterValue: string,
    reason: string
  ) => {
    const entry: AuditLogEntry = {
      id: `AUD-${Date.now().toString().slice(-5)}`,
      actorEmail: "admin@inviteme.id",
      actorRole: "Super Admin",
      action,
      target,
      beforeValue,
      afterValue,
      reason,
      ipAddress: "103.144.22.10",
      createdAt: new Date().toISOString(),
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  const createDraftInvitation = async (
    templateId: string,
    customTitle?: string
  ): Promise<{ ok: boolean; invitation?: Invitation; message: string }> => {
    if (settings.maintenanceMode) {
      return {
        ok: false,
        message: "Sistem sedang dalam pemeliharaan. Pembuatan draf ditunda sementara.",
      };
    }
    if (!currentUser) {
      return {
        ok: false,
        message: "Silakan masuk ke akun terlebih dahulu untuk membuat draf.",
      };
    }

    const tpl = templates.find((t) => t.id === templateId) || templates[0];
    const title = customTitle?.trim() || tpl.defaultData.eventTitle;
    const baseSlug = slugify(title || tpl.name);
    const { available, suggestion } = checkSlugAvailability(baseSlug);
    const desiredSlug = available ? baseSlug : suggestion;
    const clonedData: InvitationContentData = JSON.parse(
      JSON.stringify(tpl.defaultData)
    );
    if (customTitle?.trim()) {
      clonedData.eventTitle = customTitle.trim();
    }

    const res = await apiClient.invitations.create({
      templateId: tpl.id,
      title,
      slug: desiredSlug,
      eventDate: tpl.defaultData.eventDate,
      data: clonedData as unknown as Record<string, unknown>,
    });

    if (!res.ok || !res.data) {
      return {
        ok: false,
        message:
          res.error || "Gagal menyimpan draf undangan di server. Pastikan Anda sudah masuk.",
      };
    }

    const srvInv = res.data as {
      id: string;
      user_id: string;
      template_id: string;
      slug: string;
      title: string;
      event_date: string | null;
      status: InvitationStatus;
      updated_at: string;
    };

    const newInv: Invitation = {
      id: srvInv.id,
      userId: srvInv.user_id || currentUser.id,
      templateId: srvInv.template_id || tpl.id,
      slug: srvInv.slug || desiredSlug,
      title: srvInv.title || title,
      categorySlug: tpl.categorySlug,
      eventDate: srvInv.event_date || tpl.defaultData.eventDate,
      status: srvInv.status || "draft",
      publishedAt: null,
      expiresAt: null,
      paidWith: null,
      coinsSpent: 0,
      viewsCount: 0,
      data: clonedData,
      updatedAt: srvInv.updated_at || new Date().toISOString(),
    };

    setInvitations((prev) => [
      newInv,
      ...prev.filter((item) => item.id !== newInv.id),
    ]);
    return {
      ok: true,
      invitation: newInv,
      message: "Draf undangan berhasil dibuat.",
    };
  };

  const duplicateInvitation = (invitationId: string): Invitation | null => {
    const source = invitations.find((i) => i.id === invitationId);
    if (!source) return null;
    const { suggestion } = checkSlugAvailability(`${source.slug}-salinan`);
    const copy: Invitation = {
      ...JSON.parse(JSON.stringify(source)),
      id: `inv-${Date.now()}`,
      slug: suggestion,
      title: `${source.title} (Salinan)`,
      status: "draft",
      publishedAt: null,
      expiresAt: null,
      paidWith: null,
      coinsSpent: 0,
      viewsCount: 0,
      updatedAt: new Date().toISOString(),
    };
    setInvitations((prev) => [copy, ...prev]);

    apiClient.invitations.duplicate(invitationId, currentUser?.id || source.userId).catch(() => {});

    return copy;
  };

  const updateInvitationDraft = (
    invitationId: string,
    updates: {
      title?: string;
      slug?: string;
      eventDate?: string;
      templateId?: string;
      data?: Partial<InvitationContentData>;
    }
  ) => {
    const target = invitations.find((i) => i.id === invitationId);
    if (!target) {
      return { ok: false, message: "Undangan tidak ditemukan." };
    }

    if (updates.slug !== undefined && updates.slug !== target.slug) {
      if (target.status === "published") {
        return {
          ok: false,
          message:
            "Tautan tidak dapat diubah setelah undangan diterbitkan agar tautan yang sudah dibagikan ke tamu tetap aktif.",
        };
      }
      const { available, suggestion } = checkSlugAvailability(updates.slug, invitationId);
      if (!available) {
        return {
          ok: false,
          message: `Tautan "${updates.slug}" sudah dipakai. Saran alternatif: "${suggestion}".`,
        };
      }
    }

    setInvitations((prev) =>
      prev.map((inv) => {
        if (inv.id !== invitationId) return inv;
        const mergedData: InvitationContentData = updates.data
          ? { ...inv.data, ...updates.data }
          : inv.data;
        return {
          ...inv,
          title: updates.title !== undefined ? updates.title : inv.title,
          slug: updates.slug !== undefined ? slugify(updates.slug) : inv.slug,
          eventDate:
            updates.eventDate !== undefined
              ? updates.eventDate
              : mergedData.eventDate || inv.eventDate,
          templateId: updates.templateId !== undefined ? updates.templateId : inv.templateId,
          data: mergedData,
          updatedAt: new Date().toISOString(),
        };
      })
    );

    apiClient.invitations.update(
      invitationId,
      {
        title: updates.title,
        slug: updates.slug,
        eventDate: updates.eventDate,
        templateId: updates.templateId,
        data: updates.data as unknown as Record<string, unknown>,
      },
      currentUser?.id || target.userId
    ).catch(() => {});

    return { ok: true, message: "Perubahan tersimpan." };
  };

  const publishInvitation = async (invitationId: string) => {
    if (settings.maintenanceMode) {
      return {
        ok: false,
        needsCoins: false,
        message: "Sistem sedang dalam pemeliharaan. Penerbitan undangan ditunda sementara.",
      };
    }

    const inv = invitations.find((i) => i.id === invitationId);
    if (!inv) {
      return { ok: false, needsCoins: false, message: "Undangan tidak ditemukan." };
    }
    if (inv.status === "published") {
      return { ok: true, needsCoins: false, message: "Undangan ini sudah diterbitkan." };
    }

    // 1. Flush latest draft edits to server before publishing
    const saveRes = await apiClient.invitations.update(invitationId, {
      title: inv.title,
      slug: inv.slug,
      eventDate: inv.eventDate,
      templateId: inv.templateId,
      data: inv.data as unknown as Record<string, unknown>,
    });

    if (!saveRes.ok) {
      return {
        ok: false,
        needsCoins: false,
        message:
          saveRes.error ||
          "Gagal menyimpan perubahan terakhir ke server sebelum menerbitkan.",
      };
    }

    // 2. Request authoritative server publish (never claim success on API failure)
    const pubRes = await apiClient.invitations.publish(invitationId);
    if (!pubRes.ok || !pubRes.data) {
      return {
        ok: false,
        needsCoins: pubRes.code === "insufficient_coins",
        message:
          pubRes.error ||
          "Gagal menerbitkan undangan di server. Silakan masuk ulang atau coba lagi.",
      };
    }

    const srvPub = pubRes.data as {
      status: InvitationStatus;
      published_at: string | null;
      expires_at: string | null;
      paid_with: string | null;
      coins_spent: number;
      updated_at: string;
    };

    const usedQuota =
      srvPub.paid_with === "free_quota" ||
      srvPub.paid_with === "free_quota_and_coins";
    const coinsSpent = srvPub.coins_spent || 0;

    if (usedQuota) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === inv.userId && u.role !== "super_admin"
            ? { ...u, freeQuotaUsed: u.freeQuotaUsed + 1 }
            : u
        )
      );
    }

    if (coinsSpent > 0) {
      const userObj = users.find((u) => u.id === inv.userId);
      const ledgerEntry: CoinLedgerEntry = {
        id: `LDG-${Date.now().toString().slice(-5)}`,
        userId: inv.userId,
        userEmail: userObj?.email || "pengguna@inviteme.id",
        type: "spend",
        delta: -coinsSpent,
        referenceId: inv.id,
        note: `Terbitkan undangan "${inv.title}"`,
        createdAt: new Date().toISOString(),
      };
      setCoinLedger((prev) => [ledgerEntry, ...prev]);
    }

    setInvitations((prev) =>
      prev.map((item) =>
        item.id === invitationId
          ? {
              ...item,
              status: srvPub.status || "published",
              publishedAt: srvPub.published_at || new Date().toISOString(),
              expiresAt: srvPub.expires_at,
              paidWith: coinsSpent > 0 ? "coin" : "free_quota",
              coinsSpent: item.coinsSpent + coinsSpent,
              updatedAt: srvPub.updated_at || new Date().toISOString(),
            }
          : item
      )
    );

    return {
      ok: true,
      needsCoins: false,
      message:
        coinsSpent === 0
          ? "Undangan berhasil diterbitkan di server dengan kuota gratis Anda."
          : `Undangan berhasil diterbitkan di server (${coinsSpent} koin terpakai).`,
    };
  };

  const extendInvitation = (invitationId: string) => {
    const inv = invitations.find((i) => i.id === invitationId);
    if (!inv) return { ok: false, message: "Undangan tidak ditemukan." };
    const balance = getUserCoinBalance(inv.userId);
    if (balance < settings.extensionCoinCost) {
      return {
        ok: false,
        message: `Saldo koin belum cukup. Perpanjangan masa aktif ${settings.extensionMonths} bulan membutuhkan ${settings.extensionCoinCost} koin.`,
      };
    }

    const userObj = users.find((u) => u.id === inv.userId);
    const ledgerEntry: CoinLedgerEntry = {
      id: `LDG-${Date.now().toString().slice(-5)}`,
      userId: inv.userId,
      userEmail: userObj?.email || "pengguna@inviteme.id",
      type: "spend",
      delta: -settings.extensionCoinCost,
      referenceId: inv.id,
      note: `Perpanjangan masa aktif +${settings.extensionMonths} bulan untuk "${inv.title}"`,
      createdAt: new Date().toISOString(),
    };
    setCoinLedger((prev) => [ledgerEntry, ...prev]);

    const currentExpiry = inv.expiresAt ? Date.parse(inv.expiresAt) : Date.now();
    const baseTimestamp = Math.max(currentExpiry, Date.now());
    const nextExpiry = addMonths(baseTimestamp, settings.extensionMonths).toISOString();

    setInvitations((prev) =>
      prev.map((item) =>
        item.id === invitationId
          ? {
              ...item,
              status: "published",
              expiresAt: nextExpiry,
              coinsSpent: item.coinsSpent + settings.extensionCoinCost,
              updatedAt: new Date().toISOString(),
            }
          : item
      )
    );

    apiClient.invitations.extend(invitationId, undefined, inv.userId).catch(() => {});

    return {
      ok: true,
      message: `Masa aktif undangan diperpanjang ${settings.extensionMonths} bulan (${settings.extensionCoinCost} koin terpakai).`,
    };
  };

  const deleteInvitation = (invitationId: string) => {
    const target = invitations.find((i) => i.id === invitationId);
    if (!target) return { ok: false, message: "Undangan tidak ditemukan." };
    setInvitations((prev) => prev.filter((i) => i.id !== invitationId));
    setRsvps((prev) => prev.filter((r) => r.invitationId !== invitationId));
    setWishes((prev) => prev.filter((w) => w.invitationId !== invitationId));

    apiClient.invitations.delete(invitationId, currentUser?.id || target.userId).catch(() => {});
    return {
      ok: true,
      message:
        target.status === "published"
          ? "Undangan dihapus. Kuota gratis atau koin yang telah dipakai tidak dikembalikan."
          : "Draft undangan berhasil dihapus.",
    };
  };

  const createCoinOrder = (packageId: string, paymentMethod: PaymentMethod) => {
    if (settings.maintenanceMode) {
      return {
        ok: false,
        message: "Pembelian koin sedang dinonaktifkan sementara karena pemeliharaan sistem.",
      };
    }
    const activeUser = currentUser || users[0];
    const pkg = coinPackages.find((p) => p.id === packageId);
    if (!activeUser || !pkg) {
      return { ok: false, message: "Paket koin atau pengguna tidak valid." };
    }
    const newOrder: Order = {
      id: `ORD-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(
        100 + Math.random() * 899
      )}`,
      userId: activeUser.id,
      userEmail: activeUser.email,
      packageId: pkg.id,
      packageName: `Paket ${pkg.name} (${pkg.coins} Koin)`,
      coinsAmount: pkg.coins,
      amountIdr: pkg.priceIdr,
      paymentMethod,
      status: "pending",
      gatewayRef: `MID-${paymentMethod}-${Math.floor(100000 + Math.random() * 899999)}`,
      webhookVerified: false,
      creditedToLedger: false,
      createdAt: new Date().toISOString(),
      paidAt: null,
    };
    setOrders((prev) => [newOrder, ...prev]);

    apiClient.orders.create({ packageId: pkg.id, paymentMethod }, activeUser.id).catch(() => {});

    return {
      ok: true,
      order: newOrder,
      message: `Pesanan ${newOrder.id} berhasil dibuat. Selesaikan pembayaran untuk menambahkan koin.`,
    };
  };

  const simulateWebhookPayment = (orderId: string) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    if (!targetOrder) {
      return { ok: false, message: "Pesanan tidak ditemukan." };
    }
    if (targetOrder.creditedToLedger) {
      return {
        ok: true,
        message: `Pesanan ${orderId} sudah tercatat lunas dan koin telah masuk ke saldo Anda.`,
      };
    }

    const paidTimestamp = new Date().toISOString();
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: "paid",
              webhookVerified: true,
              creditedToLedger: true,
              paidAt: paidTimestamp,
            }
          : o
      )
    );

    const newLedgerRow: CoinLedgerEntry = {
      id: `LDG-${Date.now().toString().slice(-5)}`,
      userId: targetOrder.userId,
      userEmail: targetOrder.userEmail,
      type: "purchase",
      delta: targetOrder.coinsAmount,
      referenceId: targetOrder.id,
      note: `Pembelian ${targetOrder.packageName} via ${targetOrder.paymentMethod}`,
      createdAt: paidTimestamp,
    };
    setCoinLedger((prev) => [newLedgerRow, ...prev]);

    apiClient.orders.simulate(orderId, currentUser?.id || targetOrder.userId).catch(() => {});

    return {
      ok: true,
      message: `Pembayaran ${orderId} diterima. +${targetOrder.coinsAmount} koin telah ditambahkan ke saldo Anda.`,
    };
  };

  const submitGuestRsvp = (
    invitationId: string,
    guestName: string,
    attendance: "hadir" | "tidak_hadir" | "masih_ragu",
    paxCount: number
  ) => {
    const cleanName = guestName.trim();
    if (!cleanName) {
      return { ok: false, message: "Mohon isi nama lengkap Anda sebelum mengirim konfirmasi." };
    }
    const resolvedPax = attendance === "hadir" ? Math.max(1, Math.min(10, paxCount)) : 0;
    const existingIndex = rsvps.findIndex(
      (r) => r.invitationId === invitationId && r.guestName.toLowerCase() === cleanName.toLowerCase()
    );

    if (existingIndex !== -1) {
      setRsvps((prev) =>
        prev.map((item, idx) =>
          idx === existingIndex
            ? { ...item, attendance, paxCount: resolvedPax, createdAt: new Date().toISOString() }
            : item
        )
      );
      apiClient.public.submitRsvp(invitationId, {
        name: cleanName,
        status: attendance === "hadir" ? "attending" : attendance === "tidak_hadir" ? "not_attending" : "maybe",
        guestCount: resolvedPax,
      }).catch(() => {});
      return { ok: true, message: "Konfirmasi kehadiran Anda telah diperbarui." };
    }

    const entry: RSVPItem = {
      id: `rsvp-${Date.now()}`,
      invitationId,
      guestName: cleanName,
      attendance,
      paxCount: resolvedPax,
      createdAt: new Date().toISOString(),
    };
    setRsvps((prev) => [entry, ...prev]);

    apiClient.public.submitRsvp(invitationId, {
      name: cleanName,
      status: attendance === "hadir" ? "attending" : attendance === "tidak_hadir" ? "not_attending" : "maybe",
      guestCount: resolvedPax,
    }).catch(() => {});

    return { ok: true, message: "Terima kasih, konfirmasi kehadiran Anda telah tercatat." };
  };

  const submitGuestWish = (invitationId: string, guestName: string, message: string) => {
    if (!guestName.trim() || !message.trim()) {
      return { ok: false, message: "Nama dan ucapan doa wajib diisi." };
    }
    const entry: WishItem = {
      id: `wish-${Date.now()}`,
      invitationId,
      guestName: guestName.trim(),
      message: message.trim(),
      isVisible: true,
      createdAt: new Date().toISOString(),
    };
    setWishes((prev) => [entry, ...prev]);

    apiClient.public.submitWish(invitationId, {
      name: guestName.trim(),
      message: message.trim(),
    }).catch(() => {});

    return { ok: true, message: "Ucapan dan doa Anda berhasil dikirim." };
  };

  const submitContentReport = (
    invitationId: string,
    reporterName: string,
    reason: string
  ) => {
    const inv = invitations.find((i) => i.id === invitationId);
    if (!inv || !reason.trim()) {
      return { ok: false, message: "Alasan pelaporan konten wajib diisi." };
    }
    const newReport: ContentReport = {
      id: `REP-${Date.now().toString().slice(-4)}`,
      invitationId: inv.id,
      invitationSlug: inv.slug,
      reporterName: reporterName.trim() || "Tamu Undangan",
      reason: reason.trim(),
      status: "baru",
      handledBy: null,
      handledAt: null,
      note: "",
      createdAt: new Date().toISOString(),
    };
    setReports((prev) => [newReport, ...prev]);

    apiClient.public.submitReport(invitationId, {
      reason,
      reporterContact: reporterName,
    }).catch(() => {});

    return {
      ok: true,
      message: "Laporan konten telah dikirim kepada tim moderasi.",
    };
  };

  const adminToggleTemplateTier = (
    templateId: string,
    newTier: TemplateTier,
    reason: string
  ) => {
    if (!reason.trim()) {
      return { ok: false, message: "Alasan perubahan tingkat template wajib diisi." };
    }
    const target = templates.find((t) => t.id === templateId);
    if (!target) return { ok: false, message: "Template tidak ditemukan." };

    const surcharge =
      newTier === "premium_1"
        ? settings.premium1CoinSurcharge
        : newTier === "premium_2"
        ? settings.premium2CoinSurcharge
        : 0;

    const currentFreeCount = templates.filter(
      (t) => t.id !== templateId && t.tier === "free" && t.isActive
    ).length;
    const nextFreeCount = newTier === "free" ? currentFreeCount + 1 : currentFreeCount;

    setTemplates((prev) =>
      prev.map((t) =>
        t.id === templateId ? { ...t, tier: newTier, coinSurcharge: surcharge } : t
      )
    );

    appendAuditLog(
      "CHANGE_TEMPLATE_TIER",
      `templates.${target.slug}`,
      `${target.tier} (+${target.coinSurcharge} koin)`,
      `${newTier} (+${surcharge} koin)`,
      reason.trim()
    );

    const warning =
      nextFreeCount > settings.maxFreeTemplatesWarningLimit
        ? `Jumlah template gratis aktif saat ini (${nextFreeCount}) melampaui batas ${settings.maxFreeTemplatesWarningLimit} template gratis.`
        : undefined;

    return {
      ok: true,
      message: `Tingkat template "${target.name}" berhasil diubah ke ${newTier}.`,
      warning,
    };
  };

  const adminToggleTemplateActive = (templateId: string, reason: string) => {
    if (!reason.trim()) {
      return { ok: false, message: "Alasan perubahan status template wajib diisi." };
    }
    const target = templates.find((t) => t.id === templateId);
    if (!target) return { ok: false, message: "Template tidak ditemukan." };
    const nextActive = !target.isActive;
    setTemplates((prev) =>
      prev.map((t) => (t.id === templateId ? { ...t, isActive: nextActive } : t))
    );
    appendAuditLog(
      "TOGGLE_TEMPLATE_ACTIVE",
      `templates.${target.slug}`,
      `isActive=${target.isActive}`,
      `isActive=${nextActive}`,
      reason.trim()
    );
    return {
      ok: true,
      message: nextActive
        ? `Template "${target.name}" diaktifkan kembali di katalog.`
        : `Template "${target.name}" dinonaktifkan dari katalog baru.`,
    };
  };

  const adminRegisterTemplate = (
    payload: {
      name: string;
      categorySlug: InvitationTemplate["categorySlug"];
      componentKey: InvitationTemplate["componentKey"];
      tier: TemplateTier;
      description: string;
    },
    reason: string
  ) => {
    if (!payload.name.trim() || !reason.trim()) {
      return { ok: false, message: "Nama template dan alasan registrasi wajib diisi." };
    }
    const surcharge =
      payload.tier === "premium_1"
        ? settings.premium1CoinSurcharge
        : payload.tier === "premium_2"
        ? settings.premium2CoinSurcharge
        : 0;
    const newTpl: InvitationTemplate = {
      id: `tpl-${Date.now().toString().slice(-4)}`,
      name: payload.name.trim(),
      slug: slugify(payload.name),
      categorySlug: payload.categorySlug,
      componentKey: payload.componentKey,
      tier: payload.tier,
      coinSurcharge: surcharge,
      description: payload.description.trim() || "Template undangan digital GreenLeaf.",
      badgeLabel: "Baru",
      isActive: true,
      usageCount: 0,
      accentHex: "#166534",
      paperHex: "#FAFAF5",
      defaultData: JSON.parse(JSON.stringify(INITIAL_TEMPLATES[0].defaultData)),
    };
    setTemplates((prev) => [newTpl, ...prev]);
    appendAuditLog(
      "REGISTER_NEW_TEMPLATE",
      `templates.${newTpl.slug}`,
      "none",
      `componentKey=${newTpl.componentKey}, tier=${newTpl.tier}`,
      reason.trim()
    );
    return {
      ok: true,
      message: `Template "${newTpl.name}" berhasil didaftarkan ke katalog.`,
    };
  };

  const adminUpdateCoinPackage = (
    packageId: string,
    updates: { priceIdr: number; coins: number; isActive: boolean },
    reason: string
  ) => {
    if (!reason.trim()) {
      return { ok: false, message: "Alasan perubahan harga paket koin wajib diisi." };
    }
    const pkg = coinPackages.find((p) => p.id === packageId);
    if (!pkg) return { ok: false, message: "Paket koin tidak ditemukan." };
    if (updates.priceIdr < 50000) {
      return {
        ok: false,
        message: "Harga paket minimum adalah Rp 50.000.",
      };
    }

    const perCoin = Math.round(updates.priceIdr / Math.max(1, updates.coins));
    setCoinPackages((prev) =>
      prev.map((p) =>
        p.id === packageId
          ? {
              ...p,
              priceIdr: updates.priceIdr,
              coins: updates.coins,
              pricePerCoinIdr: perCoin,
              isActive: updates.isActive,
            }
          : p
      )
    );

    appendAuditLog(
      "UPDATE_COIN_PACKAGE",
      `coin_packages.${pkg.id}`,
      `${pkg.coins} koin @ Rp ${pkg.priceIdr.toLocaleString("id-ID")} (active=${pkg.isActive})`,
      `${updates.coins} koin @ Rp ${updates.priceIdr.toLocaleString("id-ID")} (active=${updates.isActive})`,
      reason.trim()
    );

    return {
      ok: true,
      message: `Paket ${pkg.name} berhasil diperbarui.`,
    };
  };

  const adminAdjustUserCoins = (
    userId: string,
    delta: number,
    reason: string,
    totpConfirmation?: string
  ) => {
    if (!reason.trim() || delta === 0) {
      return { ok: false, message: "Jumlah koin (bukan 0) dan alasan wajib diisi." };
    }
    if (Math.abs(delta) > settings.manualAdjustApprovalThreshold) {
      if (!totpConfirmation || totpConfirmation.trim().length !== 6) {
        return {
          ok: false,
          message: `Penyesuaian di atas ${settings.manualAdjustApprovalThreshold} koin wajib menyertakan kode 2FA 6 digit.`,
        };
      }
    }
    const targetUser = users.find((u) => u.id === userId);
    if (!targetUser) return { ok: false, message: "Pengguna tidak ditemukan." };

    const beforeBalance = getUserCoinBalance(userId);
    const afterBalance = beforeBalance + delta;
    if (afterBalance < 0) {
      return { ok: false, message: "Saldo koin pengguna tidak boleh menjadi negatif." };
    }

    const entry: CoinLedgerEntry = {
      id: `LDG-${Date.now().toString().slice(-5)}`,
      userId: targetUser.id,
      userEmail: targetUser.email,
      type: "admin_adjust",
      delta,
      referenceId: `ADJ-${Date.now().toString().slice(-4)}`,
      note: `Penyesuaian manual: ${reason.trim()}`,
      createdAt: new Date().toISOString(),
    };
    setCoinLedger((prev) => [entry, ...prev]);

    appendAuditLog(
      "MANUAL_COIN_ADJUST",
      `users.${targetUser.email}`,
      `saldo=${beforeBalance} koin`,
      `saldo=${afterBalance} koin (delta=${delta > 0 ? `+${delta}` : delta})`,
      reason.trim()
    );

    apiClient.admin.users.adjustCoins(userId, delta, reason, currentUser?.id || "usr-admin").catch(() => {});

    return {
      ok: true,
      message: `Penyesuaian ${delta > 0 ? `+${delta}` : delta} koin untuk ${
        targetUser.name
      } berhasil dicatat.`,
    };
  };

  const adminToggleUserSuspend = (userId: string, reason: string) => {
    if (!reason.trim()) {
      return { ok: false, message: "Alasan perubahan status akun wajib diisi." };
    }
    const u = users.find((item) => item.id === userId);
    if (!u) return { ok: false, message: "Pengguna tidak ditemukan." };
    const nextSuspended = !u.isSuspended;
    setUsers((prev) =>
      prev.map((item) =>
        item.id === userId ? { ...item, isSuspended: nextSuspended } : item
      )
    );
    appendAuditLog(
      nextSuspended ? "SUSPEND_USER" : "ACTIVATE_USER",
      `users.${u.email}`,
      `isSuspended=${u.isSuspended}`,
      `isSuspended=${nextSuspended}`,
      reason.trim()
    );

    apiClient.admin.users.setStatus(userId, nextSuspended ? "suspended" : "active", reason, currentUser?.id || "usr-admin").catch(() => {});

    return {
      ok: true,
      message: nextSuspended
        ? `Akun ${u.email} telah ditangguhkan.`
        : `Akun ${u.email} telah diaktifkan kembali.`,
    };
  };

  const adminSetInvitationStatus = (
    invitationId: string,
    status: InvitationStatus,
    reason: string
  ) => {
    if (!reason.trim()) {
      return { ok: false, message: "Alasan perubahan status undangan wajib diisi." };
    }
    const target = invitations.find((i) => i.id === invitationId);
    if (!target) return { ok: false, message: "Undangan tidak ditemukan." };

    setInvitations((prev) =>
      prev.map((i) =>
        i.id === invitationId
          ? {
              ...i,
              status,
              suspendedReason: status === "suspended" ? reason.trim() : undefined,
              updatedAt: new Date().toISOString(),
            }
          : i
      )
    );

    appendAuditLog(
      "SET_INVITATION_STATUS",
      `invitations.${target.slug}`,
      `status=${target.status}`,
      `status=${status}`,
      reason.trim()
    );

    apiClient.admin.invitations.setStatus(invitationId, status, reason, currentUser?.id || "usr-admin").catch(() => {});

    return {
      ok: true,
      message: `Status undangan "/${target.slug}" diubah menjadi ${status}.`,
    };
  };

  const adminDeleteSpamWish = (wishId: string, reason: string) => {
    const target = wishes.find((w) => w.id === wishId);
    if (!target) return { ok: false, message: "Ucapan tidak ditemukan." };
    setWishes((prev) => prev.filter((w) => w.id !== wishId));
    appendAuditLog(
      "DELETE_SPAM_WISH",
      `wishes.${wishId}`,
      `${target.guestName}: "${target.message.slice(0, 30)}..."`,
      "deleted",
      reason.trim() || "Penghapusan ucapan tidak pantas"
    );
    return { ok: true, message: "Ucapan berhasil dihapus dari halaman undangan." };
  };

  const adminHandleReport = (
    reportId: string,
    status: ContentReport["status"],
    note: string,
    suspendInvitation: boolean
  ) => {
    const rep = reports.find((r) => r.id === reportId);
    if (!rep) return { ok: false, message: "Laporan tidak ditemukan." };
    setReports((prev) =>
      prev.map((r) =>
        r.id === reportId
          ? {
              ...r,
              status,
              note: note.trim(),
              handledBy: "admin@inviteme.id",
              handledAt: new Date().toISOString(),
            }
          : r
      )
    );

    if (suspendInvitation) {
      adminSetInvitationStatus(
        rep.invitationId,
        "suspended",
        note.trim() || `Ditindak dari laporan moderasi ${rep.id}: ${rep.reason}`
      );
    } else {
      appendAuditLog(
        "MODERATE_REPORT",
        `content_reports.${rep.id}`,
        `status=${rep.status}`,
        `status=${status}`,
        note.trim() || "Peninjauan laporan konten"
      );
    }

    return {
      ok: true,
      message: suspendInvitation
        ? `Laporan ${rep.id} ditindak dan undangan /${rep.invitationSlug} telah ditangguhkan.`
        : `Status laporan ${rep.id} diperbarui menjadi "${status}".`,
    };
  };

  const adminSyncOrderLedger = (orderId: string, reason: string) => {
    if (!reason.trim()) {
      return { ok: false, message: "Alasan sinkronisasi pesanan wajib diisi." };
    }
    const ord = orders.find((o) => o.id === orderId);
    if (!ord) return { ok: false, message: "Pesanan tidak ditemukan." };
    if (ord.creditedToLedger) {
      return {
        ok: false,
        message: `Pesanan ${ord.id} sudah tercatat di saldo koin sebelumnya.`,
      };
    }

    const now = new Date().toISOString();
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: "paid",
              webhookVerified: true,
              creditedToLedger: true,
              paidAt: o.paidAt || now,
            }
          : o
      )
    );

    const ledgerRow: CoinLedgerEntry = {
      id: `LDG-${Date.now().toString().slice(-5)}`,
      userId: ord.userId,
      userEmail: ord.userEmail,
      type: "purchase",
      delta: ord.coinsAmount,
      referenceId: ord.id,
      note: `Sinkronisasi pesanan ${ord.id}: ${reason.trim()}`,
      createdAt: now,
    };
    setCoinLedger((prev) => [ledgerRow, ...prev]);

    appendAuditLog(
      "SYNC_ORDER_LEDGER",
      `orders.${ord.id}`,
      "creditedToLedger=false",
      `creditedToLedger=true (+${ord.coinsAmount} koin)`,
      reason.trim()
    );

    return {
      ok: true,
      message: `Pesanan ${ord.id} berhasil disinkronkan. +${ord.coinsAmount} koin masuk ke saldo ${ord.userEmail}.`,
    };
  };

  const adminProcessRefund = (refundId: string, approve: boolean, reason: string) => {
    if (!reason.trim()) {
      return { ok: false, message: "Alasan keputusan refund wajib diisi." };
    }
    const ref = refunds.find((r) => r.id === refundId);
    if (!ref) return { ok: false, message: "Data refund tidak ditemukan." };
    if (ref.status !== "diajukan") {
      return { ok: false, message: "Pengajuan refund ini sudah pernah diproses." };
    }

    if (approve) {
      const currentBal = getUserCoinBalance(ref.userId);
      if (currentBal < ref.coinsToDeduct) {
        return {
          ok: false,
          message: `Gagal: Saldo koin pengguna saat ini (${currentBal}) lebih kecil dari jumlah koin refund (${ref.coinsToDeduct}).`,
        };
      }
      const ledgerRow: CoinLedgerEntry = {
        id: `LDG-${Date.now().toString().slice(-5)}`,
        userId: ref.userId,
        userEmail: ref.userEmail,
        type: "refund",
        delta: -ref.coinsToDeduct,
        referenceId: ref.orderId,
        note: `Refund disetujui (${ref.id}): ${reason.trim()}`,
        createdAt: new Date().toISOString(),
      };
      setCoinLedger((prev) => [ledgerRow, ...prev]);
      setOrders((prev) =>
        prev.map((o) => (o.id === ref.orderId ? { ...o, status: "refunded" } : o))
      );
    }

    const nextStatus = approve ? "disetujui" : "ditolak";
    setRefunds((prev) =>
      prev.map((r) =>
        r.id === refundId
          ? { ...r, status: nextStatus, processedAt: new Date().toISOString() }
          : r
      )
    );

    appendAuditLog(
      approve ? "APPROVE_REFUND" : "REJECT_REFUND",
      `refunds.${ref.id}`,
      "status=diajukan",
      `status=${nextStatus} (${ref.coinsToDeduct} koin / Rp ${ref.amountIdr.toLocaleString("id-ID")})`,
      reason.trim()
    );

    apiClient.admin.refunds.decide(refundId, approve, currentUser?.id || "usr-admin").catch(() => {});

    return {
      ok: true,
      message: approve
        ? `Refund ${ref.id} disetujui. -${ref.coinsToDeduct} koin telah dikurangi dari saldo ${ref.userEmail}.`
        : `Pengajuan refund ${ref.id} ditolak.`,
    };
  };

  const adminUpdateSettings = (newSettings: AppSettings, reason: string) => {
    if (!reason.trim()) {
      return { ok: false, message: "Alasan perubahan pengaturan sistem wajib diisi." };
    }
    const beforeSummary = `freeQuota=${settings.defaultFreeQuota}, baseCoin=${settings.baseInvitationCoinCost}, maintenance=${settings.maintenanceMode}`;
    const afterSummary = `freeQuota=${newSettings.defaultFreeQuota}, baseCoin=${newSettings.baseInvitationCoinCost}, maintenance=${newSettings.maintenanceMode}`;
    setSettings(newSettings);
    appendAuditLog(
      "UPDATE_SYSTEM_SETTINGS",
      "app_settings",
      beforeSummary,
      afterSummary,
      reason.trim()
    );

    apiClient.admin.settings.update(newSettings as unknown as Record<string, unknown>, currentUser?.id || "usr-admin").catch(() => {});

    return {
      ok: true,
      message: "Pengaturan sistem berhasil diperbarui.",
    };
  };

  const resetAllDemoData = () => {
    setUsers(INITIAL_USERS);
    setCurrentUserId("usr-rina");
    setTemplates(INITIAL_TEMPLATES);
    setInvitations(INITIAL_INVITATIONS);
    setRsvps(INITIAL_RSVPS);
    setWishes(INITIAL_WISHES);
    setCoinPackages(INITIAL_COIN_PACKAGES);
    setOrders(INITIAL_ORDERS);
    setCoinLedger(INITIAL_COIN_LEDGER);
    setReports(INITIAL_REPORTS);
    setRefunds(INITIAL_REFUNDS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setSettings(INITIAL_APP_SETTINGS);
    setUiStateMode("normal");
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  };

  return (
    <InvitmeContext.Provider
      value={{
        theme,
        toggleTheme,
        uiStateMode,
        setUiStateMode,
        storageError,
        clearStorageError,
        users,
        currentUser,
        authLoading,
        switchUser,
        loginWithEmail,
        registerWithEmail,
        logout,
        admin2faVerified,
        verifyAdmin2fa,
        templates,
        invitations,
        rsvps,
        wishes,
        coinPackages,
        orders,
        coinLedger,
        reports,
        refunds,
        auditLogs,
        settings,
        getUserCoinBalance,
        getUserFreeQuotaRemaining,
        getPublishCostBreakdown,
        checkSlugAvailability,
        createDraftInvitation,
        duplicateInvitation,
        updateInvitationDraft,
        publishInvitation,
        extendInvitation,
        deleteInvitation,
        createCoinOrder,
        simulateWebhookPayment,
        submitGuestRsvp,
        submitGuestWish,
        submitContentReport,
        adminToggleTemplateTier,
        adminToggleTemplateActive,
        adminRegisterTemplate,
        adminUpdateCoinPackage,
        adminAdjustUserCoins,
        adminToggleUserSuspend,
        adminSetInvitationStatus,
        adminDeleteSpamWish,
        adminHandleReport,
        adminSyncOrderLedger,
        adminProcessRefund,
        adminUpdateSettings,
        resetAllDemoData,
      }}
    >
      {children}
    </InvitmeContext.Provider>
  );
}

export function useInvitme() {
  const ctx = useContext(InvitmeContext);
  if (!ctx) {
    throw new Error("useInvitme harus digunakan di dalam InvitmeProvider");
  }
  return ctx;
}
