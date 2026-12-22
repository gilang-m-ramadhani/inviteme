// src/app/api/admin/users/[id]/adjust-coins/route.ts
import { NextRequest } from 'next/server';
import { getAuthUser, checkAdminAccess } from '@/lib/server/auth';
import { mockDb } from '@/lib/server/mock-db';
import {
  apiSuccess,
  apiError,
  apiForbidden,
  apiUnauthorized,
} from '@/lib/server/api-response';
import { AdminAdjustCoinsPayload } from '@/types/api';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser(req);
  if (!user) return apiUnauthorized();

  const access = checkAdminAccess(user, ['super_admin', 'operations', 'finance', 'support'], req);
  if (!access.ok) return apiForbidden(access.reason);

  const { id } = await params;

  try {
    const body: AdminAdjustCoinsPayload = await req.json();
    if (!body.amount || body.amount === 0) {
      return apiError('Jumlah penyesuaian koin tidak boleh nol.', 'amount_must_not_be_zero');
    }
    if (!body.reason || body.reason.trim().length < 5) {
      return apiError('Alasan penyesuaian wajib diisi minimal 5 karakter.', 'reason_required');
    }

    const res = mockDb.adjustCoins(id, body.amount, body.reason, user.id);
    if (!res.ok) {
      return apiError(res.error || 'Gagal menyesuaikan koin.', 'bad_request');
    }

    return apiSuccess(
      { status: res.status, newBalance: res.newBalance },
      res.message || 'Penyesuaian koin berhasil diterapkan.'
    );
  } catch {
    return apiError('Format data permintaan tidak valid.', 'bad_request');
  }
}
