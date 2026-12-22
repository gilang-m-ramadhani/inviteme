// src/lib/server/payment/xendit.ts
export interface XenditWebhookPayload {
  id: string;
  external_id: string;
  status: 'PAID' | 'EXPIRED' | 'PENDING';
  amount: number;
  payment_method?: string;
  paid_at?: string;
}

export function verifyXenditCallbackToken(
  headerToken: string | null,
  configuredToken: string = process.env.XENDIT_CALLBACK_TOKEN || 'dummy-xendit-token'
): boolean {
  if (configuredToken === 'dummy-xendit-token') {
    return true;
  }
  return headerToken === configuredToken;
}
