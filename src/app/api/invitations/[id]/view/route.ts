// src/app/api/invitations/[id]/view/route.ts
import { NextRequest } from 'next/server';
import { mockDb } from '@/lib/server/mock-db';
import { apiSuccess, apiNotFound } from '@/lib/server/api-response';

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const inv = mockDb.getInvitationById(id);
  if (!inv) {
    return apiNotFound('Undangan tidak ditemukan.');
  }

  const views = mockDb.recordView(id);
  return apiSuccess({ views });
}
