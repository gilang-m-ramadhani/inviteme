// src/app/api/admin/refunds/route.ts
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

  const access = checkAdminAccess(user, ['super_admin', 'finance', 'support'], req);
  if (!access.ok) return apiForbidden(access.reason);

  const refunds = mockDb.getAllRefunds();
  return apiSuccess(refunds);
}

export async function POST(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) return apiUnauthorized();

  const access = checkAdminAccess(user, ['super_admin', 'finance', 'support', 'operations'], req);
  if (!access.ok) return apiForbidden(access.reason);

  try {
    const body = await req.json();
    if (!body.orderId) {
      return apiError('ID pesanan wajib diisi.', 'bad_request');
    }
    if (!body.reason || body.reason.trim().length < 5) {
      return apiError('Alasan pengajuan refund wajib diisi minimal 5 karakter.', 'reason_required');
    }

    const res = mockDb.createRefund(body.orderId, body.reason, user.id);
    if (!res.ok) {
      if (res.error === 'order_not_refundable') {
        return apiError('Pesanan belum dibayar atau tidak memenuhi syarat untuk direfund.', 'order_not_refundable');
      }
      return apiError(res.error || 'Gagal mengajukan refund.', 'bad_request');
    }

    return apiSuccess(res.refund, 'Pengajuan refund berhasil dicatat.', 201);
  } catch {
    return apiError('Format data permintaan tidak valid.', 'bad_request');
  }
}
