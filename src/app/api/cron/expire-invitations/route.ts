// src/app/api/cron/expire-invitations/route.ts
// Hourly scheduled maintenance job
// Conforms to DATABASE.md Section 5.3 (expire_invitations)

import { NextRequest } from 'next/server';
import { mockDb } from '@/lib/server/mock-db';
import { apiSuccess, apiError, apiForbidden } from '@/lib/server/api-response';

export async function POST(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get('authorization');

  // Verify secret in production
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return apiForbidden('Akses cron job tidak sah.');
  }

  try {
    const result = mockDb.expireInvitations();
    return apiSuccess(result, 'Cron job ekspirasi undangan dan pesanan selesai.');
  } catch (err) {
    return apiError('Gagal menjalankan cron job.', 'internal_server_error', 500);
  }
}
