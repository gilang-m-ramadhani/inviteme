// src/types/api.ts
// Standardized API response contracts and error codes

export interface ApiResponse<T = unknown> {
  ok: boolean;
  data?: T;
  error?: string;
  code?: string;
  message?: string;
}

export type ApiErrorCode =
  | 'not_authenticated'
  | 'unauthorized'
  | 'forbidden'
  | 'maintenance_mode'
  | 'invitation_not_found'
  | 'invalid_status'
  | 'event_date_required'
  | 'account_suspended'
  | 'template_unavailable'
  | 'insufficient_coins'
  | 'wallet_not_found'
  | 'order_not_found'
  | 'order_not_payable'
  | 'order_not_refundable'
  | 'slug_reserved'
  | 'slug_taken'
  | 'slug_locked'
  | 'draft_limit_reached'
  | 'invitation_suspended'
  | 'template_locked'
  | 'amount_must_not_be_zero'
  | 'reason_required'
  | 'invalid_value'
  | 'adjustment_not_found'
  | 'refund_not_found'
  | 'user_not_found'
  | 'self_approval_not_allowed'
  | 'refund_window_expired'
  | 'override_requires_super_admin'
  | 'bad_request'
  | 'rate_limited'
  | 'internal_server_error';

export interface CreateDraftInvitationPayload {
  templateId: string;
  categoryId?: string;
  title: string;
  slug?: string;
  eventDate?: string;
  data?: Record<string, unknown>;
}

export interface UpdateInvitationPayload {
  title?: string;
  slug?: string;
  eventDate?: string;
  templateId?: string;
  categoryId?: string;
  coverImageUrl?: string;
  data?: Record<string, unknown>;
}

export interface CreateRsvpPayload {
  name: string;
  status: 'attending' | 'not_attending' | 'maybe';
  guestCount?: number;
}

export interface CreateWishPayload {
  name: string;
  message: string;
}

export interface CreateContentReportPayload {
  reporterContact?: string;
  reason: string;
}

export interface CreateOrderPayload {
  packageId: string;
  paymentMethod?: string;
  voucherCode?: string;
}

export interface AdminAdjustCoinsPayload {
  amount: number;
  reason: string;
}

export interface AdminSetStatusPayload {
  status: string;
  reason: string;
}

export interface AdminReviewReportPayload {
  status: 'reviewed' | 'actioned' | 'rejected';
  note?: string;
  suspendInvitation?: boolean;
}
