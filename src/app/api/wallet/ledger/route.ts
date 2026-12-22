// src/app/api/wallet/ledger/route.ts
import { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/server/auth';
import { mockDb } from '@/lib/server/mock-db';
import { apiSuccess, apiUnauthorized } from '@/lib/server/api-response';

export async function GET(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) return apiUnauthorized();

  const allLogs = (mockDb as unknown as { ledger: Array<{ id: number; user_id: string }> }).ledger || [];
  const userLedger = allLogs
    .filter((l) => l.user_id === user.id)
    .sort((a, b) => b.id - a.id);

  return apiSuccess(userLedger);
}
