// src/app/api/templates/[id]/route.ts
import { NextRequest } from 'next/server';
import { mockDb } from '@/lib/server/mock-db';
import { apiSuccess, apiNotFound } from '@/lib/server/api-response';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const template = mockDb.getTemplateById(id);
  if (!template) {
    return apiNotFound('Template tidak ditemukan.');
  }
  return apiSuccess(template);
}
