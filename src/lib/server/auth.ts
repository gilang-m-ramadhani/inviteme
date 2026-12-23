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
  mfaVerified: boolean;
}

const MFA_MAX_AGE_SECONDS = 60 * 60 * 12; // 12 hours

function isMfaTimestampFresh(mfaVerifiedAt?: number): boolean {
  if (!mfaVerifiedAt) return false;
  const now = Math.floor(Date.now() / 1000);
  return now - mfaVerifiedAt <= MFA_MAX_AGE_SECONDS;
}

function hasSupabaseAal2(jwt: string): boolean {
  try {
    const parts = jwt.split('.');
    if (parts.length !== 3) return false;
    const payload = JSON.parse(
      Buffer.from(parts[1], 'base64url').toString('utf8')
    ) as { aal?: string };
    return payload.aal === 'aal2';
  } catch {
    return false;
  }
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
            mfaVerified: hasSupabaseAal2(token),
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
      mfaVerified: isMfaTimestampFresh(session.mfaVerifiedAt),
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
        mfaVerified: true,
      };
    }
  }

  return null;
}

export function checkAdminAccess(
  user: AuthUser | null,
  allowedRoles?: AdminRole[],
  _req?: NextRequest
): { ok: boolean; reason?: string } {
  if (!user) {
    return { ok: false, reason: 'not_authenticated' };
  }

  if (user.isSuspended) {
    return { ok: false, reason: 'account_suspended' };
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

  // Super Admin can access all admin routes directly without 2FA; other admin sub-roles require server-verified MFA
  if (user.adminRole !== 'super_admin' && !user.mfaVerified) {
    return { ok: false, reason: 'mfa_required' };
  }

  return { ok: true };
}
