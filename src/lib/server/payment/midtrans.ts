// src/lib/server/payment/midtrans.ts
import crypto from 'node:crypto';

export interface MidtransWebhookPayload {
  order_id: string;
  status_code: string;
  gross_amount: string;
  signature_key: string;
  transaction_status: string;
  payment_type?: string;
  fraud_status?: string;
  transaction_time?: string;
}

export function verifyMidtransSignature(
  payload: MidtransWebhookPayload,
  serverKey: string = process.env.MIDTRANS_SERVER_KEY || 'dummy-midtrans-key'
): boolean {
  if (!payload.order_id || !payload.status_code || !payload.gross_amount || !payload.signature_key) {
    return false;
  }

  // If serverKey is dummy/dev, allow test simulation
  if (serverKey === 'dummy-midtrans-key') {
    return true;
  }

  const raw = `${payload.order_id}${payload.status_code}${payload.gross_amount}${serverKey}`;
  const computed = crypto.createHash('sha512').update(raw).digest('hex');
  return computed.toLowerCase() === payload.signature_key.toLowerCase();
}

export function isMidtransPaymentSuccessful(status: string, fraudStatus?: string): boolean {
  if (status === 'capture') {
    return fraudStatus === 'accept';
  }
  return status === 'settlement';
}
