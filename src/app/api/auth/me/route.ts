// src/app/api/auth/me/route.ts
import { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/server/auth';
import { mockDb } from '@/lib/server/mock-db';
import { apiSuccess } from '@/lib/server/api-response';

export async function GET(req: NextRequest) {
  const authUser = await getAuthUser(req);
  if (!authUser) {
    return apiSuccess({ user: null, wallet: null });
  }

  const wallet = mockDb.getWallet(authUser.id);
  return apiSuccess({
    user: {
      id: authUser.id,
      email: authUser.email,
      name: authUser.name,
      role: authUser.role === 'admin' ? 'super_admin' : 'user',
      freeQuotaUsed: authUser.freeQuotaUsed,
      isSuspended: authUser.isSuspended,
    },
    wallet: {
      coinBalance: wallet.balance,
      freeQuotaUsed: authUser.freeQuotaUsed,
    },
  });
}
