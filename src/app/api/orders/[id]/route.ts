// src/app/api/orders/[id]/route.ts
import { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/server/auth';
import { mockDb } from '@/lib/server/mock-db';
import {
  apiSuccess,
  apiNotFound,
  apiUnauthorized,
  apiForbidden,
} from '@/lib/server/api-response';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthUser(req);
  if (!user) return apiUnauthorized();

  const { id } = await params;
  const allOrders = (mockDb as unknown as { orders: Map<string, { user_id: string }> }).orders;
  const order = allOrders.get(id);

  if (!order) return apiNotFound('Pesanan tidak ditemukan.');
  if (order.user_id !== user.id && user.role !== 'admin') {
    return apiForbidden('Anda tidak memiliki izin melihat pesanan ini.');
  }

  return apiSuccess(order);
}
