// src/app/api/templates/route.ts
import { NextRequest } from 'next/server';
import { mockDb } from '@/lib/server/mock-db';
import { apiSuccess } from '@/lib/server/api-response';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category') || undefined;
  const tier = searchParams.get('tier') || undefined;

  const templates = mockDb.getTemplates(category, tier);
  return apiSuccess(templates);
}
