// src/types/database.ts
// TypeScript representation of Supabase PostgreSQL 15+ Schema
// Conforms to DATABASE.md and schema.sql

export type AdminRole = 'super_admin' | 'operations' | 'finance' | 'support' | 'content_manager';
export type AccountStatus = 'active' | 'suspended';
export type TemplateTier = 'free' | 'premium' | 'premium_plus';
export type InvitationStatus = 'draft' | 'published' | 'ended' | 'archived' | 'suspended';
export type InvitationPaidWith = 'free_quota' | 'coins' | 'free_quota_and_coins';
export type OrderStatus = 'pending' | 'paid' | 'failed' | 'expired' | 'refunded';
export type LedgerType = 'purchase' | 'spend' | 'refund' | 'admin_adjust' | 'bonus';
export type RsvpStatus = 'attending' | 'not_attending' | 'maybe';
export type AssetType = 'photo' | 'music' | 'video' | 'other';
export type ReportStatus = 'new' | 'reviewed' | 'actioned' | 'rejected';
export type RefundStatus = 'requested' | 'approved' | 'rejected' | 'processed';
export type AdjustmentStatus = 'pending' | 'approved' | 'rejected' | 'applied';
export type VoucherType = 'percent_discount' | 'fixed_discount' | 'bonus_coins';

