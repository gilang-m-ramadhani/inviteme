// src/app/api/admin/settings/route.ts
import { NextRequest } from 'next/server';
import { getAuthUser, checkAdminAccess } from '@/lib/server/auth';
import { mockDb } from '@/lib/server/mock-db';
import {
  apiSuccess,
  apiError,
  apiForbidden,
  apiUnauthorized,
} from '@/lib/server/api-response';

export async function GET(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) return apiUnauthorized();

  const access = checkAdminAccess(user, ['super_admin', 'operations', 'finance'], req);
  if (!access.ok) return apiForbidden(access.reason);

  const settings = mockDb.getAllSettings();
  return apiSuccess(settings);
}

export async function PUT(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) return apiUnauthorized();

  // Super Admin only for updating core app settings
  const access = checkAdminAccess(user, ['super_admin'], req);
  if (!access.ok) return apiForbidden(access.reason);

  try {
    const body: Record<string, unknown> = await req.json();
    if (!body || typeof body !== 'object') {
      return apiError('Data pengaturan tidak valid.', 'bad_request');
    }

    Object.entries(body).forEach(([k, v]) => {
      mockDb.updateSetting(k, v, user.id);
    });

    return apiSuccess(mockDb.getAllSettings(), 'Pengaturan sistem berhasil diperbarui.');
  } catch {
    return apiError('Format data permintaan tidak valid.', 'bad_request');
  }
}
