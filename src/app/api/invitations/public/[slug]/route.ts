// src/app/api/invitations/public/[slug]/route.ts
import { NextRequest } from 'next/server';
import { mockDb } from '@/lib/server/mock-db';
import { apiSuccess, apiNotFound } from '@/lib/server/api-response';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const publicData = mockDb.getPublicInvitation(slug);

  if (!publicData) {
    return apiNotFound('Undangan tidak ditemukan atau belum dipublikasikan.');
  }

  return apiSuccess(publicData);
}
