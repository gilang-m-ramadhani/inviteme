// src/app/api/admin/users/[id]/quota/route.ts
import { NextRequest } from 'next/server';
import { getAuthUser, checkAdminAccess } from '@/lib/server/auth';
import { mockDb } from '@/lib/server/mock-db';
import {
  apiSuccess,
  apiError,
  apiForbidden,
  apiUnauthorized,
} from '@/lib/server/api-response';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser(req);
  if (!user) return apiUnauthorized();

  // Super Admin only
  const access = checkAdminAccess(user, ['super_admin'], req);
  if (!access.ok) return apiForbidden(access.reason);

  const { id } = await params;

  try {
    const body = await req.json();
    if (body.value === undefined || typeof body.value !== 'number' || body.value < 0) {
      return apiError('Nilai kuota terpakai harus berupa angka non-negatif.', 'invalid_value');
    }
    if (!body.reason || body.reason.trim().length < 5) {
      return apiError('Alasan perubahan kuota wajib diisi minimal 5 karakter.', 'reason_required');
    }

    const res = mockDb.setFreeQuotaUsed(id, body.value, body.reason, user.id);
    if (!res.ok) {
      return apiError(res.error || 'Gagal mengubah kuota gratis.', 'bad_request');
    }

    return apiSuccess(null, 'Nilai kuota gratis terpakai berhasil diperbarui.');
  } catch {
    return apiError('Format data permintaan tidak valid.', 'bad_request');
  }
}
