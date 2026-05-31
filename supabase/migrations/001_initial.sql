-- Create initial migrations schema for TripMind platform

-- Ensure RLS is enforced cleanly on all entities
-- 1. Create Trips table
CREATE TABLE IF NOT EXISTS public.trips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  destination TEXT NOT NULL,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Create Preferences table (where a user has one set of stored defaults)
CREATE TABLE IF NOT EXISTS public.preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Optimize queries using indexes
CREATE INDEX IF NOT EXISTS trips_user_id_created_at_idx ON public.trips (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS preferences_user_id_idx ON public.preferences (user_id);

-- Enable Row Level Security (RLS) policies
ALTER TABLE public.trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.preferences ENABLE ROW LEVEL SECURITY;

-- 3. Row level policies for Trips
CREATE POLICY "Users can fully manage their own trips" 
ON public.trips 
FOR ALL 
TO authenticated 
USING (auth.uid() = user_id) 
WITH CHECK (auth.uid() = user_id);

-- 4. Row level policies for Preferences
CREATE POLICY "Users can fully manage their own preferences spec" 
ON public.preferences 
FOR ALL 
TO authenticated 
USING (auth.uid() = user_id) 
WITH CHECK (auth.uid() = user_id);
