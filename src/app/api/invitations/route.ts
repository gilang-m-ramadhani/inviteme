// src/app/api/invitations/route.ts
import { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/server/auth';
import { mockDb } from '@/lib/server/mock-db';
import { apiSuccess, apiError, apiUnauthorized } from '@/lib/server/api-response';
import { CreateDraftInvitationPayload } from '@/types/api';

export async function GET(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) {
    return apiUnauthorized();
  }

  const invitations = mockDb.getUserInvitations(user.id);
  return apiSuccess(invitations);
}

export async function POST(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) {
    return apiUnauthorized();
  }

  if (user.isSuspended) {
    return apiError('Akun Anda sedang ditangguhkan.', 'account_suspended', 403);
  }

  try {
    const body: CreateDraftInvitationPayload = await req.json();
    if (!body.templateId) {
      return apiError('Pilihan template wajib diisi.', 'bad_request');
    }
    if (!body.title || !body.title.trim()) {
      return apiError('Judul undangan wajib diisi.', 'bad_request');
    }

    const res = mockDb.createDraft(user.id, {
      templateId: body.templateId,
      categoryId: body.categoryId,
      title: body.title,
      slug: body.slug,
      eventDate: body.eventDate,
      data: body.data,
    });

    if (!res.ok) {
      if (res.error === 'draft_limit_reached') {
        return apiError('Batas maksimum draf per pengguna telah tercapai (10 draf).', 'draft_limit_reached', 400);
      }
      return apiError(res.error || 'Gagal membuat draf undangan.', 'bad_request');
    }

    return apiSuccess(res.invitation, 'Draft undangan berhasil dibuat.', 201);
  } catch {
    return apiError('Format data permintaan tidak valid.', 'bad_request');
  }
}