export interface Database {
  public: {
    Tables: {
      app_settings: {
        Row: {
          key: string;
          value: unknown;
          description: string | null;
          is_public: boolean;
          updated_by: string | null;
          updated_at: string;
        };
        Insert: {
          key: string;
          value: unknown;
          description?: string | null;
          is_public?: boolean;
          updated_by?: string | null;
          updated_at?: string;
        };
        Update: {
          key?: string;
          value?: unknown;
          description?: string | null;
          is_public?: boolean;
          updated_by?: string | null;
          updated_at?: string;
        };
      };
      profiles: {
        Row: {
          id: string;
          email: string | null;
          full_name: string | null;
          phone: string | null;
          avatar_url: string | null;
          status: AccountStatus;
          suspended_reason: string | null;
          suspended_at: string | null;
          free_quota_used: number;
          signup_ip_hash: string | null;
          device_hash: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          full_name?: string | null;
          phone?: string | null;
          avatar_url?: string | null;
          status?: AccountStatus;
          suspended_reason?: string | null;
          suspended_at?: string | null;
          free_quota_used?: number;
          signup_ip_hash?: string | null;
          device_hash?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string | null;
          full_name?: string | null;
          phone?: string | null;
          avatar_url?: string | null;
          status?: AccountStatus;
          suspended_reason?: string | null;
          suspended_at?: string | null;
          free_quota_used?: number;
          signup_ip_hash?: string | null;
          device_hash?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      coin_wallets: {
        Row: {
          user_id: string;
          balance: number;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          balance?: number;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          balance?: number;
          updated_at?: string;
        };
      };
      admin_users: {
        Row: {
          user_id: string;
          role: AdminRole;
          is_active: boolean;
          two_factor_enabled: boolean;
          last_login_at: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          user_id: string;
          role: AdminRole;
          is_active?: boolean;
          two_factor_enabled?: boolean;
          last_login_at?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          user_id?: string;
          role?: AdminRole;
          is_active?: boolean;
          two_factor_enabled?: boolean;
          last_login_at?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
      };
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          sort_order: number;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
        };
      };
      templates: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          tier: TemplateTier;
          coin_cost: number;
          component_key: string;
          config_schema: Record<string, unknown>;
          default_data: Record<string, unknown>;
          preview_image_url: string | null;
          demo_url: string | null;
          is_active: boolean;
          is_featured: boolean;
          badge: string | null;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          tier?: TemplateTier;
          coin_cost?: number;
          component_key: string;
          config_schema?: Record<string, unknown>;
          default_data?: Record<string, unknown>;
          preview_image_url?: string | null;
          demo_url?: string | null;
          is_active?: boolean;
          is_featured?: boolean;
          badge?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          tier?: TemplateTier;
          coin_cost?: number;
          component_key?: string;
          config_schema?: Record<string, unknown>;
          default_data?: Record<string, unknown>;
          preview_image_url?: string | null;
          demo_url?: string | null;
          is_active?: boolean;
          is_featured?: boolean;
          badge?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      invitations: {
        Row: {
          id: string;
          user_id: string;
          template_id: string;
          category_id: string | null;
          slug: string;
          title: string;
          event_date: string | null;
          data: Record<string, unknown>;
          cover_image_url: string | null;
          language: string;
          status: InvitationStatus;
          paid_with: InvitationPaidWith | null;
          coins_spent: number;
          published_at: string | null;
          expires_at: string | null;
          ended_at: string | null;
          archived_at: string | null;
          suspended_at: string | null;
          suspended_reason: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          template_id: string;
          category_id?: string | null;
          slug: string;
          title: string;
          event_date?: string | null;
          data?: Record<string, unknown>;
          cover_image_url?: string | null;
          language?: string;
          status?: InvitationStatus;
          paid_with?: InvitationPaidWith | null;
          coins_spent?: number;
          published_at?: string | null;
          expires_at?: string | null;
          ended_at?: string | null;
          archived_at?: string | null;
          suspended_at?: string | null;
          suspended_reason?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          template_id?: string;
          category_id?: string | null;
          slug?: string;
          title?: string;
          event_date?: string | null;
          data?: Record<string, unknown>;
          cover_image_url?: string | null;
          language?: string;
          status?: InvitationStatus;
          paid_with?: InvitationPaidWith | null;
          coins_spent?: number;
          published_at?: string | null;
          expires_at?: string | null;
          ended_at?: string | null;
          archived_at?: string | null;
          suspended_at?: string | null;
          suspended_reason?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      rsvps: {
        Row: {
          id: string;
          invitation_id: string;
          guest_id: string | null;
          name: string;
          status: RsvpStatus;
          guest_count: number;
          ip_hash: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          invitation_id: string;
          guest_id?: string | null;
          name: string;
          status: RsvpStatus;
          guest_count?: number;
          ip_hash?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          invitation_id?: string;
          guest_id?: string | null;
          name?: string;
          status?: RsvpStatus;
          guest_count?: number;
          ip_hash?: string | null;
          created_at?: string;
        };
      };
      wishes: {
        Row: {
          id: string;
          invitation_id: string;
          guest_id: string | null;
          name: string;
          message: string;
          is_visible: boolean;
          ip_hash: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          invitation_id: string;
          guest_id?: string | null;
          name: string;
          message: string;
          is_visible?: boolean;
          ip_hash?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          invitation_id?: string;
          guest_id?: string | null;
          name?: string;
          message?: string;
          is_visible?: boolean;
          ip_hash?: string | null;
          created_at?: string;
        };
      };
      coin_packages: {
        Row: {
          id: string;
          name: string;
          coins: number;
          price_idr: number;
          badge: string | null;
          sort_order: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          coins: number;
          price_idr: number;
          badge?: string | null;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          coins?: number;
          price_idr?: number;
          badge?: string | null;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      orders: {
        Row: {
          id: string;
          order_code: string;
          user_id: string;
          package_id: string;
          coins: number;
          bonus_coins: number;
          amount_idr: number;
          discount_idr: number;
          total_idr: number;
          voucher_id: string | null;
          status: OrderStatus;
          gateway: string | null;
          gateway_ref: string | null;
          payment_method: string | null;
          payment_url: string | null;
          expires_at: string | null;
          paid_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_code: string;
          user_id: string;
          package_id: string;
          coins: number;
          bonus_coins?: number;
          amount_idr: number;
          discount_idr?: number;
          total_idr: number;
          voucher_id?: string | null;
          status?: OrderStatus;
          gateway?: string | null;
          gateway_ref?: string | null;
          payment_method?: string | null;
          payment_url?: string | null;
          expires_at?: string | null;
          paid_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          order_code?: string;
          user_id?: string;
          package_id?: string;
          coins?: number;
          bonus_coins?: number;
          amount_idr?: number;
          discount_idr?: number;
          total_idr?: number;
          voucher_id?: string | null;
          status?: OrderStatus;
          gateway?: string | null;
          gateway_ref?: string | null;
          payment_method?: string | null;
          payment_url?: string | null;
          expires_at?: string | null;
          paid_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      coin_ledger: {
        Row: {
          id: number;
          user_id: string;
          type: LedgerType;
          amount: number;
          balance_after: number;
          idempotency_key: string;
          order_id: string | null;
          invitation_id: string | null;
          note: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: number;
          user_id: string;
          type: LedgerType;
          amount: number;
          balance_after: number;
          idempotency_key: string;
          order_id?: string | null;
          invitation_id?: string | null;
          note?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: never; // Append-only
      };
      refunds: {
        Row: {
          id: string;
          order_id: string;
          amount_idr: number;
          coins: number;
          reason: string;
          status: RefundStatus;
          requested_by: string;
          approved_by: string | null;
          gateway_refund_ref: string | null;
          processed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          amount_idr: number;
          coins: number;
          reason: string;
          status?: RefundStatus;
          requested_by: string;
          approved_by?: string | null;
          gateway_refund_ref?: string | null;
          processed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          amount_idr?: number;
          coins?: number;
          reason?: string;
          status?: RefundStatus;
          requested_by?: string;
          approved_by?: string | null;
          gateway_refund_ref?: string | null;
          processed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      coin_adjustments: {
        Row: {
          id: string;
          user_id: string;
          amount: number;
          reason: string;
          status: AdjustmentStatus;
          requested_by: string;
          approved_by: string | null;
          ledger_id: number | null;
          note: string | null;
          created_at: string;
          decided_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          amount: number;
          reason: string;
          status?: AdjustmentStatus;
          requested_by: string;
          approved_by?: string | null;
          ledger_id?: number | null;
          note?: string | null;
          created_at?: string;
          decided_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          amount?: number;
          reason?: string;
          status?: AdjustmentStatus;
          requested_by?: string;
          approved_by?: string | null;
          ledger_id?: number | null;
          note?: string | null;
          created_at?: string;
          decided_at?: string | null;
        };
      };
      content_reports: {
        Row: {
          id: string;
          invitation_id: string;
          reporter_contact: string | null;
          reason: string;
          status: ReportStatus;
          handled_by: string | null;
          handled_at: string | null;
          note: string | null;
          ip_hash: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          invitation_id: string;
          reporter_contact?: string | null;
          reason: string;
          status?: ReportStatus;
          handled_by?: string | null;
          handled_at?: string | null;
          note?: string | null;
          ip_hash?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          invitation_id?: string;
          reporter_contact?: string | null;
          reason?: string;
          status?: ReportStatus;
          handled_by?: string | null;
          handled_at?: string | null;
          note?: string | null;
          ip_hash?: string | null;
          created_at?: string;
        };
      };
      audit_logs: {
        Row: {
          id: number;
          actor_id: string | null;
          action: string;
          target_type: string;
          target_id: string;
          before: unknown;
          after: unknown;
          reason: string | null;
          ip: string | null;
          created_at: string;
        };
        Insert: {
          id?: number;
          actor_id?: string | null;
          action: string;
          target_type: string;
          target_id: string;
          before?: unknown;
          after?: unknown;
          reason?: string | null;
          ip?: string | null;
          created_at?: string;
        };
        Update: never; // Append-only
      };
    };
    Views: {
      v_invitation_stats: {
        Row: {
          invitation_id: string;
          user_id: string;
          title: string;
          slug: string;
          status: InvitationStatus;
          total_views: number;
          total_rsvps: number;
          total_attending_pax: number;
          total_wishes: number;
        };
      };
      v_coin_reconciliation: {
        Row: {
          user_id: string;
          email: string | null;
          cached_wallet_balance: number;
          ledger_sum: number;
          discrepancy: number;
        };
      };
      v_orders_missing_credit: {
        Row: {
          order_id: string;
          order_code: string;
          user_id: string;
          coins: number;
          status: OrderStatus;
          paid_at: string | null;
        };
      };
    };
    Functions: {
      apply_coin_ledger: {
        Args: {
          p_user_id: string;
          p_type: LedgerType;
          p_amount: number;
          p_idempotency_key: string;
          p_order_id?: string | null;
          p_invitation_id?: string | null;
          p_note?: string | null;
          p_actor_id?: string | null;
        };
        Returns: number;
      };
      publish_invitation: {
        Args: {
          p_invitation_id: string;
        };
        Returns: {
          ok: boolean;
          invitation_id: string;
          slug: string;
          paid_with: InvitationPaidWith;
          coins_spent: number;
          expires_at: string;
        };
      };
      extend_invitation: {
        Args: {
          p_invitation_id: string;
          p_request_id: string;
        };
        Returns: {
          ok: boolean;
          invitation_id: string;
          expires_at: string;
          coins_spent: number;
        };
      };
      process_paid_order: {
        Args: {
          p_order_id: string;
          p_payment_method?: string;
          p_paid_at?: string;
        };
        Returns: {
          ok: boolean;
          order_id: string;
          coins_credited: number;
        };
      };
      expire_invitations: {
        Args: Record<string, never>;
        Returns: {
          ended_invitations: number;
          archived_invitations: number;
          expired_orders: number;
        };
      };
    };
  };
}
