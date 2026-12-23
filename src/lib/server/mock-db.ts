// src/lib/server/mock-db.ts
// In-Memory Data Store & Business Logic Engine conforming to DATABASE.md and PRD v1.0

import fs from 'fs';
import path from 'path';
import {
  AccountStatus,
  AdminRole,
  Database,
  InvitationPaidWith,
  InvitationStatus,
  LedgerType,
  OrderStatus,
  RefundStatus,
  ReportStatus,
  RsvpStatus,
  TemplateTier,
} from '@/types/database';
import { slugify, isSlugReserved } from './slug';
import { hashPassword, verifyPassword } from './session';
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
  EVENT_CATEGORIES,
} from '@/lib/initial-data';

type ProfileRow = Database['public']['Tables']['profiles']['Row'];
type WalletRow = Database['public']['Tables']['coin_wallets']['Row'];
type TemplateRow = Database['public']['Tables']['templates']['Row'];
type InvitationRow = Database['public']['Tables']['invitations']['Row'];
type RsvpRow = Database['public']['Tables']['rsvps']['Row'];
type WishRow = Database['public']['Tables']['wishes']['Row'];
type OrderRow = Database['public']['Tables']['orders']['Row'];
type LedgerRow = Database['public']['Tables']['coin_ledger']['Row'];
type ReportRow = Database['public']['Tables']['content_reports']['Row'];
type RefundRow = Database['public']['Tables']['refunds']['Row'];
type AdjustmentRow = Database['public']['Tables']['coin_adjustments']['Row'];
type AuditRow = Database['public']['Tables']['audit_logs']['Row'];

function addMonthsClamped(dateInput: Date | number | string, months: number): Date {
  const d = new Date(dateInput);
  const originalDay = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + months);
  const daysInTargetMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(originalDay, daysInTargetMonth));
  return d;
}

class MockDatabase {
  private profiles: Map<string, ProfileRow> = new Map();
  private wallets: Map<string, WalletRow> = new Map();
  private adminUsers: Map<string, AdminRole> = new Map();
  private templates: Map<string, TemplateRow> = new Map();
  private invitations: Map<string, InvitationRow> = new Map();
  private rsvps: RsvpRow[] = [];
  private wishes: WishRow[] = [];
  private packages: Map<string, Database['public']['Tables']['coin_packages']['Row']> = new Map();
  private orders: Map<string, OrderRow> = new Map();
  private ledger: LedgerRow[] = [];
  private reports: Map<string, ReportRow> = new Map();
  private refunds: Map<string, RefundRow> = new Map();
  private adjustments: Map<string, AdjustmentRow> = new Map();
  private auditLogs: AuditRow[] = [];
  private settings: Map<string, unknown> = new Map();
  private views: Map<string, number> = new Map(); // invitationId -> views
  private passwordHashes: Map<string, string> = new Map(); // userId -> scrypt hash
  private ledgerSeq = 1000;
  private auditSeq = 100;
  private lastLoadedMtimeMs = 0;
  private readonly storePath = path.join(process.cwd(), '.inviteme-store.json');

  constructor() {
    this.seed();
    this.loadFromDisk();
  }

  private persist() {
    try {
      const snapshot = {
        profiles: Array.from(this.profiles.entries()),
        wallets: Array.from(this.wallets.entries()),
        adminUsers: Array.from(this.adminUsers.entries()),
        invitations: Array.from(this.invitations.entries()),
        rsvps: this.rsvps,
        wishes: this.wishes,
        orders: Array.from(this.orders.entries()),
        ledger: this.ledger,
        reports: Array.from(this.reports.entries()),
        refunds: Array.from(this.refunds.entries()),
        auditLogs: this.auditLogs,
        settings: Array.from(this.settings.entries()),
        views: Array.from(this.views.entries()),
        passwordHashes: Array.from(this.passwordHashes.entries()),
        ledgerSeq: this.ledgerSeq,
        auditSeq: this.auditSeq,
      };
      const tmpPath = `${this.storePath}.tmp`;
      fs.writeFileSync(tmpPath, JSON.stringify(snapshot), 'utf8');
      fs.renameSync(tmpPath, this.storePath);
      this.lastLoadedMtimeMs = fs.statSync(this.storePath).mtimeMs;
    } catch {
      // Non-fatal in read-only serverless environments
    }
  }

  private loadFromDisk() {
    try {
      if (!fs.existsSync(this.storePath)) {
        this.persist();
        return;
      }
      const stat = fs.statSync(this.storePath);
      if (stat.mtimeMs <= this.lastLoadedMtimeMs) return;
      const raw = fs.readFileSync(this.storePath, 'utf8');
      const snap = JSON.parse(raw);
      if (Array.isArray(snap.profiles)) this.profiles = new Map(snap.profiles);
      if (Array.isArray(snap.wallets)) this.wallets = new Map(snap.wallets);
      if (Array.isArray(snap.adminUsers)) this.adminUsers = new Map(snap.adminUsers);
      if (Array.isArray(snap.invitations)) this.invitations = new Map(snap.invitations);
      if (Array.isArray(snap.rsvps)) this.rsvps = snap.rsvps;
      if (Array.isArray(snap.wishes)) this.wishes = snap.wishes;
      if (Array.isArray(snap.orders)) this.orders = new Map(snap.orders);
      if (Array.isArray(snap.ledger)) this.ledger = snap.ledger;
      if (Array.isArray(snap.reports)) this.reports = new Map(snap.reports);
      if (Array.isArray(snap.refunds)) this.refunds = new Map(snap.refunds);
      if (Array.isArray(snap.auditLogs)) this.auditLogs = snap.auditLogs;
      if (Array.isArray(snap.settings)) this.settings = new Map(snap.settings);
      if (Array.isArray(snap.views)) this.views = new Map(snap.views);
      if (Array.isArray(snap.passwordHashes)) this.passwordHashes = new Map(snap.passwordHashes);
      if (typeof snap.ledgerSeq === 'number') this.ledgerSeq = snap.ledgerSeq;
      if (typeof snap.auditSeq === 'number') this.auditSeq = snap.auditSeq;
      this.lastLoadedMtimeMs = stat.mtimeMs;
    } catch {
      // Ignore corrupt/missing store file
    }
  }

  private reloadIfChanged() {
    this.loadFromDisk();
  }

