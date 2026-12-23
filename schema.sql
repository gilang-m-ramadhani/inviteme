-- ==============================================================================
-- SCHEMA.SQL v1.0
-- Platform Undangan Digital (inviteme)
-- Target: Supabase (PostgreSQL 15+)
-- Selaras dengan DATABASE.md v1.0 dan PRD v1.0
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. CUSTOM ENUMS
DO $$ BEGIN
    CREATE TYPE admin_role AS ENUM ('super_admin', 'operations', 'finance', 'support', 'content_manager');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE account_status AS ENUM ('active', 'suspended');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE template_tier AS ENUM ('free', 'premium', 'premium_plus');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE invitation_status AS ENUM ('draft', 'published', 'ended', 'archived', 'suspended');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE invitation_paid_with AS ENUM ('free_quota', 'coins', 'free_quota_and_coins');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE order_status AS ENUM ('pending', 'paid', 'failed', 'expired', 'refunded');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE ledger_type AS ENUM ('purchase', 'spend', 'refund', 'admin_adjust', 'bonus');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE rsvp_status AS ENUM ('attending', 'not_attending', 'maybe');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE asset_type AS ENUM ('photo', 'music', 'video', 'other');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE report_status AS ENUM ('new', 'reviewed', 'actioned', 'rejected');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE refund_status AS ENUM ('requested', 'approved', 'rejected', 'processed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE adjustment_status AS ENUM ('pending', 'approved', 'rejected', 'applied');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE voucher_type AS ENUM ('percent_discount', 'fixed_discount', 'bonus_coins');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 3. TABLES

-- 3.1 app_settings
CREATE TABLE IF NOT EXISTS app_settings (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    description TEXT,
    is_public BOOLEAN DEFAULT FALSE,
    updated_by UUID,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3.2 profiles
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY,
    email TEXT,
    full_name TEXT,
    phone TEXT,
    avatar_url TEXT,
    status account_status DEFAULT 'active' NOT NULL,
    suspended_reason TEXT,
    suspended_at TIMESTAMPTZ,
    free_quota_used INT DEFAULT 0 NOT NULL CHECK (free_quota_used >= 0),
    signup_ip_hash TEXT,
    device_hash TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 3.3 coin_wallets
CREATE TABLE IF NOT EXISTS coin_wallets (
    user_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
    balance INT DEFAULT 0 NOT NULL CHECK (balance >= 0),
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 3.4 admin_users
CREATE TABLE IF NOT EXISTS admin_users (
    user_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
    role admin_role NOT NULL,
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    two_factor_enabled BOOLEAN DEFAULT FALSE NOT NULL,
    last_login_at TIMESTAMPTZ,
    created_by UUID REFERENCES profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 3.5 categories
CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    sort_order INT DEFAULT 0 NOT NULL,
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 3.6 templates
CREATE TABLE IF NOT EXISTS templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    tier template_tier DEFAULT 'free' NOT NULL,
    coin_cost INT DEFAULT 0 NOT NULL,
    component_key TEXT UNIQUE NOT NULL,
    config_schema JSONB DEFAULT '{}'::jsonb NOT NULL,
    default_data JSONB DEFAULT '{}'::jsonb NOT NULL,
    preview_image_url TEXT,
    demo_url TEXT,
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    is_featured BOOLEAN DEFAULT FALSE NOT NULL,
    badge TEXT,
    sort_order INT DEFAULT 0 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    CONSTRAINT chk_template_tier_cost CHECK (
        (tier = 'free' AND coin_cost = 0) OR
        (tier <> 'free' AND coin_cost > 0)
    )
);

-- 3.7 template_categories
CREATE TABLE IF NOT EXISTS template_categories (
    template_id UUID NOT NULL REFERENCES templates(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    PRIMARY KEY (template_id, category_id)
);

-- 3.8 music_library
CREATE TABLE IF NOT EXISTS music_library (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    artist TEXT NOT NULL,
    storage_path TEXT,
    url TEXT NOT NULL,
    duration_seconds INT DEFAULT 0,
    license_note TEXT,
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 3.9 reserved_slugs
CREATE TABLE IF NOT EXISTS reserved_slugs (
    slug TEXT PRIMARY KEY
);

-- 3.10 invitations
CREATE TABLE IF NOT EXISTS invitations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
    template_id UUID NOT NULL REFERENCES templates(id) ON DELETE RESTRICT,
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    slug TEXT UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND LENGTH(slug) BETWEEN 3 AND 60),
    title TEXT NOT NULL,
    event_date TIMESTAMPTZ,
    data JSONB DEFAULT '{}'::jsonb NOT NULL,
    cover_image_url TEXT,
    language TEXT DEFAULT 'id' NOT NULL,
    status invitation_status DEFAULT 'draft' NOT NULL,
    paid_with invitation_paid_with,
    coins_spent INT DEFAULT 0 NOT NULL,
    published_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    ended_at TIMESTAMPTZ,
    archived_at TIMESTAMPTZ,
    suspended_at TIMESTAMPTZ,
    suspended_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 3.11 invitation_assets
CREATE TABLE IF NOT EXISTS invitation_assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invitation_id UUID NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
    type asset_type DEFAULT 'photo' NOT NULL,
    storage_path TEXT,
    url TEXT NOT NULL,
    mime_type TEXT,
    size_bytes BIGINT DEFAULT 0,
    sort_order INT DEFAULT 0 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 3.12 guests
CREATE TABLE IF NOT EXISTS guests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invitation_id UUID NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    phone TEXT,
    code TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    CONSTRAINT uq_guest_code_per_invitation UNIQUE (invitation_id, code)
);

-- 3.13 rsvps
CREATE TABLE IF NOT EXISTS rsvps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invitation_id UUID NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
    guest_id UUID REFERENCES guests(id) ON DELETE SET NULL,
    name TEXT NOT NULL CHECK (LENGTH(name) BETWEEN 1 AND 100),
    status rsvp_status NOT NULL,
    guest_count INT DEFAULT 1 NOT NULL CHECK (guest_count BETWEEN 0 AND 20),
    ip_hash TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 3.14 wishes
CREATE TABLE IF NOT EXISTS wishes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invitation_id UUID NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
    guest_id UUID REFERENCES guests(id) ON DELETE SET NULL,
    name TEXT NOT NULL CHECK (LENGTH(name) BETWEEN 1 AND 100),
    message TEXT NOT NULL CHECK (LENGTH(message) BETWEEN 1 AND 1000),
    is_visible BOOLEAN DEFAULT TRUE NOT NULL,
    ip_hash TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 3.15 invitation_view_stats
CREATE TABLE IF NOT EXISTS invitation_view_stats (
    invitation_id UUID NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
    day DATE NOT NULL DEFAULT CURRENT_DATE,
    views INT DEFAULT 1 NOT NULL,
    PRIMARY KEY (invitation_id, day)
);

-- 3.16 coin_packages
CREATE TABLE IF NOT EXISTS coin_packages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE,
    name TEXT NOT NULL,
    coins INT NOT NULL CHECK (coins > 0),
    price_idr INT NOT NULL CHECK (price_idr > 0),
    badge TEXT,
    sort_order INT DEFAULT 0 NOT NULL,
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 3.17 vouchers
CREATE TABLE IF NOT EXISTS vouchers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT UNIQUE NOT NULL,
    type voucher_type NOT NULL,
    value INT NOT NULL CHECK (value > 0),
    max_redemptions INT,
    per_user_limit INT DEFAULT 1 NOT NULL,
    starts_at TIMESTAMPTZ,
    ends_at TIMESTAMPTZ,
    applicable_packages UUID[],
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 3.18 orders
CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_code TEXT UNIQUE NOT NULL,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
    package_id UUID NOT NULL REFERENCES coin_packages(id) ON DELETE RESTRICT,
    coins INT NOT NULL,
    bonus_coins INT DEFAULT 0 NOT NULL,
    amount_idr INT NOT NULL,
    discount_idr INT DEFAULT 0 NOT NULL,
    total_idr INT NOT NULL,
    voucher_id UUID REFERENCES vouchers(id) ON DELETE SET NULL,
    status order_status DEFAULT 'pending' NOT NULL,
    gateway TEXT,
    gateway_ref TEXT,
    payment_method TEXT,
    payment_url TEXT,
    expires_at TIMESTAMPTZ,
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    CONSTRAINT chk_order_total CHECK (total_idr = amount_idr - discount_idr)
);

-- 3.19 voucher_redemptions
CREATE TABLE IF NOT EXISTS voucher_redemptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    voucher_id UUID NOT NULL REFERENCES vouchers(id) ON DELETE RESTRICT,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    order_id UUID UNIQUE NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 3.20 payment_events
CREATE TABLE IF NOT EXISTS payment_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
    gateway TEXT NOT NULL,
    event_id TEXT NOT NULL,
    payload JSONB NOT NULL,
    signature_valid BOOLEAN DEFAULT FALSE NOT NULL,
    processed BOOLEAN DEFAULT FALSE NOT NULL,
    processed_at TIMESTAMPTZ,
    error TEXT,
    received_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    CONSTRAINT uq_gateway_event UNIQUE (gateway, event_id)
);

-- 3.21 coin_ledger (APPEND-ONLY)
CREATE TABLE IF NOT EXISTS coin_ledger (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
    type ledger_type NOT NULL,
    amount INT NOT NULL CHECK (amount <> 0),
    balance_after INT NOT NULL CHECK (balance_after >= 0),
    idempotency_key TEXT UNIQUE NOT NULL,
    order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
    invitation_id UUID,
    note TEXT,
    created_by UUID,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    CONSTRAINT chk_ledger_signs CHECK (
        (type IN ('purchase', 'bonus') AND amount > 0) OR
        (type IN ('spend', 'refund') AND amount < 0) OR
        (type = 'admin_adjust')
    )
);

-- 3.22 refunds
CREATE TABLE IF NOT EXISTS refunds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE RESTRICT,
    amount_idr INT NOT NULL,
    coins INT NOT NULL,
    reason TEXT NOT NULL,
    status refund_status DEFAULT 'requested' NOT NULL,
    requested_by UUID NOT NULL REFERENCES profiles(id),
    approved_by UUID REFERENCES profiles(id),
    gateway_refund_ref TEXT,
    processed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 3.23 coin_adjustments
CREATE TABLE IF NOT EXISTS coin_adjustments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
    amount INT NOT NULL CHECK (amount <> 0),
    reason TEXT NOT NULL CHECK (LENGTH(reason) >= 5),
    status adjustment_status DEFAULT 'pending' NOT NULL,
    requested_by UUID NOT NULL REFERENCES profiles(id),
    approved_by UUID REFERENCES profiles(id),
    ledger_id BIGINT REFERENCES coin_ledger(id),
    note TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    decided_at TIMESTAMPTZ
);

