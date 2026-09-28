-- Supabase Schema for Cropvise

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Profiles (Farmer profiles linked to Auth)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL UNIQUE,
    email TEXT,
    role TEXT DEFAULT 'farmer',
    is_active BOOLEAN DEFAULT true,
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
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS profiles_user_id_idx ON public.profiles(user_id);

-- 2. Fields
CREATE TABLE IF NOT EXISTS public.fields (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farmer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    field_name TEXT NOT NULL,
    crop TEXT,
    acreage NUMERIC,
    soil_type TEXT,
    irrigation_type TEXT,
    latitude NUMERIC,
    longitude NUMERIC,
    planting_date DATE,
    status TEXT DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Schemes
CREATE TABLE IF NOT EXISTS public.schemes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    category TEXT,
    state TEXT, -- null for national
    eligibility TEXT,
    benefits TEXT,
    documents_required TEXT,
    application_process TEXT,
    official_url TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farmer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT,
    type TEXT,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Market (Mandis & Commodities)
CREATE TABLE IF NOT EXISTS public.mandis (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    state TEXT,
    district TEXT,
    latitude NUMERIC,
    longitude NUMERIC,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS mandis_name_state_district_idx ON public.mandis(name, state, district);

CREATE TABLE IF NOT EXISTS public.commodities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    category TEXT,
    unit TEXT DEFAULT 'quintal',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.mandi_prices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    mandi_id UUID REFERENCES public.mandis(id) ON DELETE CASCADE,
    commodity_id UUID REFERENCES public.commodities(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    min_price NUMERIC NOT NULL,
    max_price NUMERIC NOT NULL,
    modal_price NUMERIC NOT NULL,
    unit TEXT DEFAULT 'quintal',
    source TEXT DEFAULT 'data.gov.in',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS mandi_prices_unique_idx ON public.mandi_prices(mandi_id, commodity_id, date);

-- 6. AI History Tables (Future readiness)
CREATE TABLE IF NOT EXISTS public.disease_analyses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farmer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    crop TEXT NOT NULL,
    predicted_disease TEXT,
    severity TEXT,
    recommendation TEXT,
    confidence NUMERIC,
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.fertilizer_recommendations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farmer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    crop TEXT NOT NULL,
    n_recommended NUMERIC,
    p_recommended NUMERIC,
    k_recommended NUMERIC,
    soil_health_score NUMERIC,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Row Level Security (Optional: Backend uses service key, so these are just standard practices)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fields ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schemes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mandis ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commodities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mandi_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.disease_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fertilizer_recommendations ENABLE ROW LEVEL SECURITY;

-- Create policies (Optional: allowing all for now since backend service role bypasses RLS)
CREATE POLICY "Enable read access for all users" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON public.fields FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON public.schemes FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON public.mandis FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON public.commodities FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON public.mandi_prices FOR SELECT USING (true);
