// src/app/api/invitations/[id]/rsvp/route.ts
import { NextRequest } from 'next/server';
import { mockDb } from '@/lib/server/mock-db';
import { apiSuccess, apiError, apiNotFound } from '@/lib/server/api-response';
import { checkRateLimit, getClientIp } from '@/lib/server/rate-limit';
import { CreateRsvpPayload } from '@/types/api';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const ip = getClientIp(req);
  const rl = checkRateLimit(`rsvp:${id}:${ip}`, 10, 60_000);
  if (!rl.ok) {
    return apiError(
      `Terlalu banyak pengiriman RSVP. Coba lagi dalam ${rl.retryAfterSeconds} detik.`,
      'rate_limited',
      429
    );
  }

  const inv = mockDb.getInvitationById(id);
  if (!inv) {
    return apiNotFound('Undangan tidak ditemukan.');
  }

  try {
    const body: CreateRsvpPayload = await req.json();
    if (!body.name || !body.name.trim()) {
      return apiError('Nama lengkap wajib diisi.', 'bad_request');
    }

    const validStatuses = ['attending', 'not_attending', 'maybe'];
    if (!validStatuses.includes(body.status)) {
      return apiError('Status kehadiran tidak valid.', 'bad_request');
    }

    const res = mockDb.submitRsvp(
      id,
      body.name,
      body.status,
      body.guestCount || 1
    );

    if (!res.ok) {
      return apiError(res.error || 'Gagal menyimpan RSVP.', 'bad_request');
    }

    return apiSuccess(
      res.rsvp,
      res.action === 'updated'
        ? 'Konfirmasi kehadiran Anda telah diperbarui.'
        : 'Konfirmasi kehadiran Anda telah tercatat.'
    );
  } catch {
    return apiError('Format data permintaan tidak valid.', 'bad_request');
  }
}
