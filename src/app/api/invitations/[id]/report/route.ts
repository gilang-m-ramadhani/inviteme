// src/app/api/invitations/[id]/report/route.ts
import { NextRequest } from 'next/server';
import { mockDb } from '@/lib/server/mock-db';
import { apiSuccess, apiError, apiNotFound } from '@/lib/server/api-response';
import { checkRateLimit, getClientIp } from '@/lib/server/rate-limit';
import { CreateContentReportPayload } from '@/types/api';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const ip = getClientIp(req);
  const rl = checkRateLimit(`report:${id}:${ip}`, 5, 60_000);
  if (!rl.ok) {
    return apiError(
      `Terlalu banyak pengiriman laporan. Coba lagi dalam ${rl.retryAfterSeconds} detik.`,
      'rate_limited',
      429
    );
  }

  const inv = mockDb.getInvitationById(id);
  if (!inv) {
    return apiNotFound('Undangan tidak ditemukan.');
  }

  try {
    const body: CreateContentReportPayload = await req.json();
    if (!body.reason || body.reason.trim().length < 5) {
      return apiError('Alasan laporan minimal 5 karakter.', 'bad_request');
    }

    const res = mockDb.submitReport(id, body.reason, body.reporterContact);
    if (!res.ok) {
      return apiError(res.error || 'Gagal mengirim laporan.', 'bad_request');
    }

    return apiSuccess(res.report, 'Laporan Anda telah diterima dan akan ditinjau oleh tim moderator.');
  } catch {
    return apiError('Format data permintaan tidak valid.', 'bad_request');
  }
}
