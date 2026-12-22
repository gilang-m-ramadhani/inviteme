// src/app/api/admin/users/route.ts
import { NextRequest } from 'next/server';
import { getAuthUser, checkAdminAccess } from '@/lib/server/auth';
import { mockDb } from '@/lib/server/mock-db';
import { apiSuccess, apiForbidden, apiUnauthorized } from '@/lib/server/api-response';

export async function GET(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) return apiUnauthorized();

  const access = checkAdminAccess(user, ['super_admin', 'operations', 'support'], req);
  if (!access.ok) return apiForbidden(access.reason);

  const users = mockDb.getAllUsers();
  return apiSuccess(users);
}
