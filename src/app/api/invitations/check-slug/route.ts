// src/app/api/invitations/check-slug/route.ts
import { NextRequest } from 'next/server';
import { mockDb } from '@/lib/server/mock-db';
import { apiSuccess, apiError } from '@/lib/server/api-response';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get('slug');
  const excludeId = searchParams.get('excludeId') || undefined;

  if (!slug) {
    return apiError('Parameter slug wajib diisi.', 'bad_request');
  }

  const result = mockDb.checkSlug(slug, excludeId);
  return apiSuccess(result);
}