-- 3.24 content_reports
CREATE TABLE IF NOT EXISTS content_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invitation_id UUID NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
    reporter_contact TEXT,
    reason TEXT NOT NULL CHECK (LENGTH(reason) BETWEEN 5 AND 1000),
    status report_status DEFAULT 'new' NOT NULL,
    handled_by UUID REFERENCES profiles(id),
    handled_at TIMESTAMPTZ,
    note TEXT,
    ip_hash TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 3.25 audit_logs (APPEND-ONLY)
CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    actor_id UUID,
    action TEXT NOT NULL,
    target_type TEXT NOT NULL,
    target_id TEXT NOT NULL,
    before JSONB,
    after JSONB,
    reason TEXT,
    ip INET,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 4. INDEXES
CREATE INDEX IF NOT EXISTS idx_invitations_slug ON invitations(slug);
CREATE INDEX IF NOT EXISTS idx_invitations_user_date ON invitations(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_invitations_expiry ON invitations(status, expires_at);
CREATE INDEX IF NOT EXISTS idx_coin_ledger_user ON coin_ledger(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status, created_at);
CREATE UNIQUE INDEX IF NOT EXISTS uq_orders_gateway ON orders(gateway, gateway_ref) WHERE gateway_ref IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_rsvps_invitation ON rsvps(invitation_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_wishes_invitation ON wishes(invitation_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_content_reports_status ON content_reports(status, created_at);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON audit_logs(actor_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_target ON audit_logs(target_type, target_id);

-- 5. TRIGGER FUNCTIONS

-- 5.1 Append-only enforcement
CREATE OR REPLACE FUNCTION prevent_mutation()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'Table % is append-only and does not allow UPDATE or DELETE.', TG_TABLE_NAME;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_coin_ledger_append_only ON coin_ledger;
CREATE TRIGGER trg_coin_ledger_append_only
BEFORE UPDATE OR DELETE ON coin_ledger
FOR EACH ROW EXECUTE FUNCTION prevent_mutation();

DROP TRIGGER IF EXISTS trg_audit_logs_append_only ON audit_logs;
CREATE TRIGGER trg_audit_logs_append_only
BEFORE UPDATE OR DELETE ON audit_logs
FOR EACH ROW EXECUTE FUNCTION prevent_mutation();

-- 5.2 Set updated_at automatically
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE OR REPLACE TRIGGER trg_templates_updated_at BEFORE UPDATE ON templates FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE OR REPLACE TRIGGER trg_invitations_updated_at BEFORE UPDATE ON invitations FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE OR REPLACE TRIGGER trg_coin_packages_updated_at BEFORE UPDATE ON coin_packages FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE OR REPLACE TRIGGER trg_orders_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE OR REPLACE TRIGGER trg_refunds_updated_at BEFORE UPDATE ON refunds FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE OR REPLACE TRIGGER trg_app_settings_updated_at BEFORE UPDATE ON app_settings FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 6. CORE LOGIC / RPC FUNCTIONS

-- Helper: Get setting integer
CREATE OR REPLACE FUNCTION get_setting_int(p_key TEXT, p_default INT)
RETURNS INT AS $$
DECLARE
    v_val JSONB;
BEGIN
    SELECT value INTO v_val FROM app_settings WHERE key = p_key;
    IF v_val IS NULL THEN
        RETURN p_default;
    END IF;
    RETURN (v_val#>>'{}')::INT;
EXCEPTION WHEN OTHERS THEN
    RETURN p_default;
END;
$$ LANGUAGE plpgsql STABLE;

-- Helper: Get setting boolean
CREATE OR REPLACE FUNCTION get_setting_bool(p_key TEXT, p_default BOOLEAN)
RETURNS BOOLEAN AS $$
DECLARE
    v_val JSONB;
BEGIN
    SELECT value INTO v_val FROM app_settings WHERE key = p_key;
    IF v_val IS NULL THEN
        RETURN p_default;
    END IF;
    RETURN (v_val#>>'{}')::BOOLEAN;
EXCEPTION WHEN OTHERS THEN
    RETURN p_default;
END;
$$ LANGUAGE plpgsql STABLE;

-- 6.1 Apply Coin Ledger (Atomically with Wallet Row Lock)
CREATE OR REPLACE FUNCTION apply_coin_ledger(
    p_user_id UUID,
    p_type ledger_type,
    p_amount INT,
    p_idempotency_key TEXT,
    p_order_id UUID DEFAULT NULL,
    p_invitation_id UUID DEFAULT NULL,
    p_note TEXT DEFAULT NULL,
    p_actor_id UUID DEFAULT NULL
)
RETURNS INT
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_current_balance INT;
    v_new_balance INT;
    v_existing_id BIGINT;
BEGIN
    -- Check idempotency
    SELECT id INTO v_existing_id FROM coin_ledger WHERE idempotency_key = p_idempotency_key;
    IF v_existing_id IS NOT NULL THEN
        SELECT balance INTO v_current_balance FROM coin_wallets WHERE user_id = p_user_id;
        RETURN v_current_balance;
    END IF;

    -- Lock wallet row
    SELECT balance INTO v_current_balance
    FROM coin_wallets
    WHERE user_id = p_user_id
    FOR UPDATE;

    IF v_current_balance IS NULL THEN
        RAISE EXCEPTION 'wallet_not_found';
    END IF;

    v_new_balance := v_current_balance + p_amount;
    IF v_new_balance < 0 THEN
        RAISE EXCEPTION 'insufficient_coins';
    END IF;

    -- Update wallet cache
    UPDATE coin_wallets
    SET balance = v_new_balance, updated_at = NOW()
    WHERE user_id = p_user_id;

    -- Insert ledger entry
    INSERT INTO coin_ledger (
        user_id, type, amount, balance_after, idempotency_key,
        order_id, invitation_id, note, created_by, created_at
    ) VALUES (
        p_user_id, p_type, p_amount, v_new_balance, p_idempotency_key,
        p_order_id, p_invitation_id, p_note, p_actor_id, NOW()
    );

    RETURN v_new_balance;
END;
$$ LANGUAGE plpgsql;

-- 6.2 Publish Invitation RPC
CREATE OR REPLACE FUNCTION publish_invitation(p_invitation_id UUID)
RETURNS JSONB
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_inv RECORD;
    v_tpl RECORD;
    v_user RECORD;
    v_free_quota_max INT;
    v_base_cost INT;
    v_surcharge INT;
    v_total_cost INT;
    v_paid_with invitation_paid_with;
    v_active_days INT;
    v_expiry TIMESTAMPTZ;
    v_idempotency TEXT;
    v_is_super_admin BOOLEAN := FALSE;
    v_jwt_role TEXT := current_setting('request.jwt.claim.role', true);
    v_jwt_sub TEXT := current_setting('request.jwt.claim.sub', true);
BEGIN
    -- Maintenance check
    IF get_setting_bool('maintenance_mode', FALSE) THEN
        RAISE EXCEPTION 'maintenance_mode';
    END IF;

    -- Fetch invitation
    SELECT * INTO v_inv FROM invitations WHERE id = p_invitation_id FOR UPDATE;
    IF v_inv IS NULL THEN
        RAISE EXCEPTION 'invitation_not_found';
    END IF;

    -- Ownership check when invoked via authenticated JWT (bypassed for service_role)
    IF COALESCE(v_jwt_role, '') <> 'service_role' AND v_jwt_sub IS NOT NULL AND v_inv.user_id::text <> v_jwt_sub THEN
        RAISE EXCEPTION 'forbidden';
    END IF;

    IF v_inv.status <> 'draft' THEN
        RAISE EXCEPTION 'invalid_status';
    END IF;

    IF v_inv.event_date IS NULL THEN
        RAISE EXCEPTION 'event_date_required';
    END IF;

    -- Fetch user profile
    SELECT * INTO v_user FROM profiles WHERE id = v_inv.user_id FOR UPDATE;
    IF v_user.status = 'suspended' THEN
        RAISE EXCEPTION 'account_suspended';
    END IF;

    -- Fetch template
    SELECT * INTO v_tpl FROM templates WHERE id = v_inv.template_id;
    IF NOT v_tpl.is_active THEN
        RAISE EXCEPTION 'template_unavailable';
    END IF;

    v_free_quota_max := get_setting_int('free_invitation_quota', 2);
    v_base_cost := get_setting_int('coin_cost_invitation', 5);
    v_surcharge := v_tpl.coin_cost;

    SELECT EXISTS (
        SELECT 1 FROM admin_users
        WHERE user_id = v_user.id AND role = 'super_admin' AND is_active = TRUE
    ) INTO v_is_super_admin;

    IF v_is_super_admin THEN
        v_total_cost := 0;
        v_paid_with := 'free_quota';
    ELSIF v_user.free_quota_used < v_free_quota_max THEN
        IF v_tpl.tier = 'free' THEN
            v_total_cost := 0;
            v_paid_with := 'free_quota';
        ELSE
            v_total_cost := v_surcharge;
            v_paid_with := 'free_quota_and_coins';
        END IF;
    ELSE
        IF v_tpl.tier = 'free' THEN
            v_total_cost := v_base_cost;
            v_paid_with := 'coins';
        ELSE
            v_total_cost := v_base_cost + v_surcharge;
            v_paid_with := 'coins';
        END IF;
    END IF;

    -- Deduct coins if required
    IF v_total_cost > 0 THEN
        v_idempotency := 'publish:' || v_inv.id::text;
        PERFORM apply_coin_ledger(
            v_user.id,
            'spend',
            -v_total_cost,
            v_idempotency,
            NULL,
            v_inv.id,
            'Publish undangan: ' || v_inv.title,
            v_user.id
        );
    END IF;

    -- Consume free quota if used (Super Admin has unlimited quota)
    IF NOT v_is_super_admin AND v_paid_with IN ('free_quota', 'free_quota_and_coins') THEN
        UPDATE profiles
        SET free_quota_used = free_quota_used + 1, updated_at = NOW()
        WHERE id = v_user.id;
    END IF;

    -- Calculate expiry: event_date + active_days
    v_active_days := get_setting_int('active_days_after_event', 30);
    v_expiry := v_inv.event_date + (v_active_days || ' days')::INTERVAL;

    -- Update invitation
    UPDATE invitations
    SET status = 'published',
        paid_with = v_paid_with,
        coins_spent = v_total_cost,
        published_at = NOW(),
        expires_at = v_expiry,
        updated_at = NOW()
    WHERE id = v_inv.id;

    RETURN jsonb_build_object(
        'ok', TRUE,
        'invitation_id', v_inv.id,
        'slug', v_inv.slug,
        'paid_with', v_paid_with,
        'coins_spent', v_total_cost,
        'expires_at', v_expiry
    );
END;
$$ LANGUAGE plpgsql;

-- 6.3 Extend Invitation RPC
CREATE OR REPLACE FUNCTION extend_invitation(p_invitation_id UUID, p_request_id UUID)
RETURNS JSONB
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_inv RECORD;
    v_cost INT;
    v_months INT;
    v_base_time TIMESTAMPTZ;
    v_next_expiry TIMESTAMPTZ;
    v_idempotency TEXT;
    v_is_super_admin BOOLEAN := FALSE;
    v_jwt_role TEXT := current_setting('request.jwt.claim.role', true);
    v_jwt_sub TEXT := current_setting('request.jwt.claim.sub', true);
BEGIN
    SELECT * INTO v_inv FROM invitations WHERE id = p_invitation_id FOR UPDATE;
    IF v_inv IS NULL THEN
        RAISE EXCEPTION 'invitation_not_found';
    END IF;

    -- Ownership check when invoked via authenticated JWT (bypassed for service_role)
    IF COALESCE(v_jwt_role, '') <> 'service_role' AND v_jwt_sub IS NOT NULL AND v_inv.user_id::text <> v_jwt_sub THEN
        RAISE EXCEPTION 'forbidden';
    END IF;

    v_cost := get_setting_int('coin_cost_extension', 2);
    v_months := get_setting_int('extension_months', 6);
    v_idempotency := 'extend:' || p_invitation_id::text || ':' || p_request_id::text;

    -- H06: Stop re-extending expiry when idempotency key already applied
    IF EXISTS (SELECT 1 FROM coin_ledger WHERE idempotency_key = v_idempotency) THEN
        RETURN jsonb_build_object(
            'ok', TRUE,
            'idempotent', TRUE,
            'invitation_id', v_inv.id,
            'expires_at', v_inv.expires_at,
            'coins_spent', 0
        );
    END IF;

    IF v_inv.status NOT IN ('published', 'ended') THEN
        RAISE EXCEPTION 'invalid_status';
    END IF;

    -- Deduct coins
    PERFORM apply_coin_ledger(
        v_inv.user_id,
        'spend',
        -v_cost,
        v_idempotency,
        NULL,
        v_inv.id,
        'Perpanjang masa aktif +' || v_months || ' bulan untuk ' || v_inv.title,
        v_inv.user_id
    );

    v_base_time := GREATEST(COALESCE(v_inv.expires_at, NOW()), NOW());
    v_next_expiry := v_base_time + (v_months || ' months')::INTERVAL;

    UPDATE invitations
    SET status = 'published',
        expires_at = v_next_expiry,
        coins_spent = coins_spent + v_cost,
        updated_at = NOW()
    WHERE id = v_inv.id;

    RETURN jsonb_build_object(
        'ok', TRUE,
        'invitation_id', v_inv.id,
        'expires_at', v_next_expiry,
        'coins_spent', v_cost
    );
END;
$$ LANGUAGE plpgsql;

-- 6.4 Process Paid Order (Webhook handler, Idempotent)
CREATE OR REPLACE FUNCTION process_paid_order(
    p_order_id UUID,
    p_payment_method TEXT DEFAULT 'qris',
    p_paid_at TIMESTAMPTZ DEFAULT NOW()
)
RETURNS JSONB
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_ord RECORD;
    v_purchase_key TEXT;
    v_bonus_key TEXT;
BEGIN
    SELECT * INTO v_ord FROM orders WHERE id = p_order_id FOR UPDATE;
    IF v_ord IS NULL THEN
        RAISE EXCEPTION 'order_not_found';
    END IF;

    IF v_ord.status = 'paid' THEN
        RETURN jsonb_build_object('ok', TRUE, 'message', 'already_paid');
    END IF;
    IF v_ord.status <> 'pending' THEN
        RAISE EXCEPTION 'invalid_order_status';
    END IF;

    v_purchase_key := 'purchase:' || v_ord.id::text;
    PERFORM apply_coin_ledger(
        v_ord.user_id,
        'purchase',
        v_ord.coins,
        v_purchase_key,
        v_ord.id,
        NULL,
        'Pembelian koin pesanan ' || v_ord.order_code,
        NULL
    );

    IF v_ord.bonus_coins > 0 THEN
        v_bonus_key := 'bonus:' || v_ord.id::text;
        PERFORM apply_coin_ledger(
            v_ord.user_id,
            'bonus',
            v_ord.bonus_coins,
            v_bonus_key,
            v_ord.id,
            NULL,
            'Bonus koin pesanan ' || v_ord.order_code,
            NULL
        );
    END IF;

    UPDATE orders
    SET status = 'paid',
        payment_method = COALESCE(payment_method, p_payment_method),
        paid_at = COALESCE(paid_at, p_paid_at),
        updated_at = NOW()
    WHERE id = v_ord.id;

    RETURN jsonb_build_object('ok', TRUE, 'order_id', v_ord.id, 'coins_credited', v_ord.coins + v_ord.bonus_coins);
END;
$$ LANGUAGE plpgsql;

-- 6.5 Expire Invitations & Orders (Scheduled Hourly)
CREATE OR REPLACE FUNCTION expire_invitations()
RETURNS JSONB
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_ended_count INT := 0;
    v_archived_count INT := 0;
    v_expired_orders INT := 0;
    v_archive_days INT;
BEGIN
    v_archive_days := get_setting_int('archive_after_days', 90);

    -- 1. published -> ended
    WITH updated AS (
        UPDATE invitations
        SET status = 'ended', ended_at = NOW(), updated_at = NOW()
        WHERE status = 'published' AND expires_at < NOW()
        RETURNING id
    )
    SELECT COUNT(*) INTO v_ended_count FROM updated;

    -- 2. ended -> archived
    WITH updated AS (
        UPDATE invitations
        SET status = 'archived', archived_at = NOW(), updated_at = NOW()
        WHERE status = 'ended' AND (ended_at + (v_archive_days || ' days')::INTERVAL) < NOW()
        RETURNING id
    )
    SELECT COUNT(*) INTO v_archived_count FROM updated;

    -- 3. pending orders -> expired
    WITH updated AS (
        UPDATE orders
        SET status = 'expired', updated_at = NOW()
        WHERE status = 'pending' AND expires_at < NOW()
        RETURNING id
    )
    SELECT COUNT(*) INTO v_expired_orders FROM updated;

    RETURN jsonb_build_object(
        'ended_invitations', v_ended_count,
        'archived_invitations', v_archived_count,
        'expired_orders', v_expired_orders
    );
END;
$$ LANGUAGE plpgsql;

-- 6.6 Explicit Least-Privilege Function ACLs (C04 Hardening)
REVOKE ALL ON FUNCTION apply_coin_ledger(UUID, ledger_type, INT, TEXT, UUID, UUID, TEXT, UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION publish_invitation(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION extend_invitation(UUID, UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION process_paid_order(UUID, TEXT, TIMESTAMPTZ) FROM PUBLIC;
REVOKE ALL ON FUNCTION expire_invitations() FROM PUBLIC;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        REVOKE ALL ON FUNCTION apply_coin_ledger(UUID, ledger_type, INT, TEXT, UUID, UUID, TEXT, UUID) FROM anon;
        REVOKE ALL ON FUNCTION publish_invitation(UUID) FROM anon;
        REVOKE ALL ON FUNCTION extend_invitation(UUID, UUID) FROM anon;
        REVOKE ALL ON FUNCTION process_paid_order(UUID, TEXT, TIMESTAMPTZ) FROM anon;
        REVOKE ALL ON FUNCTION expire_invitations() FROM anon;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
        REVOKE ALL ON FUNCTION apply_coin_ledger(UUID, ledger_type, INT, TEXT, UUID, UUID, TEXT, UUID) FROM authenticated;
        REVOKE ALL ON FUNCTION process_paid_order(UUID, TEXT, TIMESTAMPTZ) FROM authenticated;
        REVOKE ALL ON FUNCTION expire_invitations() FROM authenticated;
        GRANT EXECUTE ON FUNCTION publish_invitation(UUID) TO authenticated;
        GRANT EXECUTE ON FUNCTION extend_invitation(UUID, UUID) TO authenticated;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
        GRANT EXECUTE ON FUNCTION apply_coin_ledger(UUID, ledger_type, INT, TEXT, UUID, UUID, TEXT, UUID) TO service_role;
        GRANT EXECUTE ON FUNCTION publish_invitation(UUID) TO service_role;
        GRANT EXECUTE ON FUNCTION extend_invitation(UUID, UUID) TO service_role;
        GRANT EXECUTE ON FUNCTION process_paid_order(UUID, TEXT, TIMESTAMPTZ) TO service_role;
        GRANT EXECUTE ON FUNCTION expire_invitations() TO service_role;
    END IF;
END $$;

-- 7. VIEWS

CREATE OR REPLACE VIEW v_invitation_stats AS
SELECT
    i.id AS invitation_id,
    i.user_id,
    i.title,
    i.slug,
    i.status,
    COALESCE(SUM(v.views), 0)::INT AS total_views,
    COUNT(DISTINCT r.id)::INT AS total_rsvps,
    COALESCE(SUM(CASE WHEN r.status = 'attending' THEN r.guest_count ELSE 0 END), 0)::INT AS total_attending_pax,
    COUNT(DISTINCT w.id)::INT AS total_wishes
FROM invitations i
LEFT JOIN invitation_view_stats v ON v.invitation_id = i.id
LEFT JOIN rsvps r ON r.invitation_id = i.id
LEFT JOIN wishes w ON w.invitation_id = i.id AND w.is_visible = TRUE
GROUP BY i.id, i.user_id, i.title, i.slug, i.status;

CREATE OR REPLACE VIEW v_coin_reconciliation AS
SELECT
    w.user_id,
    p.email,
    w.balance AS cached_wallet_balance,
    COALESCE(SUM(l.amount), 0)::INT AS ledger_sum,
    (w.balance - COALESCE(SUM(l.amount), 0)::INT) AS discrepancy
FROM coin_wallets w
JOIN profiles p ON p.id = w.user_id
LEFT JOIN coin_ledger l ON l.user_id = w.user_id
GROUP BY w.user_id, p.email, w.balance
HAVING (w.balance - COALESCE(SUM(l.amount), 0)::INT) <> 0;

CREATE OR REPLACE VIEW v_orders_missing_credit AS
SELECT
    o.id AS order_id,
    o.order_code,
    o.user_id,
    o.coins,
    o.status,
    o.paid_at
FROM orders o
WHERE o.status = 'paid'
  AND NOT EXISTS (
      SELECT 1 FROM coin_ledger l
      WHERE l.idempotency_key = 'purchase:' || o.id::text
  );

-- 8. ROW LEVEL SECURITY (RLS) & AUTH BOOTSTRAP (H03)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE coin_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE template_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE music_library ENABLE ROW LEVEL SECURITY;
ALTER TABLE reserved_slugs ENABLE ROW LEVEL SECURITY;
ALTER TABLE invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE invitation_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE guests ENABLE ROW LEVEL SECURITY;
ALTER TABLE rsvps ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishes ENABLE ROW LEVEL SECURITY;
ALTER TABLE invitation_view_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE coin_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE vouchers ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE voucher_redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE coin_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE coin_adjustments ENABLE ROW LEVEL SECURITY;
ALTER TABLE refunds ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- 8.1 Public Read Policies
DROP POLICY IF EXISTS p_public_read_active_templates ON templates;
CREATE POLICY p_public_read_active_templates ON templates FOR SELECT USING (is_active = TRUE);

DROP POLICY IF EXISTS p_public_read_active_categories ON categories;
CREATE POLICY p_public_read_active_categories ON categories FOR SELECT USING (is_active = TRUE);

DROP POLICY IF EXISTS p_public_read_active_coin_packages ON coin_packages;
CREATE POLICY p_public_read_active_coin_packages ON coin_packages FOR SELECT USING (is_active = TRUE);

DROP POLICY IF EXISTS p_public_read_public_settings ON app_settings;
CREATE POLICY p_public_read_public_settings ON app_settings FOR SELECT USING (is_public = TRUE);

DROP POLICY IF EXISTS p_public_read_published_invitations ON invitations;
CREATE POLICY p_public_read_published_invitations ON invitations
    FOR SELECT USING (status IN ('published', 'ended'));

DROP POLICY IF EXISTS p_public_read_visible_wishes ON wishes;
CREATE POLICY p_public_read_visible_wishes ON wishes
    FOR SELECT USING (
        is_visible = TRUE
        AND EXISTS (
            SELECT 1 FROM invitations i
            WHERE i.id = wishes.invitation_id AND i.status IN ('published', 'ended')
        )
    );

DROP POLICY IF EXISTS p_public_insert_rsvps ON rsvps;
CREATE POLICY p_public_insert_rsvps ON rsvps
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM invitations i
            WHERE i.id = rsvps.invitation_id
              AND i.status = 'published'
              AND (i.expires_at IS NULL OR i.expires_at >= NOW())
        )
    );

DROP POLICY IF EXISTS p_public_insert_wishes ON wishes;
CREATE POLICY p_public_insert_wishes ON wishes
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM invitations i
            WHERE i.id = wishes.invitation_id
              AND i.status = 'published'
              AND (i.expires_at IS NULL OR i.expires_at >= NOW())
        )
    );

-- 8.2 Owner Policies (auth.uid() via JWT sub claim)
DROP POLICY IF EXISTS p_owner_profiles_select ON profiles;
CREATE POLICY p_owner_profiles_select ON profiles
    FOR SELECT USING (id::text = current_setting('request.jwt.claim.sub', true));

DROP POLICY IF EXISTS p_owner_profiles_update ON profiles;
CREATE POLICY p_owner_profiles_update ON profiles
    FOR UPDATE USING (id::text = current_setting('request.jwt.claim.sub', true));

DROP POLICY IF EXISTS p_owner_wallets_select ON coin_wallets;
CREATE POLICY p_owner_wallets_select ON coin_wallets
    FOR SELECT USING (user_id::text = current_setting('request.jwt.claim.sub', true));

DROP POLICY IF EXISTS p_owner_invitations_all ON invitations;
CREATE POLICY p_owner_invitations_all ON invitations
    FOR ALL USING (user_id::text = current_setting('request.jwt.claim.sub', true))
    WITH CHECK (user_id::text = current_setting('request.jwt.claim.sub', true));

DROP POLICY IF EXISTS p_owner_rsvps_select ON rsvps;
CREATE POLICY p_owner_rsvps_select ON rsvps
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM invitations i
            WHERE i.id = rsvps.invitation_id
              AND i.user_id::text = current_setting('request.jwt.claim.sub', true)
        )
    );

DROP POLICY IF EXISTS p_owner_orders_select ON orders;
CREATE POLICY p_owner_orders_select ON orders
    FOR SELECT USING (user_id::text = current_setting('request.jwt.claim.sub', true));

DROP POLICY IF EXISTS p_owner_ledger_select ON coin_ledger;
CREATE POLICY p_owner_ledger_select ON coin_ledger
    FOR SELECT USING (user_id::text = current_setting('request.jwt.claim.sub', true));

-- 8.3 Restrict Reconciliation Views to service_role
REVOKE ALL ON v_coin_reconciliation FROM PUBLIC;
REVOKE ALL ON v_orders_missing_credit FROM PUBLIC;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
        REVOKE ALL ON v_coin_reconciliation FROM anon;
        REVOKE ALL ON v_orders_missing_credit FROM anon;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
        REVOKE ALL ON v_coin_reconciliation FROM authenticated;
        REVOKE ALL ON v_orders_missing_credit FROM authenticated;
    END IF;
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
        GRANT SELECT ON v_coin_reconciliation TO service_role;
        GRANT SELECT ON v_orders_missing_credit TO service_role;
    END IF;
END $$;

-- 8.4 Auth User Bootstrap Trigger (provisions profiles + coin_wallets on signup)
CREATE OR REPLACE FUNCTION handle_new_auth_user()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, status, free_quota_used)
    VALUES (
        NEW.id,
        COALESCE(NEW.email, ''),
        COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(COALESCE(NEW.email, 'pengguna'), '@', 1)),
        'active',
        0
    )
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO public.coin_wallets (user_id, balance)
    VALUES (NEW.id, 0)
    ON CONFLICT (user_id) DO NOTHING;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

REVOKE ALL ON FUNCTION handle_new_auth_user() FROM PUBLIC;

DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'auth' AND table_name = 'users'
    ) THEN
        DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
        CREATE TRIGGER on_auth_user_created
            AFTER INSERT ON auth.users
            FOR EACH ROW EXECUTE FUNCTION handle_new_auth_user();
    END IF;
