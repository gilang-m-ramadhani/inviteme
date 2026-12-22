// src/lib/api-client.ts
// Client-side API client for communicating with /api backend routes

import {
  ApiResponse,
  CreateDraftInvitationPayload,
  UpdateInvitationPayload,
  CreateRsvpPayload,
  CreateWishPayload,
  CreateContentReportPayload,
  CreateOrderPayload,
} from '@/types/api';

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  userId?: string
): Promise<ApiResponse<T>> {
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (userId) {
    headers.set('x-user-id', userId);
  }

  try {
    const res = await fetch(endpoint, {
      ...options,
      credentials: 'include',
      headers,
    });
    const data: ApiResponse<T> = await res.json();
    return data;
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Gagal menghubungi server.',
      code: 'network_error',
    };
  }
}

export const apiClient = {
  // Authentication (Server Session)
  auth: {
    me: () =>
      request<{
        user: {
          id: string;
          email: string;
          name: string;
          role: 'user' | 'super_admin';
          freeQuotaUsed: number;
          isSuspended: boolean;
        } | null;
        wallet: { coinBalance: number; freeQuotaUsed: number } | null;
      }>('/api/auth/me', { method: 'GET' }),
    login: (email: string, password: string) =>
      request<{
        user: {
          id: string;
          email: string;
          name: string;
          role: 'user' | 'super_admin';
          freeQuotaUsed: number;
          isSuspended: boolean;
          createdAt: string;
        };
      }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    register: (email: string, password: string, fullName: string) =>
      request<{
        user: {
          id: string;
          email: string;
          name: string;
          role: 'user' | 'super_admin';
          freeQuotaUsed: number;
          isSuspended: boolean;
          createdAt: string;
        };
      }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password, fullName }),
      }),
    logout: () =>
      request<{ loggedOut: boolean }>('/api/auth/logout', { method: 'POST' }),
  },

  // Public
  public: {
    getSettings: () => request<Record<string, unknown>>('/api/settings/public'),
    getCategories: () => request<Array<{ id: string; name: string; slug: string }>>('/api/categories'),
    getTemplates: (params?: { category?: string; tier?: string }) => {
      const qs = new URLSearchParams();
      if (params?.category) qs.set('category', params.category);
      if (params?.tier) qs.set('tier', params.tier);
      const url = `/api/templates${qs.toString() ? `?${qs.toString()}` : ''}`;
      return request<Array<unknown>>(url);
    },
    getTemplateById: (id: string) => request<unknown>(`/api/templates/${encodeURIComponent(id)}`),
    getInvitation: (slug: string) =>
      request<{
        invitation: unknown;
        template: unknown;
        rsvps: unknown[];
        wishes: unknown[];
        views: number;
      }>(`/api/invitations/public/${encodeURIComponent(slug)}`),
    recordView: (invitationId: string) =>
      request<{ views: number }>(`/api/invitations/${encodeURIComponent(invitationId)}/view`, {
        method: 'POST',
      }),
    submitRsvp: (invitationId: string, payload: CreateRsvpPayload) =>
      request<unknown>(`/api/invitations/${encodeURIComponent(invitationId)}/rsvp`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    getWishes: (invitationId: string) =>
      request<unknown[]>(`/api/invitations/${encodeURIComponent(invitationId)}/wishes`),
    submitWish: (invitationId: string, payload: CreateWishPayload) =>
      request<unknown>(`/api/invitations/${encodeURIComponent(invitationId)}/wishes`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    submitReport: (invitationId: string, payload: CreateContentReportPayload) =>
      request<unknown>(`/api/invitations/${encodeURIComponent(invitationId)}/report`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
  },

  // Invitations (User)
  invitations: {
    list: (userId?: string) => request<unknown[]>('/api/invitations', { method: 'GET' }, userId),
    get: (id: string, userId?: string) =>
      request<unknown>(`/api/invitations/${encodeURIComponent(id)}`, { method: 'GET' }, userId),
    create: (payload: CreateDraftInvitationPayload, userId?: string) =>
      request<unknown>(
        '/api/invitations',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        },
        userId
      ),
    update: (id: string, payload: UpdateInvitationPayload, userId?: string) =>
      request<unknown>(
        `/api/invitations/${encodeURIComponent(id)}`,
        {
          method: 'PATCH',
          body: JSON.stringify(payload),
        },
        userId
      ),
    delete: (id: string, userId?: string) =>
      request<null>(`/api/invitations/${encodeURIComponent(id)}`, { method: 'DELETE' }, userId),
    publish: (id: string, userId?: string) =>
      request<unknown>(`/api/invitations/${encodeURIComponent(id)}/publish`, { method: 'POST' }, userId),
    extend: (id: string, requestId?: string, userId?: string) =>
      request<unknown>(
        `/api/invitations/${encodeURIComponent(id)}/extend`,
        {
          method: 'POST',
          body: JSON.stringify({ requestId }),
        },
        userId
      ),
    duplicate: (id: string, userId?: string) =>
      request<unknown>(`/api/invitations/${encodeURIComponent(id)}/duplicate`, { method: 'POST' }, userId),
    checkSlug: (slug: string, excludeId?: string) => {
      const qs = new URLSearchParams({ slug });
      if (excludeId) qs.set('excludeId', excludeId);
      return request<{ available: boolean; suggestion: string; reason?: string }>(
        `/api/invitations/check-slug?${qs.toString()}`
      );
    },
  },

  // Wallet & Orders
  wallet: {
    get: (userId?: string) =>
      request<{
        userId: string;
        coinBalance: number;
        freeQuotaTotal: number;
        freeQuotaUsed: number;
        freeQuotaRemaining: number;
      }>('/api/wallet', { method: 'GET' }, userId),
    ledger: (userId?: string) => request<unknown[]>('/api/wallet/ledger', { method: 'GET' }, userId),
  },

  orders: {
    list: (userId?: string) => request<unknown[]>('/api/orders', { method: 'GET' }, userId),
    create: (payload: CreateOrderPayload, userId?: string) =>
      request<unknown>(
        '/api/orders',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        },
        userId
      ),
    get: (id: string, userId?: string) =>
      request<unknown>(`/api/orders/${encodeURIComponent(id)}`, { method: 'GET' }, userId),
    simulate: (id: string, userId?: string) =>
      request<unknown>(`/api/orders/${encodeURIComponent(id)}/simulate`, { method: 'POST' }, userId),
  },

  // Admin
  admin: {
    overview: (adminUserId?: string, twoFactorCode?: string) => {
      const headers: Record<string, string> = {};
      if (twoFactorCode) headers['x-admin-2fa'] = twoFactorCode;
      return request<unknown>('/api/admin/overview', { headers }, adminUserId);
    },
    users: {
      list: (adminUserId?: string) => request<unknown[]>('/api/admin/users', { method: 'GET' }, adminUserId),
      setStatus: (userId: string, status: 'active' | 'suspended', reason: string, adminUserId?: string) =>
        request<null>(
          `/api/admin/users/${encodeURIComponent(userId)}/status`,
          {
            method: 'PATCH',
            body: JSON.stringify({ status, reason }),
          },
          adminUserId
        ),
      adjustCoins: (userId: string, amount: number, reason: string, adminUserId?: string) =>
        request<unknown>(
          `/api/admin/users/${encodeURIComponent(userId)}/adjust-coins`,
          {
            method: 'POST',
            body: JSON.stringify({ amount, reason }),
          },
          adminUserId
        ),
      setQuota: (userId: string, value: number, reason: string, adminUserId?: string) =>
        request<null>(
          `/api/admin/users/${encodeURIComponent(userId)}/quota`,
          {
            method: 'PATCH',
            body: JSON.stringify({ value, reason }),
          },
          adminUserId
        ),
    },
    invitations: {
      list: (adminUserId?: string) =>
        request<unknown[]>('/api/admin/invitations', { method: 'GET' }, adminUserId),
      setStatus: (id: string, status: string, reason: string, adminUserId?: string) =>
        request<null>(
          `/api/admin/invitations/${encodeURIComponent(id)}/status`,
          {
            method: 'PATCH',
            body: JSON.stringify({ status, reason }),
          },
          adminUserId
        ),
    },
    orders: {
      list: (adminUserId?: string) => request<unknown[]>('/api/admin/orders', { method: 'GET' }, adminUserId),
      reprocess: (orderId: string, adminUserId?: string) =>
        request<unknown>(
          `/api/admin/orders/${encodeURIComponent(orderId)}/reprocess`,
          { method: 'POST' },
          adminUserId
        ),
    },
    refunds: {
      list: (adminUserId?: string) => request<unknown[]>('/api/admin/refunds', { method: 'GET' }, adminUserId),
      create: (orderId: string, reason: string, adminUserId?: string) =>
        request<unknown>(
          '/api/admin/refunds',
          {
            method: 'POST',
            body: JSON.stringify({ orderId, reason }),
          },
          adminUserId
        ),
      decide: (refundId: string, approve: boolean, adminUserId?: string) =>
        request<unknown>(
          `/api/admin/refunds/${encodeURIComponent(refundId)}`,
          {
            method: 'PATCH',
            body: JSON.stringify({ approve }),
          },
          adminUserId
        ),
    },
    reports: {
      list: (adminUserId?: string) => request<unknown[]>('/api/admin/reports', { method: 'GET' }, adminUserId),
      review: (
        reportId: string,
        payload: { status: 'reviewed' | 'actioned' | 'rejected'; note?: string; suspendInvitation?: boolean },
        adminUserId?: string
      ) =>
        request<null>(
          `/api/admin/reports/${encodeURIComponent(reportId)}`,
          {
            method: 'PATCH',
            body: JSON.stringify(payload),
          },
          adminUserId
        ),
    },
    settings: {
      get: (adminUserId?: string) => request<Record<string, unknown>>('/api/admin/settings', {}, adminUserId),
      update: (settings: Record<string, unknown>, adminUserId?: string) =>
        request<Record<string, unknown>>(
          '/api/admin/settings',
          {
            method: 'PUT',
            body: JSON.stringify(settings),
          },
          adminUserId
        ),
    },
    auditLogs: {
      list: (adminUserId?: string) =>
        request<unknown[]>('/api/admin/audit-logs', { method: 'GET' }, adminUserId),
    },
  },
};
