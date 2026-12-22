// src/app/api/categories/route.ts
import { mockDb } from '@/lib/server/mock-db';
import { apiSuccess } from '@/lib/server/api-response';

export async function GET() {
  const categories = mockDb.getCategories();
  return apiSuccess(categories);
}