END $$;

-- 9. SEED DATA

INSERT INTO app_settings (key, value, description, is_public) VALUES
    ('free_invitation_quota', '2'::jsonb, 'Undangan gratis per akun seumur akun', true),
    ('coin_cost_invitation', '5'::jsonb, 'Koin per undangan setelah kuota gratis habis', true),
    ('coin_cost_premium_default', '5'::jsonb, 'Default tambahan koin template Premium', true),
    ('coin_cost_premium_plus_default', '10'::jsonb, 'Default tambahan koin template Premium Plus', true),
    ('coin_cost_extension', '2'::jsonb, 'Koin untuk perpanjangan masa aktif', true),
    ('extension_months', '6'::jsonb, 'Lama perpanjangan dalam bulan', true),
    ('active_days_after_event', '30'::jsonb, 'Masa aktif setelah tanggal acara (hari)', true),
    ('archive_after_days', '90'::jsonb, 'Arsipkan undangan ended setelah N hari', false),
    ('coin_adjust_approval_threshold', '5'::jsonb, 'Ambang persetujuan penyesuaian koin', false),
    ('allow_self_approval', 'true'::jsonb, 'Boleh menyetujui penyesuaian sendiri (admin tunggal)', false),
    ('refund_window_days', '7'::jsonb, 'Batas hari refund sejak pesanan dibayar', true),
    ('max_drafts_per_user', '10'::jsonb, 'Batas draf per pengguna', false),
    ('upload_max_photo_mb', '5'::jsonb, 'Ukuran maksimum foto (MB)', true),
    ('upload_max_photos', '20'::jsonb, 'Jumlah foto maksimum per undangan', true),
    ('order_expiry_minutes', '1440'::jsonb, 'Masa kedaluwarsa pesanan pending (menit)', false),
    ('maintenance_mode', 'false'::jsonb, 'Mode pemeliharaan sistem', true)
