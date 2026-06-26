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
