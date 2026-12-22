// src/app/api/invitations/[id]/publish/route.ts
import { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/server/auth';
import { mockDb } from '@/lib/server/mock-db';
import {
  apiSuccess,
  apiError,
  apiNotFound,
  apiUnauthorized,
  apiForbidden,
} from '@/lib/server/api-response';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser(req);
  if (!user) return apiUnauthorized();

  const { id } = await params;
  const inv = mockDb.getInvitationById(id);
  if (!inv) return apiNotFound('Undangan tidak ditemukan.');

  if (inv.user_id !== user.id && user.role !== 'admin') {
    return apiForbidden('Anda tidak memiliki izin mempublikasikan undangan ini.');
  }

  const res = mockDb.publishInvitation(id);

  if (!res.ok) {
    if (res.error === 'maintenance_mode') {
      return apiError('Sistem sedang dalam mode pemeliharaan.', 'maintenance_mode', 503);
    }
    if (res.error === 'insufficient_coins') {
      return apiError('Saldo koin Anda tidak mencukupi untuk mempublikasikan undangan ini.', 'insufficient_coins', 402);
    }
    if (res.error === 'event_date_required') {
      return apiError('Tanggal acara wajib diisi sebelum undangan dipublikasikan.', 'event_date_required', 400);
    }
    if (res.error === 'invalid_status') {
      return apiError('Undangan sudah dipublikasikan sebelumnya.', 'invalid_status', 400);
    }
    return apiError(res.error || 'Gagal mempublikasikan undangan.', 'bad_request');
  }

  return apiSuccess(res.invitation, 'Undangan berhasil dipublikasikan!');
}
