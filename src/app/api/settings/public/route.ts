// src/app/api/settings/public/route.ts
import { NextResponse } from 'next/server';
import { mockDb } from '@/lib/server/mock-db';
import { apiSuccess } from '@/lib/server/api-response';

export async function GET() {
  const publicSettings = mockDb.getPublicSettings();
  return apiSuccess(publicSettings);
}
