// src/app/api/invitations/[id]/route.ts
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
import { UpdateInvitationPayload } from '@/types/api';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser(req);
  if (!user) return apiUnauthorized();

  const { id } = await params;
  const inv = mockDb.getInvitationById(id);
  if (!inv) return apiNotFound('Undangan tidak ditemukan.');

  if (inv.user_id !== user.id && user.role !== 'admin') {
    return apiForbidden('Anda tidak memiliki izin melihat undangan ini.');
  }

  return apiSuccess(inv);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser(req);
  if (!user) return apiUnauthorized();

  const { id } = await params;

  try {
    const body: UpdateInvitationPayload = await req.json();
    const res = mockDb.updateDraft(user.id, id, body);

    if (!res.ok) {
      if (res.error === 'invitation_suspended') {
        return apiError('Undangan ditangguhkan dan tidak dapat diedit.', 'invitation_suspended', 403);
      }
      if (res.error === 'slug_locked') {
        return apiError('Slug tidak dapat diubah setelah undangan dipublikasikan.', 'slug_locked', 400);
      }
      if (res.error === 'template_locked') {
        return apiError('Template tidak dapat diubah setelah undangan dipublikasikan.', 'template_locked', 400);
      }
      if (res.error === 'slug_taken') {
        return apiError('Slug telah digunakan, pilih slug lain.', 'slug_taken', 400);
      }
      return apiError(res.error || 'Gagal memperbarui draf.', 'bad_request');
    }

    return apiSuccess(res.invitation, 'Perubahan draf berhasil disimpan.');
  } catch {
    return apiError('Format data permintaan tidak valid.', 'bad_request');
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser(req);
  if (!user) return apiUnauthorized();

  const { id } = await params;
  const res = mockDb.deleteInvitation(user.id, id, user.role === 'admin');

  if (!res.ok) {
    return apiNotFound('Undangan tidak ditemukan atau bukan milik Anda.');
  }

  return apiSuccess(null, 'Undangan dan data terkait berhasil dihapus.');
}
