-- Additive migration: School Verification Orders, Document Storage, and RLS Hardening
-- Safe to run on top of existing schema. Service-role backend bypasses RLS automatically.

CREATE TABLE IF NOT EXISTS public.school_verification_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference_code TEXT UNIQUE NOT NULL,

    -- Section 1: Package
    plan_tier TEXT NOT NULL CHECK (plan_tier IN ('micro', 'starter', 'growth', 'enterprise')),
    billing_cycle TEXT NOT NULL DEFAULT 'termly' CHECK (billing_cycle IN ('termly', 'annual')),
    student_range TEXT NOT NULL CHECK (student_range IN ('0-200', '201-500', '501-1000', '1001+')),

    -- Section 2: School details
    school_name TEXT NOT NULL,
    school_name_normalized TEXT NOT NULL,
    school_type TEXT NOT NULL CHECK (school_type IN ('Nursery', 'Primary', 'Secondary', 'Combined')),
    full_address TEXT NOT NULL,
    country TEXT NOT NULL DEFAULT 'Nigeria',
    state TEXT NOT NULL,
    lga TEXT NOT NULL,
    school_phone TEXT NOT NULL,
    school_phone_normalized TEXT NOT NULL,
    school_email TEXT NOT NULL,
    school_email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    website_or_social TEXT,
    cac_or_reg_number TEXT,

    -- Section 3: Proprietor or owner
    proprietor_name TEXT NOT NULL,
    proprietor_phone TEXT NOT NULL,
    proprietor_phone_normalized TEXT NOT NULL,
    applicant_role TEXT NOT NULL CHECK (applicant_role IN ('Proprietor', 'Principal', 'Administrator', 'Other')),
    other_role_explanation TEXT,
    proof_type TEXT NOT NULL CHECK (proof_type IN ('signboard_or_gate', 'school_letterhead', 'registration_certificate')),
    proof_file_path TEXT NOT NULL,
    proof_file_name TEXT NOT NULL,

    -- Section 4: Payment (collected AFTER manual approval)
    payer_name TEXT NOT NULL,
    payment_url TEXT,
    payment_reference TEXT,

    -- Section 5: Declarations
    declarations JSONB NOT NULL,

    -- Anti-abuse & manual review workflow
    status TEXT NOT NULL DEFAULT 'pending_verification'
        CHECK (status IN ('pending_verification', 'approved', 'on_hold', 'rejected', 'refunded')),
    is_duplicate_flagged BOOLEAN NOT NULL DEFAULT FALSE,
    duplicate_reason TEXT,
    checklist JSONB NOT NULL DEFAULT '{"staff_answered":false,"proprietor_matches":false,"document_matches":false,"payer_matches":false}'::jsonb,
    admin_notes TEXT,
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_svo_school_phone_norm
    ON public.school_verification_orders (school_phone_normalized);

CREATE INDEX IF NOT EXISTS idx_svo_school_name_norm
    ON public.school_verification_orders (school_name_normalized);

CREATE INDEX IF NOT EXISTS idx_svo_status_created
    ON public.school_verification_orders (status, created_at DESC);

-- Enable Row Level Security (RLS) on verification table AND existing tables.
-- With no permissive anon/authenticated policies, direct client-key reads/writes are blocked,
-- while our Next.js server routes using SUPABASE_SERVICE_ROLE_KEY continue working normally.
ALTER TABLE public.school_verification_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.processed_webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.provisioning_failures ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.email_failures ENABLE ROW LEVEL SECURITY;

-- Private storage bucket for school signboard, letterhead, and registration certificate uploads (4 MB max for Vercel compatibility)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'verification-documents',
    'verification-documents',
    FALSE,
    4194304,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE
SET file_size_limit = 4194304,
    public = FALSE,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
