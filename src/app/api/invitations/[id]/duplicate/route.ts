// src/app/api/invitations/[id]/duplicate/route.ts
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
    return apiForbidden('Anda tidak memiliki izin menduplikasi undangan ini.');
  }

  const res = mockDb.duplicateInvitation(user.id, id);
  if (!res.ok) {
    return apiError(res.error || 'Gagal menduplikasi undangan.', 'bad_request');
  }

  return apiSuccess(res.invitation, 'Undangan berhasil diduplikasi menjadi draf baru.', 201);
}
