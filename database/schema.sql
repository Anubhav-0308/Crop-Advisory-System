-- =============================================================================
-- AA Farmer (Cropvise) - PostgreSQL 18 Database Schema
-- Migrated from backend/supabase_schema.sql
-- =============================================================================

-- Function to automatically update updated_at timestamps on row modification
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. Users (replaces Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    phone TEXT NOT NULL UNIQUE,
    email TEXT UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'farmer' CHECK (role IN ('farmer', 'admin', 'agronomist')),
    is_active BOOLEAN NOT NULL DEFAULT true,
    avatar_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS users_phone_idx ON public.users(phone);
CREATE INDEX IF NOT EXISTS users_role_idx ON public.users(role);

DROP TRIGGER IF EXISTS trg_users_updated_at ON public.users;
CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON public.users
    FOR EACH ROW
    EXECUTE FUNCTION public.set_updated_at();

-- 2. Profiles (Farmer profiles linked to public.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL UNIQUE,
    email TEXT,
    role TEXT NOT NULL DEFAULT 'farmer',
    is_active BOOLEAN NOT NULL DEFAULT true,
    date_of_birth DATE,
    gender TEXT,
    state TEXT,
    district TEXT,
    village TEXT,
    land_size NUMERIC,
    soil_type TEXT,
    irrigation_type TEXT,
    primary_crop TEXT,
    avatar_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS profiles_user_id_idx ON public.profiles(user_id);

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.set_updated_at();

-- 3. Fields
CREATE TABLE IF NOT EXISTS public.fields (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    field_name TEXT NOT NULL,
    crop TEXT,
    acreage NUMERIC,
    soil_type TEXT,
    irrigation_type TEXT,
    latitude NUMERIC,
    longitude NUMERIC,
    planting_date DATE,
    status TEXT NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS fields_farmer_id_idx ON public.fields(farmer_id);

DROP TRIGGER IF EXISTS trg_fields_updated_at ON public.fields;
CREATE TRIGGER trg_fields_updated_at
    BEFORE UPDATE ON public.fields
    FOR EACH ROW
    EXECUTE FUNCTION public.set_updated_at();

-- 4. Schemes
CREATE TABLE IF NOT EXISTS public.schemes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    category TEXT,
    state TEXT, -- NULL for national schemes
    eligibility TEXT,
    benefits TEXT,
    documents_required TEXT,
    application_process TEXT,
    official_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    min_land_size NUMERIC,
    max_land_size NUMERIC,
    target_crop TEXT DEFAULT 'all',
    target_gender TEXT DEFAULT 'all',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS schemes_category_idx ON public.schemes(category);
CREATE INDEX IF NOT EXISTS schemes_state_idx ON public.schemes(state);

DROP TRIGGER IF EXISTS trg_schemes_updated_at ON public.schemes;
CREATE TRIGGER trg_schemes_updated_at
    BEFORE UPDATE ON public.schemes
    FOR EACH ROW
    EXECUTE FUNCTION public.set_updated_at();

-- 5. Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT,
    type TEXT NOT NULL DEFAULT 'info',
    is_read BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS notifications_farmer_created_idx
    ON public.notifications(farmer_id, created_at DESC);

-- 6. Market (Mandis, Commodities, and Prices)
CREATE TABLE IF NOT EXISTS public.mandis (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    state TEXT,
    district TEXT,
    latitude NUMERIC,
    longitude NUMERIC,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS mandis_name_state_district_idx
    ON public.mandis(name, COALESCE(state, ''), COALESCE(district, ''));

CREATE TABLE IF NOT EXISTS public.commodities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    category TEXT,
    unit TEXT NOT NULL DEFAULT 'quintal',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.mandi_prices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mandi_id UUID NOT NULL REFERENCES public.mandis(id) ON DELETE CASCADE,
    commodity_id UUID NOT NULL REFERENCES public.commodities(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    min_price NUMERIC NOT NULL,
    max_price NUMERIC NOT NULL,
    modal_price NUMERIC NOT NULL,
    unit TEXT NOT NULL DEFAULT 'quintal',
    source TEXT DEFAULT 'data.gov.in',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS mandi_prices_unique_idx
    ON public.mandi_prices(mandi_id, commodity_id, date);
CREATE INDEX IF NOT EXISTS mandi_prices_date_idx ON public.mandi_prices(date DESC);

DROP TRIGGER IF EXISTS trg_mandi_prices_updated_at ON public.mandi_prices;
CREATE TRIGGER trg_mandi_prices_updated_at
    BEFORE UPDATE ON public.mandi_prices
    FOR EACH ROW
    EXECUTE FUNCTION public.set_updated_at();

-- 7. Disease Analyses
CREATE TABLE IF NOT EXISTS public.disease_analyses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    field_id UUID REFERENCES public.fields(id) ON DELETE SET NULL,
    crop TEXT NOT NULL,
    predicted_disease TEXT,
    severity TEXT,
    symptoms TEXT,
    recommendation TEXT,
    confidence NUMERIC,
    image_url TEXT,
    status TEXT NOT NULL DEFAULT 'completed',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS disease_analyses_farmer_created_idx
    ON public.disease_analyses(farmer_id, created_at DESC);

-- 8. Fertilizer Recommendations
CREATE TABLE IF NOT EXISTS public.fertilizer_recommendations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    field_id UUID REFERENCES public.fields(id) ON DELETE SET NULL,
    crop TEXT NOT NULL,
    soil_type TEXT,
    growth_stage TEXT,
    n_recommended NUMERIC,
    p_recommended NUMERIC,
    k_recommended NUMERIC,
    soil_health_score NUMERIC,
    recommendation TEXT,
    status TEXT NOT NULL DEFAULT 'completed',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS fertilizer_recommendations_farmer_created_idx
    ON public.fertilizer_recommendations(farmer_id, created_at DESC);