ON CONFLICT (key) DO NOTHING;

INSERT INTO categories (name, slug, sort_order, is_active) VALUES
    ('Pernikahan', 'pernikahan', 1, true),
    ('Ulang Tahun', 'ulang-tahun', 2, true),
    ('Khitan & Aqiqah', 'khitan-aqiqah', 3, true),
    ('Wisuda & Formal', 'wisuda-formal', 4, true),
    ('Kolega & Reuni', 'kolega-reuni', 5, true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO coin_packages (slug, name, coins, price_idr, badge, sort_order, is_active) VALUES
    ('starter', 'Starter', 5, 50000, NULL, 1, true),
    ('populer', 'Populer', 12, 99000, 'Populer', 2, true),
    ('hemat', 'Hemat', 25, 189000, 'Hemat', 3, true),
    ('pro-eo', 'Pro EO', 60, 399000, 'Terbaik', 4, true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO templates (name, slug, description, tier, coin_cost, component_key, is_active, is_featured, badge, sort_order) VALUES
    ('Daun Rimba Klasik', 'daun-rimba-klasik', 'Tipografi serif di atas kertas krem hangat dengan aksen garis daun pakis hutan.', 'free', 0, 'garden', true, true, 'Gratis', 1),
    ('Serat Kayu Jati', 'serat-kayu-jati', 'Nuansa nusantara hangat dengan ornamen batik geometris dan bingkai tradisional.', 'free', 0, 'nusantara', true, true, 'Gratis', 2),
    ('Linen Embun Pagi', 'linen-embun-pagi', 'Editorial bersih berlatar linen gading dengan fokus tipografi elegan.', 'free', 0, 'ivory', true, false, 'Gratis', 3),
    ('Kebun Ceria Anak', 'kebun-ceria-anak', 'Palet terakota bohemian hangat untuk perayaan ulang tahun dan keluarga.', 'free', 0, 'boho', true, false, 'Gratis', 4),
    ('Tasyakuran Aqiqah Sage', 'tasyakuran-aqiqah-sage', 'Desain teduh bernuansa biru laut lembut untuk aqiqah dan syukuran.', 'free', 0, 'ocean', true, false, 'Gratis', 5),
    ('Lembar Akademik Zaitun', 'lembar-akademik-zaitun', 'Minimalis monokrom modern untuk wisuda dan acara formal.', 'free', 0, 'mono', true, false, 'Gratis', 6),
    ('Temu Kolega Terakota', 'temu-kolega-terakota', 'Sentuhan sakura lembut dan terstruktur untuk temu kolega dan reuni.', 'free', 0, 'sakura', true, false, 'Gratis', 7),
    ('Zamrud Pusaka Nusantara', 'zamrud-pusaka-nusantara', 'Kemewahan zamrud dan aksen emas untuk resepsi pernikahan istimewa.', 'premium', 5, 'emerald', true, true, 'Premium', 8),
    ('Kanopi Atelier Botani', 'kanopi-atelier-botani', 'Floral merah muda lembut bergaya atelier untuk momen romantis dan perayaan.', 'premium', 5, 'fleur', true, true, 'Premium', 9),
    ('Solstis Kertas Artisan', 'solstis-kertas-artisan', 'Langit malam biru dongker dan ornamen celestial untuk undangan eksklusif.', 'premium_plus', 10, 'celestial', true, true, 'Premium Plus', 10)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO reserved_slugs (slug) VALUES
    ('admin'), ('api'), ('dashboard'), ('editor'), ('login'),
    ('register'), ('auth'), ('settings'), ('assets'), ('terms'),
    ('privacy'), ('help'), ('faq'), ('support'), ('contact')
ON CONFLICT DO NOTHING;
