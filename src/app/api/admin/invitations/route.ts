// src/app/api/admin/invitations/route.ts
import { NextRequest } from 'next/server';
import { getAuthUser, checkAdminAccess } from '@/lib/server/auth';
import { mockDb } from '@/lib/server/mock-db';
import { apiSuccess, apiForbidden, apiUnauthorized } from '@/lib/server/api-response';

export async function GET(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) return apiUnauthorized();

  const access = checkAdminAccess(user, ['super_admin', 'operations'], req);
  if (!access.ok) return apiForbidden(access.reason);

  const invitations = Array.from(
    (mockDb as unknown as { invitations: Map<string, unknown> }).invitations.values()
  );

  return apiSuccess(invitations);
}
