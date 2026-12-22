// src/app/api/admin/refunds/[id]/route.ts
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

  const access = checkAdminAccess(user, ['super_admin', 'finance'], req);
  if (!access.ok) return apiForbidden(access.reason);

  const { id } = await params;

  try {
    const body = await req.json();
    if (body.approve === undefined || typeof body.approve !== 'boolean') {
      return apiError('Parameter persetujuan (approve) wajib berupa boolean.', 'bad_request');
    }

    const res = mockDb.decideRefund(id, body.approve, user.id);
    if (!res.ok) {
      if (res.error === 'insufficient_coins') {
        return apiError(
          res.message || 'Koin sudah terpakai dan tidak mencukupi untuk refund.',
          'insufficient_coins',
          400
        );
      }
      return apiError(res.error || 'Gagal memproses keputusan refund.', 'bad_request');
    }

    return apiSuccess(
      { status: res.status },
      body.approve
        ? 'Refund berhasil disetujui, koin dikurangi dari dompet pengguna.'
        : 'Refund telah ditolak.'
    );
  } catch {
    return apiError('Format data permintaan tidak valid.', 'bad_request');
  }
}
