-- Initial Schema for AssignAI Enterprise
-- Handles Users, OTPs, and Report Storage matching the custom JWT Auth flow.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==========================================
-- 1. USERS TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS public.users (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    name TEXT,
    plan_type TEXT DEFAULT 'FREE' CHECK (plan_type IN ('FREE', 'PRO', 'ENTERPRISE')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==========================================
-- 2. OTPS TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS public.otps (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    email TEXT NOT NULL,
    code TEXT NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index for fast OTP lookup by email
CREATE INDEX IF NOT EXISTS idx_otps_email ON public.otps(email);

-- ==========================================
-- 3. SAVED REPORTS TABLE
-- ==========================================
CREATE TABLE IF NOT EXISTS public.reports (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id TEXT NOT NULL, -- This is the user's email string in the current API
    assignment_title TEXT NOT NULL,
    subject TEXT,
    html_content TEXT,
    word_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index for fast report lookups by user email
CREATE INDEX IF NOT EXISTS idx_reports_user_id ON public.reports(user_id);

-- ==========================================
-- 4. ROW LEVEL SECURITY (RLS)
-- ==========================================

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.otps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- Note: In the current custom JWT architecture, API routes interact with Supabase using the 
-- Service Role Key (bypassing RLS) because the browser client (fetchSecure) handles the JWT verification. 
-- However, we provide secure default policies to prevent unauthorized anonymous access if the Anon key is exposed.

CREATE POLICY "Deny all public access to users" ON public.users FOR ALL USING (false);
CREATE POLICY "Deny all public access to otps" ON public.otps FOR ALL USING (false);
CREATE POLICY "Deny all public access to reports" ON public.reports FOR ALL USING (false);

-- ==========================================
-- 5. SYSTEM CONFIG TABLE (AI HYPERPARAMETERS)
-- ==========================================
CREATE TABLE IF NOT EXISTS public.system_config (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    key TEXT NOT NULL UNIQUE,
    value JSONB NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Seed default configuration
INSERT INTO public.system_config (key, value) VALUES (
    'ai_hyperparameters',
    '{"primary_text_engine": "meta/llama-3.1-70b-instruct", "vision_analysis_model": "nv-microsoft-kosmos-2", "global_temperature": 0.3, "smart_routing": true}'
) ON CONFLICT (key) DO NOTHING;

-- Enable RLS
ALTER TABLE public.system_config ENABLE ROW LEVEL SECURITY;

-- Deny public access, similar to other tables
CREATE POLICY "Deny all public access to system_config" ON public.system_config FOR ALL USING (false);
