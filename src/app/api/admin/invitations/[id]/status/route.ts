// src/app/api/admin/invitations/[id]/status/route.ts
import { NextRequest } from 'next/server';
import { getAuthUser, checkAdminAccess } from '@/lib/server/auth';
import { mockDb } from '@/lib/server/mock-db';
import {
  apiSuccess,
  apiError,
  apiForbidden,
  apiUnauthorized,
} from '@/lib/server/api-response';
import { AdminSetStatusPayload } from '@/types/api';
import { InvitationStatus } from '@/types/database';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser(req);
  if (!user) return apiUnauthorized();

  const access = checkAdminAccess(user, ['super_admin', 'operations'], req);
  if (!access.ok) return apiForbidden(access.reason);

  const { id } = await params;

  try {
    const body: AdminSetStatusPayload = await req.json();
    const validStatuses: InvitationStatus[] = ['draft', 'published', 'ended', 'archived', 'suspended'];
    if (!body.status || !validStatuses.includes(body.status as InvitationStatus)) {
      return apiError('Status undangan tidak valid.', 'bad_request');
    }
    if (!body.reason || body.reason.trim().length < 5) {
      return apiError('Alasan perubahan status wajib diisi minimal 5 karakter.', 'reason_required');
    }

    const res = mockDb.setInvitationStatus(id, body.status as InvitationStatus, body.reason, user.id);
    if (!res.ok) {
      return apiError(res.error || 'Gagal mengubah status undangan.', 'bad_request');
    }

    return apiSuccess(null, `Status undangan berhasil diubah menjadi ${body.status}.`);
  } catch {
    return apiError('Format data permintaan tidak valid.', 'bad_request');
  }
}