  private seed() {
    // 1. Settings
    Object.entries(INITIAL_APP_SETTINGS).forEach(([k, v]) => {
      this.settings.set(k, v);
    });

    // 2. Users & Wallets
    INITIAL_USERS.forEach((u) => {
      this.profiles.set(u.id, {
        id: u.id,
        email: u.email,
        full_name: u.name,
        phone: null,
        avatar_url: null,
        status: u.isSuspended ? 'suspended' : 'active',
        suspended_reason: null,
        suspended_at: null,
        free_quota_used: u.freeQuotaUsed,
        signup_ip_hash: null,
        device_hash: null,
        created_at: u.createdAt,
        updated_at: u.createdAt,
      });

      if (u.role === 'super_admin') {
        this.adminUsers.set(u.id, 'super_admin');
      }
      this.passwordHashes.set(u.id, hashPassword('rahasia123'));
    });

    // 3. Templates
    INITIAL_TEMPLATES.forEach((t, idx) => {
      this.templates.set(t.id, {
        id: t.id,
        name: t.name,
        slug: t.slug,
        description: t.description,
        tier: t.tier === 'free' ? 'free' : t.tier === 'premium_1' ? 'premium' : 'premium_plus',
        coin_cost: t.tier === 'free' ? 0 : t.tier === 'premium_1' ? 5 : 10,
        component_key: t.componentKey,
        config_schema: {},
        default_data: {},
        preview_image_url: null,
        demo_url: null,
        is_active: t.isActive,
        is_featured: false,
        badge: t.badgeLabel || null,
        sort_order: idx + 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    });

    // 4. Packages
    INITIAL_COIN_PACKAGES.forEach((p, idx) => {
      this.packages.set(p.id, {
        id: p.id,
        name: p.name,
        coins: p.coins,
        price_idr: p.priceIdr,
        badge: p.highlightLabel || null,
        sort_order: idx + 1,
        is_active: p.isActive,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    });

    // 5. Orders
    INITIAL_ORDERS.forEach((o) => {
      this.orders.set(o.id, {
        id: o.id,
        order_code: o.id,
        user_id: o.userId,
        package_id: o.packageId,
        coins: o.coinsAmount,
        bonus_coins: 0,
        amount_idr: o.amountIdr,
        discount_idr: 0,
        total_idr: o.amountIdr,
        voucher_id: null,
        status: o.status === 'paid' ? 'paid' : o.status === 'failed' ? 'failed' : 'pending',
        gateway: 'midtrans',
        gateway_ref: o.gatewayRef,
        payment_method: o.paymentMethod,
        payment_url: null,
        expires_at: null,
        paid_at: o.paidAt,
        created_at: o.createdAt,
        updated_at: o.createdAt,
      });
    });

    // 6. Ledger & Wallets calculation
    INITIAL_COIN_LEDGER.forEach((l) => {
      this.ledgerSeq += 1;
      this.ledger.push({
        id: this.ledgerSeq,
        user_id: l.userId,
        type: l.type as LedgerType,
        amount: l.delta,
        balance_after: 0,
        idempotency_key: `seed:${this.ledgerSeq}`,
        order_id: null,
        invitation_id: null,
        note: l.note,
        created_by: null,
        created_at: l.createdAt,
      });
    });

    // Recompute wallets from ledger
    INITIAL_USERS.forEach((u) => {
      const sum = this.ledger
        .filter((l) => l.user_id === u.id)
        .reduce((acc, curr) => acc + curr.amount, 0);
      this.wallets.set(u.id, {
        user_id: u.id,
        balance: Math.max(0, sum),
        updated_at: new Date().toISOString(),
      });
    });

    // 7. Invitations
    INITIAL_INVITATIONS.forEach((inv) => {
      this.invitations.set(inv.id, {
        id: inv.id,
        user_id: inv.userId,
        template_id: inv.templateId,
        category_id: inv.categorySlug || null,
        slug: inv.slug,
        title: inv.title,
        event_date: inv.eventDate || null,
        data: inv.data as unknown as Record<string, unknown>,
        cover_image_url: null,
        language: 'id',
        status: inv.status as InvitationStatus,
        paid_with: (inv.paidWith === 'coin' ? 'coins' : inv.paidWith) as InvitationPaidWith,
        coins_spent: inv.coinsSpent,
        published_at: inv.publishedAt,
        expires_at: inv.expiresAt,
        ended_at: null,
        archived_at: null,
        suspended_at: null,
        suspended_reason: null,
        created_at: inv.updatedAt,
        updated_at: inv.updatedAt,
      });
      this.views.set(inv.id, inv.viewsCount || 10);
    });

    // 8. RSVPs & Wishes
    this.rsvps = INITIAL_RSVPS.map((r) => ({
      id: r.id,
      invitation_id: r.invitationId,
      guest_id: null,
      name: r.guestName,
      status: r.attendance === 'hadir' ? 'attending' : r.attendance === 'tidak_hadir' ? 'not_attending' : 'maybe',
      guest_count: r.paxCount,
      ip_hash: null,
      created_at: r.createdAt,
    }));

    this.wishes = INITIAL_WISHES.map((w) => ({
      id: w.id,
      invitation_id: w.invitationId,
      guest_id: null,
      name: w.guestName,
      message: w.message,
      is_visible: w.isVisible,
      ip_hash: null,
      created_at: w.createdAt,
    }));

    // 9. Reports & Refunds
    INITIAL_REPORTS.forEach((rep) => {
      this.reports.set(rep.id, {
        id: rep.id,
        invitation_id: rep.invitationId,
        reporter_contact: rep.reporterName,
        reason: rep.reason,
        status: rep.status === 'baru' ? 'new' : 'reviewed',
        handled_by: null,
        handled_at: null,
        note: rep.note,
        ip_hash: null,
        created_at: rep.createdAt,
      });
    });

    INITIAL_REFUNDS.forEach((ref) => {
      this.refunds.set(ref.id, {
        id: ref.id,
        order_id: ref.orderId,
        amount_idr: ref.amountIdr,
        coins: ref.coinsToDeduct,
        reason: ref.reason,
        status: ref.status === 'diajukan' ? 'requested' : 'approved',
        requested_by: ref.userId,
        approved_by: null,
        gateway_refund_ref: null,
        processed_at: ref.processedAt,
        created_at: ref.requestedAt,
        updated_at: ref.requestedAt,
      });
    });

    // 10. Audit Logs
    INITIAL_AUDIT_LOGS.forEach((aud) => {
      this.auditSeq += 1;
      this.auditLogs.push({
        id: this.auditSeq,
        actor_id: 'usr-admin',
        action: aud.action,
        target_type: aud.target.split('.')[0] || 'app_settings',
        target_id: aud.target,
        before: aud.beforeValue,
        after: aud.afterValue,
        reason: aud.reason,
        ip: aud.ipAddress,
        created_at: aud.createdAt,
      });
    });
  }

  // --- Helpers ---
  public getSetting<T>(key: string, defaultValue: T): T {
    if (this.settings.has(key)) {
      return this.settings.get(key) as T;
    }
    return defaultValue;
  }

  public updateSetting(key: string, value: unknown, actorId: string): void {
    const before = this.settings.get(key);
    this.settings.set(key, value);
    this.writeAudit(actorId, 'UPDATE_APP_SETTING', 'app_settings', key, before, value, 'Diperbarui via API');
  }

  public getAllSettings(): Record<string, unknown> {
    const res: Record<string, unknown> = {};
    this.settings.forEach((val, k) => {
      res[k] = val;
    });
    return res;
  }

  public getPublicSettings(): Record<string, unknown> {
    return {
      free_invitation_quota: this.getSetting('defaultFreeQuota', 2),
      coin_cost_invitation: this.getSetting('baseInvitationCoinCost', 5),
      coin_cost_premium_default: this.getSetting('premium1CoinSurcharge', 5),
      coin_cost_premium_plus_default: this.getSetting('premium2CoinSurcharge', 10),
      coin_cost_extension: this.getSetting('extensionCoinCost', 2),
      extension_months: this.getSetting('extensionMonths', 6),
      active_days_after_event: this.getSetting('activeDaysAfterEvent', 30),
      refund_window_days: 7,
      upload_max_photo_mb: this.getSetting('maxPhotoSizeMb', 2),
      upload_max_photos: this.getSetting('maxPhotosPerInvitation', 8),
      maintenance_mode: this.getSetting('maintenanceMode', false),
    };
  }

  // --- Profile, Auth & Wallet ---
  public registerUser(
    email: string,
    password: string,
    fullName: string,
    externalUserId?: string
  ): { ok: boolean; profile?: ProfileRow; error?: string; message?: string } {
    this.reloadIfChanged();
    const normalized = email.trim().toLowerCase();
    const existing = Array.from(this.profiles.values()).find(
      (p) => (p.email || '').toLowerCase() === normalized
    );
    if (existing) {
      return {
        ok: false,
        error: 'email_exists',
        message: 'Alamat email ini sudah terdaftar. Silakan masuk ke akun Anda.',
      };
    }

    const now = new Date().toISOString();
    const id = externalUserId || `usr-${Date.now()}`;
    const profile: ProfileRow = {
      id,
      email: normalized,
      full_name: fullName.trim(),
      phone: null,
      avatar_url: null,
      status: 'active',
      suspended_reason: null,
      suspended_at: null,
      free_quota_used: 0,
      signup_ip_hash: null,
      device_hash: null,
      created_at: now,
      updated_at: now,
    };

    this.profiles.set(id, profile);
    this.wallets.set(id, { user_id: id, balance: 0, updated_at: now });
    this.passwordHashes.set(id, hashPassword(password));
    this.persist();
    return { ok: true, profile };
  }

  public authenticateUser(
    email: string,
    password: string
  ): { ok: boolean; profile?: ProfileRow; error?: string; message?: string } {
    this.reloadIfChanged();
    const normalized = email.trim().toLowerCase();
    const profile = Array.from(this.profiles.values()).find(
      (p) => (p.email || '').toLowerCase() === normalized
    );
    if (!profile) {
      return {
        ok: false,
        error: 'invalid_credentials',
        message: 'Email atau kata sandi tidak sesuai.',
      };
    }
    if (profile.status === 'suspended') {
      return {
        ok: false,
        error: 'suspended',
        message: 'Akun Anda sedang ditangguhkan. Hubungi dukungan untuk informasi lebih lanjut.',
      };
    }
    const storedHash = this.passwordHashes.get(profile.id);
    if (!storedHash || !verifyPassword(password, storedHash)) {
      return {
        ok: false,
        error: 'invalid_credentials',
        message: 'Email atau kata sandi tidak sesuai.',
      };
    }
    return { ok: true, profile };
  }

  public async getProfile(userId: string): Promise<ProfileRow | null> {
    this.reloadIfChanged();
    return this.profiles.get(userId) || null;
  }

  public getWallet(userId: string): WalletRow {
    this.reloadIfChanged();
    return (
      this.wallets.get(userId) || {
        user_id: userId,
        balance: 0,
        updated_at: new Date().toISOString(),
      }
    );
  }

  public async getWalletBalance(userId: string): Promise<number> {
    this.reloadIfChanged();
    const w = this.wallets.get(userId);
    return w ? w.balance : 0;
  }

  public isAdmin(userId: string): boolean {
    return this.adminUsers.has(userId);
  }

  public getAdminRole(userId: string): AdminRole | undefined {
    return this.adminUsers.get(userId);
  }

  public writeAudit(
    actorId: string | null,
    action: string,
    targetType: string,
    targetId: string,
    before: unknown,
    after: unknown,
    reason: string | null,
    ip: string | null = null
  ): void {
    this.auditSeq += 1;
    this.auditLogs.unshift({
      id: this.auditSeq,
      actor_id: actorId,
      action,
      target_type: targetType,
      target_id: targetId,
      before,
      after,
      reason,
      ip,
      created_at: new Date().toISOString(),
    });
  }

  // --- Coin Ledger & Atomic Mutations ---
  public applyCoinLedger(params: {
    userId: string;
    type: LedgerType;
    amount: number;
    idempotencyKey: string;
    orderId?: string | null;
    invitationId?: string | null;
    note?: string | null;
    actorId?: string | null;
  }): { ok: boolean; newBalance: number; idempotentHit?: boolean; error?: string } {
    // 1. Check idempotency
    const existing = this.ledger.find((l) => l.idempotency_key === params.idempotencyKey);
    if (existing) {
      const balance = this.wallets.get(params.userId)?.balance ?? 0;
      return { ok: true, newBalance: balance, idempotentHit: true };
    }

    const currentWallet = this.wallets.get(params.userId);
    const currentBalance = currentWallet ? currentWallet.balance : 0;
    const newBalance = currentBalance + params.amount;

    if (newBalance < 0) {
      return { ok: false, newBalance: currentBalance, error: 'insufficient_coins' };
    }

    // Update wallet
    this.wallets.set(params.userId, {
      user_id: params.userId,
      balance: newBalance,
      updated_at: new Date().toISOString(),
    });

    // Append to ledger (Append-only)
    this.ledgerSeq += 1;
    this.ledger.unshift({
      id: this.ledgerSeq,
      user_id: params.userId,
      type: params.type,
      amount: params.amount,
      balance_after: newBalance,
      idempotency_key: params.idempotencyKey,
      order_id: params.orderId || null,
      invitation_id: params.invitationId || null,
      note: params.note || null,
      created_by: params.actorId || null,
      created_at: new Date().toISOString(),
    });

    return { ok: true, newBalance };
  }

  // --- Templates & Categories ---
  public getCategories() {
    return EVENT_CATEGORIES;
  }

  public getTemplates(categorySlug?: string, tier?: string) {
    let list = Array.from(this.templates.values());
    if (categorySlug) {
      const cat = EVENT_CATEGORIES.find((c) => c.slug === categorySlug || c.id === categorySlug);
      if (cat) {
        list = list.filter((t) => t.id.includes(cat.slug) || t.slug.includes(cat.slug));
      }
    }
    if (tier) {
      list = list.filter((t) => t.tier === tier);
    }
    return list.sort((a, b) => a.sort_order - b.sort_order);
  }

  public getTemplateById(id: string) {
    return this.templates.get(id) || null;
  }

  // --- Slug Management ---
  public checkSlug(rawSlug: string, excludeInvitationId?: string) {
    const clean = slugify(rawSlug || 'undangan-baru');
    if (isSlugReserved(clean)) {
      let counter = 1;
      let candidate = `${clean}-${counter}`;
      while (
        isSlugReserved(candidate) ||
        Array.from(this.invitations.values()).some((i) => i.slug === candidate && i.id !== excludeInvitationId)
      ) {
        counter += 1;
        candidate = `${clean}-${counter}`;
      }
      return { available: false, suggestion: candidate, reason: 'slug_reserved' };
    }

    const conflict = Array.from(this.invitations.values()).some(
      (i) => i.slug === clean && i.id !== excludeInvitationId
    );

    if (!conflict) {
      return { available: true, suggestion: clean };
    }

    let counter = 1;
    let candidate = `${clean}-${counter}`;
    while (Array.from(this.invitations.values()).some((i) => i.slug === candidate && i.id !== excludeInvitationId)) {
      counter += 1;
      candidate = `${clean}-${counter}`;
    }
    return { available: false, suggestion: candidate, reason: 'slug_taken' };
  }

  // --- Invitations ---
  public getUserInvitations(userId: string) {
    return Array.from(this.invitations.values())
      .filter((i) => i.user_id === userId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  public getInvitationById(id: string) {
    this.reloadIfChanged();
    return this.invitations.get(id) || null;
  }

  public getInvitationBySlug(slug: string) {
    return Array.from(this.invitations.values()).find((i) => i.slug === slug) || null;
  }

  public createDraft(userId: string, payload: {
    templateId: string;
    categoryId?: string;
    title: string;
    slug?: string;
    eventDate?: string;
    data?: Record<string, unknown>;
  }) {
    // Check max drafts limit
    const userDrafts = Array.from(this.invitations.values()).filter(
      (i) => i.user_id === userId && i.status === 'draft'
    );
    const maxDrafts = this.getSetting('maxDraftsPerUser', 10);
    if (userDrafts.length >= maxDrafts) {
      return { ok: false, error: 'draft_limit_reached' };
    }

    const tpl = this.templates.get(payload.templateId);
    if (!tpl || !tpl.is_active) {
      return { ok: false, error: 'template_unavailable' };
    }

    const slugCheck = this.checkSlug(payload.slug || payload.title);
    const resolvedSlug = slugCheck.available ? slugCheck.suggestion : slugCheck.suggestion;

    const id = `inv-${Date.now().toString().slice(-6)}`;
    const newInv: InvitationRow = {
      id,
      user_id: userId,
      template_id: payload.templateId,
      category_id: payload.categoryId || null,
      slug: resolvedSlug,
      title: payload.title.trim(),
      event_date: payload.eventDate || null,
      data: payload.data || {},
      cover_image_url: null,
      language: 'id',
      status: 'draft',
      paid_with: null,
      coins_spent: 0,
      published_at: null,
      expires_at: null,
      ended_at: null,
      archived_at: null,
      suspended_at: null,
      suspended_reason: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    this.invitations.set(id, newInv);
    this.persist();
    return { ok: true, invitation: newInv };
  }

  public updateDraft(userId: string, invitationId: string, updates: {
    title?: string;
    slug?: string;
    eventDate?: string;
    templateId?: string;
    categoryId?: string;
    coverImageUrl?: string;
    data?: Record<string, unknown>;
  }) {
    const inv = this.invitations.get(invitationId);
    if (!inv || inv.user_id !== userId) {
      return { ok: false, error: 'invitation_not_found' };
    }

    if (inv.status === 'suspended') {
      return { ok: false, error: 'invitation_suspended' };
    }

    // If not draft, slug & template are locked
    if (inv.status !== 'draft') {
      if (updates.slug && updates.slug !== inv.slug) {
        return { ok: false, error: 'slug_locked' };
      }
      if (updates.templateId && updates.templateId !== inv.template_id) {
        return { ok: false, error: 'template_locked' };
      }
    }

    let finalSlug = inv.slug;
    if (updates.slug && updates.slug !== inv.slug) {
      const check = this.checkSlug(updates.slug, inv.id);
      if (!check.available) {
        return { ok: false, error: 'slug_taken', suggestion: check.suggestion };
      }
      finalSlug = check.suggestion;
    }

    const updated: InvitationRow = {
      ...inv,
      title: updates.title !== undefined ? updates.title.trim() : inv.title,
      slug: finalSlug,
      event_date: updates.eventDate !== undefined ? updates.eventDate : inv.event_date,
      template_id: updates.templateId !== undefined ? updates.templateId : inv.template_id,
      category_id: updates.categoryId !== undefined ? updates.categoryId : inv.category_id,
      cover_image_url: updates.coverImageUrl !== undefined ? updates.coverImageUrl : inv.cover_image_url,
      data: updates.data !== undefined ? { ...inv.data, ...updates.data } : inv.data,
      updated_at: new Date().toISOString(),
    };

    this.invitations.set(invitationId, updated);
    this.persist();
    return { ok: true, invitation: updated };
  }

  public deleteInvitation(userId: string, invitationId: string, isAdmin = false) {
    const inv = this.invitations.get(invitationId);
    if (!inv || (!isAdmin && inv.user_id !== userId)) {
      return { ok: false, error: 'invitation_not_found' };
    }

    this.invitations.delete(invitationId);
    // Cascade delete RSVPs and Wishes
    this.rsvps = this.rsvps.filter((r) => r.invitation_id !== invitationId);
    this.wishes = this.wishes.filter((w) => w.invitation_id !== invitationId);
    this.views.delete(invitationId);

    return { ok: true };
  }

  public duplicateInvitation(userId: string, invitationId: string) {
    const source = this.invitations.get(invitationId);
    if (!source || source.user_id !== userId) {
      return { ok: false, error: 'invitation_not_found' };
    }

    const newTitle = `${source.title} (Salinan)`;
    const slugCheck = this.checkSlug(`${source.slug}-copy`);

    const id = `inv-${Date.now().toString().slice(-6)}`;
    const duplicate: InvitationRow = {
      ...source,
      id,
      title: newTitle,
      slug: slugCheck.suggestion,
      status: 'draft',
      paid_with: null,
      coins_spent: 0,
      published_at: null,
      expires_at: null,
      ended_at: null,
      archived_at: null,
      suspended_at: null,
      suspended_reason: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    this.invitations.set(id, duplicate);
    return { ok: true, invitation: duplicate };
  }

  public publishInvitation(invitationId: string) {
    if (this.getSetting('maintenanceMode', false)) {
      return { ok: false, error: 'maintenance_mode' };
    }

    const inv = this.invitations.get(invitationId);
    if (!inv) return { ok: false, error: 'invitation_not_found' };
    if (inv.status !== 'draft') return { ok: false, error: 'invalid_status' };
    if (!inv.event_date) return { ok: false, error: 'event_date_required' };

    const user = this.profiles.get(inv.user_id);
    if (!user) return { ok: false, error: 'user_not_found' };
    if (user.status === 'suspended') return { ok: false, error: 'account_suspended' };

    const tpl = this.templates.get(inv.template_id);
    if (!tpl || !tpl.is_active) return { ok: false, error: 'template_unavailable' };

    const isSuperAdmin = this.getAdminRole(user.id) === 'super_admin';
    const maxFree = this.getSetting('defaultFreeQuota', 2);
    const baseCost = this.getSetting('baseInvitationCoinCost', 5);
    const surcharge = tpl.coin_cost;

    let totalCoins = 0;
    let paidWith: InvitationPaidWith = 'free_quota';

    if (isSuperAdmin) {
      // Super Admin has unlimited quota across all templates (free & premium)
      totalCoins = 0;
      paidWith = 'free_quota';
    } else if (user.free_quota_used < maxFree) {
      if (tpl.tier === 'free') {
        totalCoins = 0;
        paidWith = 'free_quota';
      } else {
        totalCoins = surcharge;
        paidWith = 'free_quota_and_coins';
      }
    } else {
      if (tpl.tier === 'free') {
        totalCoins = baseCost;
        paidWith = 'coins';
      } else {
        totalCoins = baseCost + surcharge;
        paidWith = 'coins';
      }
    }

    if (totalCoins > 0) {
      const ledgerRes = this.applyCoinLedger({
        userId: user.id,
        type: 'spend',
        amount: -totalCoins,
        idempotencyKey: `publish:${inv.id}`,
        invitationId: inv.id,
        note: `Publish undangan: ${inv.title}`,
        actorId: user.id,
      });

      if (!ledgerRes.ok) {
        return { ok: false, error: ledgerRes.error || 'insufficient_coins' };
      }
    }

    if (!isSuperAdmin && (paidWith === 'free_quota' || paidWith === 'free_quota_and_coins')) {
      this.profiles.set(user.id, {
        ...user,
        free_quota_used: user.free_quota_used + 1,
        updated_at: new Date().toISOString(),
      });
    }

    const activeDays = this.getSetting('activeDaysAfterEvent', 30);
    const eventTime = new Date(inv.event_date).getTime();
    const expiryDate = new Date(eventTime + activeDays * 24 * 60 * 60 * 1000);

    const publishedInv: InvitationRow = {
      ...inv,
      status: 'published',
      paid_with: paidWith,
      coins_spent: totalCoins,
      published_at: new Date().toISOString(),
      expires_at: expiryDate.toISOString(),
      updated_at: new Date().toISOString(),
    };

    this.invitations.set(invitationId, publishedInv);
    this.persist();
    return { ok: true, invitation: publishedInv };
  }

  public extendInvitation(invitationId: string, requestId: string) {
    this.reloadIfChanged();
    const inv = this.invitations.get(invitationId);
    if (!inv) return { ok: false, error: 'invitation_not_found' };
    if (inv.status !== 'published' && inv.status !== 'ended') {
      return { ok: false, error: 'invalid_status' };
    }

    const isSuperAdmin = this.getAdminRole(inv.user_id) === 'super_admin';
    const cost = isSuperAdmin ? 0 : this.getSetting('extensionCoinCost', 2);
    const months = this.getSetting('extensionMonths', 6);
    const idempotencyKey = `extend:${inv.id}:${requestId}`;

    if (cost > 0) {
      const ledgerRes = this.applyCoinLedger({
        userId: inv.user_id,
        type: 'spend',
        amount: -cost,
        idempotencyKey,
        invitationId: inv.id,
        note: `Perpanjangan masa aktif +${months} bulan untuk ${inv.title}`,
        actorId: inv.user_id,
      });

      if (!ledgerRes.ok) {
        return { ok: false, error: ledgerRes.error || 'insufficient_coins' };
      }

      // H06: Do NOT re-apply extension duration or coin spend on idempotent retry
      if (ledgerRes.idempotentHit) {
        return { ok: true, invitation: inv, idempotent: true };
      }
    }

    const currentExpiry = inv.expires_at ? new Date(inv.expires_at).getTime() : Date.now();
    const baseTime = Math.max(currentExpiry, Date.now());
    const nextExpiry = addMonthsClamped(baseTime, months).toISOString();

    const updated: InvitationRow = {
      ...inv,
      status: 'published',
      expires_at: nextExpiry,
      coins_spent: inv.coins_spent + cost,
      updated_at: new Date().toISOString(),
    };

    this.invitations.set(invitationId, updated);
    this.persist();
    return { ok: true, invitation: updated };
  }

  // --- Public View, RSVP, Wishes ---
  public getPublicInvitation(slug: string) {
    this.reloadIfChanged();
    const inv = Array.from(this.invitations.values()).find((i) => i.slug === slug);
    if (!inv) return null;
    if (inv.status !== 'published' && inv.status !== 'ended') return null;

    // Enforce expiration on read even before scheduled cron runs (H05)
    const now = Date.now();
    let effectiveInv = inv;
    if (
      inv.status === 'published' &&
      inv.expires_at &&
      new Date(inv.expires_at).getTime() < now
    ) {
      effectiveInv = {
        ...inv,
        status: 'ended',
        ended_at: inv.ended_at || new Date(now).toISOString(),
        updated_at: new Date(now).toISOString(),
      };
      this.invitations.set(inv.id, effectiveInv);
      this.persist();
    }

    const tpl = this.templates.get(effectiveInv.template_id);
    const invRsvps = this.rsvps.filter((r) => r.invitation_id === effectiveInv.id);
    // Do NOT expose individual RSVP rows publicly (H04) — aggregate counts only
    const rsvpSummary = {
      attendingCount: invRsvps.filter((r) => r.status === 'attending').length,
      notAttendingCount: invRsvps.filter((r) => r.status === 'not_attending').length,
      maybeCount: invRsvps.filter((r) => r.status === 'maybe').length,
      totalGuests: invRsvps.reduce((sum, r) => sum + (r.status === 'attending' ? r.guest_count : 0), 0),
    };
    const wishes = this.wishes.filter((w) => w.invitation_id === effectiveInv.id && w.is_visible);

    return {
      invitation: effectiveInv,
      template: tpl,
      rsvpSummary,
      wishes,
      views: this.views.get(effectiveInv.id) || 1,
    };
  }

  public recordView(invitationId: string) {
    const curr = this.views.get(invitationId) || 0;
    this.views.set(invitationId, curr + 1);
    return curr + 1;
  }

  public submitRsvp(invitationId: string, name: string, status: RsvpStatus, guestCount: number) {
    this.reloadIfChanged();
    const inv = this.invitations.get(invitationId);
    if (!inv || inv.status !== 'published') {
      return { ok: false, error: 'invitation_not_accepting_responses' };
    }
    if (inv.expires_at && new Date(inv.expires_at).getTime() < Date.now()) {
      return { ok: false, error: 'invitation_expired' };
    }

    const cleanName = name.trim();
    if (!cleanName) return { ok: false, error: 'name_required' };

    const resolvedCount = status === 'attending' ? Math.max(1, Math.min(20, guestCount)) : 0;
    const existingIndex = this.rsvps.findIndex(
      (r) => r.invitation_id === invitationId && r.name.toLowerCase() === cleanName.toLowerCase()
    );

    if (existingIndex !== -1) {
      this.rsvps[existingIndex] = {
        ...this.rsvps[existingIndex],
        status,
        guest_count: resolvedCount,
        created_at: new Date().toISOString(),
      };
      this.persist();
      return { ok: true, rsvp: this.rsvps[existingIndex], action: 'updated' };
    }

    const newRsvp: RsvpRow = {
      id: `rsvp-${Date.now()}`,
      invitation_id: invitationId,
      guest_id: null,
      name: cleanName,
      status,
      guest_count: resolvedCount,
      ip_hash: null,
      created_at: new Date().toISOString(),
    };

    this.rsvps.unshift(newRsvp);
    this.persist();
    return { ok: true, rsvp: newRsvp, action: 'created' };
  }

  public submitWish(invitationId: string, name: string, message: string) {
    this.reloadIfChanged();
    const inv = this.invitations.get(invitationId);
    if (!inv || inv.status !== 'published') {
      return { ok: false, error: 'invitation_not_accepting_responses' };
    }
    if (inv.expires_at && new Date(inv.expires_at).getTime() < Date.now()) {
      return { ok: false, error: 'invitation_expired' };
    }

    const cleanName = name.trim();
    const cleanMsg = message.trim();
    if (!cleanName || !cleanMsg) return { ok: false, error: 'name_and_message_required' };

    const newWish: WishRow = {
      id: `wish-${Date.now()}`,
      invitation_id: invitationId,
      guest_id: null,
      name: cleanName,
      message: cleanMsg,
      is_visible: true,
      ip_hash: null,
      created_at: new Date().toISOString(),
    };

    this.wishes.unshift(newWish);
    this.persist();
    return { ok: true, wish: newWish };
  }

  public submitReport(invitationId: string, reason: string, reporterContact?: string) {
    if (!reason || reason.trim().length < 5) {
      return { ok: false, error: 'reason_too_short' };
    }

    const id = `REP-${Date.now().toString().slice(-4)}`;
    const newReport: ReportRow = {
      id,
      invitation_id: invitationId,
      reporter_contact: reporterContact || null,
      reason: reason.trim(),
      status: 'new',
      handled_by: null,
      handled_at: null,
      note: null,
      ip_hash: null,
      created_at: new Date().toISOString(),
    };

    this.reports.set(id, newReport);
    return { ok: true, report: newReport };
  }

  // --- Orders & Webhooks ---
  public getCoinPackages() {
    return Array.from(this.packages.values()).filter((p) => p.is_active);
  }

  public getUserOrders(userId: string) {
    return Array.from(this.orders.values())
      .filter((o) => o.user_id === userId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  public createOrder(userId: string, packageId: string, paymentMethod = 'qris', voucherCode?: string) {
    if (this.getSetting('maintenanceMode', false)) {
      return { ok: false, error: 'maintenance_mode' };
    }

    const user = this.profiles.get(userId);
    const pkg = this.packages.get(packageId);
    if (!user || !pkg) return { ok: false, error: 'invalid_package_or_user' };

    const id = `ORD-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(100 + Math.random() * 899)}`;
    const newOrder: OrderRow = {
      id,
      order_code: id,
      user_id: user.id,
      package_id: pkg.id,
      coins: pkg.coins,
      bonus_coins: 0,
      amount_idr: pkg.price_idr,
      discount_idr: 0,
      total_idr: pkg.price_idr,
      voucher_id: null,
      status: 'pending',
      gateway: 'midtrans',
      gateway_ref: `MID-${paymentMethod}-${Math.floor(100000 + Math.random() * 899999)}`,
      payment_method: paymentMethod,
      payment_url: `https://app.midtrans.com/snap/v2/vtweb/${id}`,
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      paid_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    this.orders.set(id, newOrder);
    return { ok: true, order: newOrder };
  }

  public processPaidOrder(
    orderId: string,
    paymentMethod = 'qris',
    paidAt = new Date().toISOString(),
    expectedAmountIdr?: number
  ) {
    this.reloadIfChanged();
    const ord = this.orders.get(orderId);
    if (!ord) return { ok: false, error: 'order_not_found' };
    if (ord.status === 'paid') return { ok: true, message: 'already_paid', order: ord };
    if (ord.status !== 'pending') {
      return { ok: false, error: 'invalid_order_status' };
    }

    // H02: Reconcile paid amount from gateway webhook against persisted order total
    if (
      expectedAmountIdr !== undefined &&
      Math.round(expectedAmountIdr) !== Math.round(ord.total_idr)
    ) {
      return { ok: false, error: 'amount_mismatch' };
    }

    // Idempotent credit
    const purchaseKey = `purchase:${ord.id}`;
    const ledgerRes = this.applyCoinLedger({
      userId: ord.user_id,
      type: 'purchase',
      amount: ord.coins,
      idempotencyKey: purchaseKey,
      orderId: ord.id,
      note: `Pembelian koin pesanan ${ord.order_code}`,
    });

    // H06: Never mark order as paid if ledger write failed
    if (!ledgerRes.ok) {
      return { ok: false, error: ledgerRes.error || 'ledger_credit_failed' };
    }

    if (ord.bonus_coins > 0) {
      const bonusRes = this.applyCoinLedger({
        userId: ord.user_id,
        type: 'bonus',
        amount: ord.bonus_coins,
        idempotencyKey: `bonus:${ord.id}`,
        orderId: ord.id,
        note: `Bonus koin pesanan ${ord.order_code}`,
      });
      if (!bonusRes.ok) {
        return { ok: false, error: bonusRes.error || 'bonus_credit_failed' };
      }
    }

    const updated: OrderRow = {
      ...ord,
      status: 'paid',
      payment_method: ord.payment_method || paymentMethod,
      paid_at: paidAt,
      updated_at: new Date().toISOString(),
    };
    this.orders.set(orderId, updated);
    this.persist();

    return { ok: true, order: updated, newBalance: ledgerRes.newBalance };
  }

  // --- Cron / Scheduled Expiration ---
  public expireInvitations() {
    const now = Date.now();
    let endedCount = 0;
    let archivedCount = 0;
    let expiredOrders = 0;

    const archiveDays = this.getSetting('archiveAfterDays', 90);

    this.invitations.forEach((inv, id) => {
      if (inv.status === 'published' && inv.expires_at && new Date(inv.expires_at).getTime() < now) {
        this.invitations.set(id, {
          ...inv,
          status: 'ended',
          ended_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
        endedCount += 1;
      } else if (inv.status === 'ended' && inv.ended_at) {
        const endedTime = new Date(inv.ended_at).getTime();
        if (now - endedTime > archiveDays * 24 * 60 * 60 * 1000) {
          this.invitations.set(id, {
            ...inv,
            status: 'archived',
            archived_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });
          archivedCount += 1;
        }
      }
    });

    this.orders.forEach((ord, id) => {
      if (ord.status === 'pending' && ord.expires_at && new Date(ord.expires_at).getTime() < now) {
        this.orders.set(id, {
          ...ord,
          status: 'expired',
          updated_at: new Date().toISOString(),
        });
        expiredOrders += 1;
      }
    });

    return { endedCount, archivedCount, expiredOrders };
  }

  // --- Admin Methods ---
  public getOverview() {
    const totalUsers = this.profiles.size;
    const publishedInv = Array.from(this.invitations.values()).filter((i) => i.status === 'published').length;
    const paidOrders = Array.from(this.orders.values()).filter((o) => o.status === 'paid');
    const revenueIdr = paidOrders.reduce((sum, o) => sum + o.total_idr, 0);
    const coinsSold = paidOrders.reduce((sum, o) => sum + o.coins + o.bonus_coins, 0);
    const circulatingCoins = Array.from(this.wallets.values()).reduce((sum, w) => sum + w.balance, 0);
    const pendingOrders = Array.from(this.orders.values()).filter((o) => o.status === 'pending').length;
    const pendingReports = Array.from(this.reports.values()).filter((r) => r.status === 'new').length;

    return {
      totalUsers,
      publishedInvitations: publishedInv,
      revenueIdr,
      coinsSold,
      circulatingCoins,
      pendingOrders,
      pendingReports,
    };
  }

  public getAllUsers() {
    return Array.from(this.profiles.values()).map((p) => {
      const wallet = this.wallets.get(p.id);
      const invCount = Array.from(this.invitations.values()).filter((i) => i.user_id === p.id).length;
      return {
        ...p,
        balance: wallet ? wallet.balance : 0,
        invitationsCount: invCount,
        isAdmin: this.isAdmin(p.id),
      };
    });
  }

  public setUserStatus(userId: string, status: AccountStatus, reason: string, actorId: string) {
    const user = this.profiles.get(userId);
    if (!user) return { ok: false, error: 'user_not_found' };

    const before = user.status;
    this.profiles.set(userId, {
      ...user,
      status,
      suspended_reason: status === 'suspended' ? reason : null,
      suspended_at: status === 'suspended' ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    });

    this.writeAudit(actorId, 'SET_USER_STATUS', 'profiles', userId, before, status, reason);
    return { ok: true };
  }

  public adjustCoins(
    userId: string,
    amount: number,
    reason: string,
    actorId: string
  ): {
    ok: boolean;
    status?: 'pending' | 'applied';
    newBalance?: number;
    message?: string;
    error?: string;
  } {
    const threshold = this.getSetting('coinAdjustApprovalThreshold', 5);
    const isAboveThreshold = Math.abs(amount) > threshold;

    const adjustmentId = `ADJ-${Date.now().toString().slice(-4)}`;

    if (isAboveThreshold) {
      // Create pending adjustment for super_admin review
      const adj: AdjustmentRow = {
        id: adjustmentId,
        user_id: userId,
        amount,
        reason,
        status: 'pending',
        requested_by: actorId,
        approved_by: null,
        ledger_id: null,
        note: null,
        created_at: new Date().toISOString(),
        decided_at: null,
      };
      this.adjustments.set(adjustmentId, adj);
      this.writeAudit(actorId, 'REQUEST_COIN_ADJUSTMENT', 'coin_adjustments', adjustmentId, null, adj, reason);
      return { ok: true, status: 'pending', message: 'Penyesuaian melebihi batas, menunggu persetujuan Super Admin.' };
    }

    // Direct apply
    const ledgerRes = this.applyCoinLedger({
      userId,
      type: 'admin_adjust',
      amount,
      idempotencyKey: `adjust:${adjustmentId}`,
      note: `Penyesuaian admin: ${reason}`,
      actorId,
    });

    if (!ledgerRes.ok) {
      return { ok: false, error: ledgerRes.error || 'insufficient_coins' };
    }

    this.writeAudit(actorId, 'APPLY_COIN_ADJUSTMENT', 'profiles', userId, null, { amount, reason }, reason);
    return { ok: true, status: 'applied', newBalance: ledgerRes.newBalance };
  }

  public setFreeQuotaUsed(userId: string, value: number, reason: string, actorId: string) {
    const user = this.profiles.get(userId);
    if (!user) return { ok: false, error: 'user_not_found' };

    const before = user.free_quota_used;
    this.profiles.set(userId, {
      ...user,
      free_quota_used: Math.max(0, value),
      updated_at: new Date().toISOString(),
    });

    this.writeAudit(actorId, 'SET_FREE_QUOTA', 'profiles', userId, before, value, reason);
    return { ok: true };
  }

  public setInvitationStatus(invitationId: string, status: InvitationStatus, reason: string, actorId: string) {
    const inv = this.invitations.get(invitationId);
    if (!inv) return { ok: false, error: 'invitation_not_found' };

    const before = inv.status;
    this.invitations.set(invitationId, {
      ...inv,
      status,
      suspended_reason: status === 'suspended' ? reason : null,
      suspended_at: status === 'suspended' ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    });

    this.writeAudit(actorId, 'SET_INVITATION_STATUS', 'invitations', invitationId, before, status, reason);
    return { ok: true };
  }

  public reviewReport(reportId: string, status: ReportStatus, note: string, suspendInvitation: boolean, actorId: string) {
    const rep = this.reports.get(reportId);
    if (!rep) return { ok: false, error: 'report_not_found' };

    this.reports.set(reportId, {
      ...rep,
      status,
      handled_by: actorId,
      handled_at: new Date().toISOString(),
      note,
    });

    if (suspendInvitation) {
      this.setInvitationStatus(rep.invitation_id, 'suspended', `Pelanggaran konten: ${rep.reason}`, actorId);
    }

    this.writeAudit(actorId, 'REVIEW_CONTENT_REPORT', 'content_reports', reportId, rep.status, status, note);
    return { ok: true };
  }

  public getAllAuditLogs() {
    return this.auditLogs;
  }

  public getAllReports() {
    return Array.from(this.reports.values()).sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  public getAllRefunds() {
    return Array.from(this.refunds.values()).sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  public createRefund(orderId: string, reason: string, actorId: string) {
    const ord = this.orders.get(orderId);
    if (!ord) return { ok: false, error: 'order_not_found' };
    if (ord.status !== 'paid') return { ok: false, error: 'order_not_refundable' };

    const id = `REF-${Date.now().toString().slice(-4)}`;
    const newRef: RefundRow = {
      id,
      order_id: orderId,
      amount_idr: ord.total_idr,
      coins: ord.coins,
      reason,
      status: 'requested',
      requested_by: actorId,
      approved_by: null,
      gateway_refund_ref: null,
      processed_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    this.refunds.set(id, newRef);
    this.writeAudit(actorId, 'CREATE_REFUND_REQUEST', 'refunds', id, null, newRef, reason);
    return { ok: true, refund: newRef };
  }

  public decideRefund(refundId: string, approve: boolean, actorId: string) {
    const ref = this.refunds.get(refundId);
    if (!ref) return { ok: false, error: 'refund_not_found' };
    if (ref.status !== 'requested') return { ok: false, error: 'invalid_status' };

    const ord = this.orders.get(ref.order_id);
    if (!ord) return { ok: false, error: 'order_not_found' };

    if (!approve) {
      this.refunds.set(refundId, {
        ...ref,
        status: 'rejected',
        approved_by: actorId,
        updated_at: new Date().toISOString(),
      });
      this.writeAudit(actorId, 'REJECT_REFUND', 'refunds', refundId, 'requested', 'rejected', 'Refund ditolak');
      return { ok: true, status: 'rejected' };
    }

    // Deduct coins from user wallet
    const ledgerRes = this.applyCoinLedger({
      userId: ord.user_id,
      type: 'refund',
      amount: -ref.coins,
      idempotencyKey: `refund:${ref.id}`,
      orderId: ord.id,
      note: `Pengembalian dana (refund) pesanan ${ord.order_code}`,
      actorId,
    });

    if (!ledgerRes.ok) {
      return { ok: false, error: 'insufficient_coins', message: 'Koin sudah terpakai dan tidak mencukupi untuk refund.' };
    }

    this.refunds.set(refundId, {
      ...ref,
      status: 'approved',
      approved_by: actorId,
      updated_at: new Date().toISOString(),
    });

    this.orders.set(ord.id, {
      ...ord,
      status: 'refunded',
      updated_at: new Date().toISOString(),
    });

    this.writeAudit(actorId, 'APPROVE_REFUND', 'refunds', refundId, 'requested', 'approved', 'Refund disetujui');
    return { ok: true, status: 'approved' };
  }
}

export const mockDb = new MockDatabase();
