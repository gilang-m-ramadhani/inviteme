// src/lib/server/auth.ts
import { NextRequest } from 'next/server';
import { getSupabaseClient, isSupabaseConfigured } from './supabase';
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
  // 1. If Supabase is configured, attempt reading session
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
            name: profile?.full_name || data.user.user_metadata?.full_name || 'Pengguna',
            role: profile ? (mockDb.isAdmin(data.user.id) ? 'admin' : 'user') : 'user',
            adminRole: mockDb.getAdminRole(data.user.id),
            isSuspended: profile?.status === 'suspended',
            freeQuotaUsed: profile?.free_quota_used ?? 0,
          };
        }
      }
    }
  }

  // 2. Fallback / Dev mode header (strictly disabled in production)
  if (process.env.NODE_ENV === 'production') {
    return null;
  }

  const headerUserId = req.headers.get('x-user-id') || 'usr-rina';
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
    // super_admin always has access
    if (user.adminRole !== 'super_admin' && !allowedRoles.includes(user.adminRole)) {
      return { ok: false, reason: 'forbidden' };
    }
  }

  // 2FA check (Mock / Header / PRD requirement)
  if (req) {
    const twoFactorCode = req.headers.get('x-admin-2fa');
    const validPins = ['123456', '246810', '888999'];
    // In demo environment, default to verified if header omitted or matches
    if (twoFactorCode && !validPins.includes(twoFactorCode.trim())) {
      return { ok: false, reason: 'invalid_2fa' };
    }
  }

  return { ok: true };
}
