// src/app/api/wallet/route.ts
import { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/server/auth';
import { mockDb } from '@/lib/server/mock-db';
import { apiSuccess, apiUnauthorized } from '@/lib/server/api-response';

export async function GET(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) return apiUnauthorized();

  const balance = await mockDb.getWalletBalance(user.id);
  const totalFreeQuota = mockDb.getSetting('defaultFreeQuota', 2);
  const freeQuotaRemaining = Math.max(0, totalFreeQuota - user.freeQuotaUsed);

  return apiSuccess({
    userId: user.id,
    coinBalance: balance,
    freeQuotaTotal: totalFreeQuota,
    freeQuotaUsed: user.freeQuotaUsed,
    freeQuotaRemaining,
  });
}
