// src/app/api/webhooks/payment/route.ts
// Midtrans and Xendit Payment Webhook Receiver
// Conforms to DATABASE.md Section 4.4, 9.3 and PRD Section 5.4

import { NextRequest } from 'next/server';
import { mockDb } from '@/lib/server/mock-db';
import { apiSuccess, apiError } from '@/lib/server/api-response';
import {
  MidtransWebhookPayload,
  verifyMidtransSignature,
  isMidtransPaymentSuccessful,
} from '@/lib/server/payment/midtrans';
import {
  XenditWebhookPayload,
  verifyXenditCallbackToken,
} from '@/lib/server/payment/xendit';

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.json();

    // 1. Detect Gateway Type
    // A) Xendit webhook format
    if (rawBody.external_id && rawBody.status) {
      const xenditPayload = rawBody as XenditWebhookPayload;
      const callbackToken = req.headers.get('x-callback-token');

      if (!verifyXenditCallbackToken(callbackToken)) {
        return apiError('Token verifikasi Xendit tidak valid.', 'forbidden', 403);
      }

      if (xenditPayload.status === 'PAID') {
        const expectedAmount =
          typeof (rawBody as { amount?: number }).amount === 'number'
            ? (rawBody as { amount?: number }).amount
            : undefined;
        const res = mockDb.processPaidOrder(
          xenditPayload.external_id,
          xenditPayload.payment_method || 'xendit',
          xenditPayload.paid_at || new Date().toISOString(),
          expectedAmount
        );
        if (!res.ok) {
          return apiError(res.error || 'Rekonsiliasi pesanan gagal.', 'bad_request', 400);
        }
        return apiSuccess({ received: true, processed: res.ok, orderId: xenditPayload.external_id });
      }

      return apiSuccess({ received: true, status: xenditPayload.status });
    }

    // B) Midtrans webhook format
    const midtransPayload = rawBody as MidtransWebhookPayload;
    if (midtransPayload.order_id && midtransPayload.status_code) {
      const isValid = verifyMidtransSignature(midtransPayload);
      if (!isValid) {
        return apiError('Tanda tangan Midtrans tidak valid.', 'forbidden', 403);
      }

      const isPaid = isMidtransPaymentSuccessful(
        midtransPayload.transaction_status,
        midtransPayload.fraud_status
      );

      if (isPaid) {
        const parsedAmount = midtransPayload.gross_amount
          ? Math.round(Number(midtransPayload.gross_amount))
          : undefined;
        const res = mockDb.processPaidOrder(
          midtransPayload.order_id,
          midtransPayload.payment_type || 'midtrans',
          midtransPayload.transaction_time || new Date().toISOString(),
          Number.isFinite(parsedAmount) ? parsedAmount : undefined
        );
        if (!res.ok) {
          return apiError(res.error || 'Rekonsiliasi pesanan gagal.', 'bad_request', 400);
        }
        return apiSuccess({ received: true, processed: res.ok, orderId: midtransPayload.order_id });
      }

      return apiSuccess({ received: true, status: midtransPayload.transaction_status });
    }

    return apiError('Format webhook tidak dikenali.', 'bad_request', 400);
  } catch (err) {
    return apiError('Gagal memproses payload webhook.', 'bad_request', 400);
  }
}
