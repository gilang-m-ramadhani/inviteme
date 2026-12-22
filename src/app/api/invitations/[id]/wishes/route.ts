// src/app/api/invitations/[id]/wishes/route.ts
import { NextRequest } from 'next/server';
import { mockDb } from '@/lib/server/mock-db';
import { apiSuccess, apiError, apiNotFound } from '@/lib/server/api-response';
import { checkRateLimit, getClientIp } from '@/lib/server/rate-limit';
import { CreateWishPayload } from '@/types/api';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const inv = mockDb.getInvitationById(id);
  if (!inv) {
    return apiNotFound('Undangan tidak ditemukan.');
  }

  const publicData = mockDb.getPublicInvitation(inv.slug);
  return apiSuccess(publicData?.wishes || []);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const ip = getClientIp(req);
  const rl = checkRateLimit(`wish:${id}:${ip}`, 10, 60_000);
  if (!rl.ok) {
    return apiError(
      `Terlalu banyak pengiriman ucapan. Coba lagi dalam ${rl.retryAfterSeconds} detik.`,
      'rate_limited',
      429
    );
  }

  const inv = mockDb.getInvitationById(id);
  if (!inv) {
    return apiNotFound('Undangan tidak ditemukan.');
  }

  try {
    const body: CreateWishPayload = await req.json();
    if (!body.name || !body.name.trim()) {
      return apiError('Nama lengkap wajib diisi.', 'bad_request');
    }
    if (!body.message || !body.message.trim()) {
      return apiError('Pesan ucapan doa wajib diisi.', 'bad_request');
    }

    const res = mockDb.submitWish(id, body.name, body.message);
    if (!res.ok) {
      return apiError(res.error || 'Gagal mengirim ucapan.', 'bad_request');
    }

    return apiSuccess(res.wish, 'Ucapan doa Anda berhasil dikirim.');
  } catch {
    return apiError('Format data permintaan tidak valid.', 'bad_request');
  }
}
