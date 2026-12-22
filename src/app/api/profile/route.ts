// src/app/api/profile/route.ts
import { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/server/auth';
import { mockDb } from '@/lib/server/mock-db';
import { apiSuccess, apiError, apiUnauthorized } from '@/lib/server/api-response';

export async function GET(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) return apiUnauthorized();

  const profile = await mockDb.getProfile(user.id);
  const balance = await mockDb.getWalletBalance(user.id);

  return apiSuccess({
    profile,
    coinBalance: balance,
    isAdmin: user.role === 'admin',
    adminRole: user.adminRole,
  });
}

export async function PATCH(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) return apiUnauthorized();

  try {
    const body = await req.json();
    const profile = await mockDb.getProfile(user.id);
    if (!profile) return apiUnauthorized();

    const updated = {
      ...profile,
      full_name: body.fullName !== undefined ? body.fullName : profile.full_name,
      phone: body.phone !== undefined ? body.phone : profile.phone,
      avatar_url: body.avatarUrl !== undefined ? body.avatarUrl : profile.avatar_url,
      updated_at: new Date().toISOString(),
    };

    (mockDb as unknown as { profiles: Map<string, unknown> }).profiles.set(user.id, updated);
    return apiSuccess(updated, 'Profil berhasil diperbarui.');
  } catch {
    return apiError('Format data permintaan tidak valid.', 'bad_request');
  }
}
