// src/app/api/orders/[id]/simulate/route.ts
import { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/server/auth';
import { mockDb } from '@/lib/server/mock-db';
import {
  apiSuccess,
  apiError,
  apiNotFound,
  apiUnauthorized,
  apiForbidden,
} from '@/lib/server/api-response';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // Block payment simulation in production unless explicitly opted in for sandbox testing (H02)
  const allowSimulation =
    process.env.NODE_ENV !== 'production' ||
    process.env.ENABLE_PAYMENT_SIMULATOR === 'true';
  if (!allowSimulation) {
    return apiForbidden(
      'Endpoint simulasi pembayaran tidak tersedia di lingkungan production.'
    );
  }

  const user = await getAuthUser(req);
  if (!user) return apiUnauthorized();

  const { id } = await params;
  const allOrders = (mockDb as unknown as { orders: Map<string, { user_id: string }> }).orders;
  const order = allOrders.get(id);

  if (!order) return apiNotFound('Pesanan tidak ditemukan.');
  if (order.user_id !== user.id && user.role !== 'admin') {
    return apiForbidden('Anda tidak memiliki izin memproses pesanan ini.');
  }

  const res = mockDb.processPaidOrder(id, 'qris-simulation');
  if (!res.ok) {
    return apiError(res.error || 'Gagal memproses simulasi pembayaran.', 'bad_request');
  }

  return apiSuccess(res.order, 'Pembayaran berhasil dikonfirmasi dan koin telah masuk ke saldo.');
}
