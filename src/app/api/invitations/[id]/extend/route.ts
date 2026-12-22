// src/app/api/invitations/[id]/extend/route.ts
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
    return apiForbidden('Anda tidak memiliki izin memperpanjang undangan ini.');
  }

  let requestId = `req-${Date.now()}`;
  try {
    const body = await req.json();
    if (body.requestId) requestId = body.requestId;
  } catch {
    // optional body
  }

  const res = mockDb.extendInvitation(id, requestId);

  if (!res.ok) {
    if (res.error === 'insufficient_coins') {
      return apiError('Saldo koin tidak mencukupi untuk memperpanjang masa aktif.', 'insufficient_coins', 402);
    }
    return apiError(res.error || 'Gagal memperpanjang undangan.', 'bad_request');
  }

  return apiSuccess(res.invitation, 'Masa aktif undangan berhasil diperpanjang!');
}
