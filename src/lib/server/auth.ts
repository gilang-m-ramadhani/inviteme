// src/lib/server/auth.ts
import { NextRequest } from 'next/server';
import { getSupabaseClient, isSupabaseConfigured } from './supabase';
import { readSessionFromRequest } from './session';
import { mockDb } from './mock-db';
import { AdminRole } from '@/types/database';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  adminRole?: AdminRole;
  isSuspended: boolean;
  freeQuotaUsed: number;
}

export async function getAuthUser(req: NextRequest): Promise<AuthUser | null> {
  // 1. Supabase Bearer token (when Supabase is configured)
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseClient();
    if (supabase) {
      const authHeader = req.headers.get('authorization');
      if (authHeader?.startsWith('Bearer ')) {
        const token = authHeader.substring(7);
        const { data, error } = await supabase.auth.getUser(token);
        if (!error && data?.user) {
          const profile = await mockDb.getProfile(data.user.id);
          return {
            id: data.user.id,
            email: data.user.email || '',
            name:
              profile?.full_name ||
              data.user.user_metadata?.full_name ||
              'Pengguna',
            role: mockDb.isAdmin(data.user.id) ? 'admin' : 'user',
            adminRole: mockDb.getAdminRole(data.user.id),
            isSuspended: profile?.status === 'suspended',
            freeQuotaUsed: profile?.free_quota_used ?? 0,
          };
        }
      }
    }
  }

  // 2. Signed HttpOnly server session cookie (works in local production build & staging)
  const session = readSessionFromRequest(req);
  if (session?.userId) {
    const profile = await mockDb.getProfile(session.userId);
    if (!profile) return null;
    const isAdmin = mockDb.isAdmin(profile.id);
    return {
      id: profile.id,
      email: profile.email || '',
      name: profile.full_name || 'Pengguna',
      role: isAdmin ? 'admin' : 'user',
      adminRole: mockDb.getAdminRole(profile.id),
      isSuspended: profile.status === 'suspended',
      freeQuotaUsed: profile.free_quota_used,
    };
  }

  // 3. Explicit x-user-id header ONLY in non-production for automated API test scripts
  if (process.env.NODE_ENV !== 'production') {
    const headerUserId = req.headers.get('x-user-id');
    if (headerUserId) {
      const profile = await mockDb.getProfile(headerUserId);
      if (!profile) return null;
      const isAdmin = mockDb.isAdmin(headerUserId);
      return {
        id: profile.id,
        email: profile.email || '',
        name: profile.full_name || 'Pengguna',
        role: isAdmin ? 'admin' : 'user',
        adminRole: mockDb.getAdminRole(headerUserId),
        isSuspended: profile.status === 'suspended',
        freeQuotaUsed: profile.free_quota_used,
      };
    }
  }

  return null;
}

export function checkAdminAccess(
  user: AuthUser | null,
  allowedRoles?: AdminRole[],
  req?: NextRequest
): { ok: boolean; reason?: string } {
  if (!user) {
    return { ok: false, reason: 'not_authenticated' };
  }

  if (user.role !== 'admin' || !user.adminRole) {
    return { ok: false, reason: 'forbidden' };
  }

  if (allowedRoles && allowedRoles.length > 0) {
    if (
      user.adminRole !== 'super_admin' &&
      !allowedRoles.includes(user.adminRole)
    ) {
      return { ok: false, reason: 'forbidden' };
    }
  }

  if (req) {
    const twoFactorCode = req.headers.get('x-admin-2fa');
    const validPins = ['123456', '246810', '888999'];
    if (twoFactorCode && !validPins.includes(twoFactorCode.trim())) {
      return { ok: false, reason: 'invalid_2fa' };
    }
  }

  return { ok: true };
}
