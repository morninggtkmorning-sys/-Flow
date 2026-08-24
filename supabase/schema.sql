-- ============================================================================
-- School Flow - Enterprise Supabase PostgreSQL DDL & RLS Policies
-- File: schema.sql
-- Database: Supabase PostgreSQL (Project ID: gazougwkdizhtozjuaen)
-- ============================================================================

-- 1. Profiles Table (User Profiles & Roles)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    role TEXT CHECK (role IN ('super_admin', 'admin', 'manager', 'staff', 'user', 'viewer')) DEFAULT 'user',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS for Profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles viewable by authenticated users" 
ON public.profiles FOR SELECT 
USING (auth.role() = 'authenticated');

CREATE POLICY "Users can update own profile" 
ON public.profiles FOR UPDATE 
USING (auth.uid() = id);

-- Trigger to automatically create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url, role)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url',
    'user'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- 2. Schedules Table (Weekly Classes)
CREATE TABLE IF NOT EXISTS public.schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    subject_name TEXT NOT NULL,
    day_of_week INT2 NOT NULL CHECK (day_of_week BETWEEN 1 AND 7),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    location TEXT,
    color_code VARCHAR(7) DEFAULT '#3B82F6',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS for Schedules
ALTER TABLE public.schedules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own schedules" 
ON public.schedules FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own schedules" 
ON public.schedules FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own schedules" 
ON public.schedules FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own schedules" 
ON public.schedules FOR DELETE 
USING (auth.uid() = user_id);


-- 3. Homeworks Table (Tasks & Homework)
CREATE TABLE IF NOT EXISTS public.homeworks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    schedule_id UUID REFERENCES public.schedules(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    description TEXT,
    due_date TIMESTAMPTZ NOT NULL,
    status TEXT CHECK (status IN ('pending', 'completed')) DEFAULT 'pending',
    file_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS for Homeworks
ALTER TABLE public.homeworks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own homeworks" 
ON public.homeworks FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own homeworks" 
ON public.homeworks FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own homeworks" 
ON public.homeworks FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own homeworks" 
ON public.homeworks FOR DELETE 
USING (auth.uid() = user_id);


-- 4. Audit Logs Table (Activity & Security Logging)
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    details JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own audit logs" 
ON public.audit_logs FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert audit logs" 
ON public.audit_logs FOR INSERT 
WITH CHECK (auth.uid() = user_id);
