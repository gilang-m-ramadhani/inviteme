// src/app/api/orders/route.ts
import { NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/server/auth';
import { mockDb } from '@/lib/server/mock-db';
import { apiSuccess, apiError, apiUnauthorized } from '@/lib/server/api-response';
import { CreateOrderPayload } from '@/types/api';

export async function GET(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) return apiUnauthorized();

  const orders = mockDb.getUserOrders(user.id);
  return apiSuccess(orders);
}

export async function POST(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) return apiUnauthorized();

  try {
    const body: CreateOrderPayload = await req.json();
    if (!body.packageId) {
      return apiError('Paket koin wajib dipilih.', 'bad_request');
    }

    const res = mockDb.createOrder(
      user.id,
      body.packageId,
      body.paymentMethod || 'qris',
      body.voucherCode
    );

    if (!res.ok) {
      if (res.error === 'maintenance_mode') {
        return apiError('Pembelian koin dinonaktifkan sementara karena pemeliharaan sistem.', 'maintenance_mode', 503);
      }
      return apiError(res.error || 'Gagal membuat pesanan.', 'bad_request');
    }

    return apiSuccess(res.order, 'Pesanan berhasil dibuat.', 201);
  } catch {
    return apiError('Format data permintaan tidak valid.', 'bad_request');
  }
}
