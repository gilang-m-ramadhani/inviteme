// src/app/api/admin/reports/[id]/route.ts
import { NextRequest } from 'next/server';
import { getAuthUser, checkAdminAccess } from '@/lib/server/auth';
import { mockDb } from '@/lib/server/mock-db';
import {
  apiSuccess,
  apiError,
  apiForbidden,
  apiUnauthorized,
} from '@/lib/server/api-response';
import { AdminReviewReportPayload } from '@/types/api';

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
    const body: AdminReviewReportPayload = await req.json();
    const validStatuses = ['reviewed', 'actioned', 'rejected'];
    if (!body.status || !validStatuses.includes(body.status)) {
      return apiError('Status laporan tidak valid.', 'bad_request');
    }

    const res = mockDb.reviewReport(
      id,
      body.status,
      body.note || '',
      Boolean(body.suspendInvitation),
      user.id
    );

    if (!res.ok) {
      return apiError(res.error || 'Gagal memperbarui status laporan.', 'bad_request');
    }

    return apiSuccess(
      null,
      body.suspendInvitation
        ? 'Laporan ditangani dan undangan terkait telah ditangguhkan.'
        : 'Status peninjauan laporan berhasil disimpan.'
    );
  } catch {
    return apiError('Format data permintaan tidak valid.', 'bad_request');
  }
}
