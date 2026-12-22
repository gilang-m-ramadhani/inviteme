// src/app/api/admin/orders/[id]/reprocess/route.ts
import { NextRequest } from 'next/server';
import { getAuthUser, checkAdminAccess } from '@/lib/server/auth';
import { mockDb } from '@/lib/server/mock-db';
import {
  apiSuccess,
  apiError,
  apiForbidden,
  apiUnauthorized,
} from '@/lib/server/api-response';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser(req);
  if (!user) return apiUnauthorized();

  const access = checkAdminAccess(user, ['super_admin', 'finance'], req);
  if (!access.ok) return apiForbidden(access.reason);

  const { id } = await params;
  const res = mockDb.processPaidOrder(id, 'admin-reprocess');

  if (!res.ok) {
    return apiError(res.error || 'Gagal memproses ulang pesanan.', 'bad_request');
  }

  return apiSuccess(res.order, 'Pesanan berhasil diproses ulang dan koin telah disinkronkan.');
}
