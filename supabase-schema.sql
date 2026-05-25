-- PostCraft AI — Supabase Database Schema
-- Run this in: Supabase Dashboard → SQL Editor → New Query → Run

-- ─── USERS TABLE ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  name TEXT,
  plan TEXT NOT NULL DEFAULT 'free', -- 'free' | 'pro' | 'agency'
  post_count INTEGER NOT NULL DEFAULT 0,
  last_reset TIMESTAMPTZ DEFAULT NOW(),
  stripe_customer_id TEXT UNIQUE,
  subscription_id TEXT,
  subscription_status TEXT DEFAULT 'inactive', -- 'active' | 'past_due' | 'cancelled' | 'inactive'
  plan_updated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── POSTS TABLE ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  platforms JSONB DEFAULT '[]',
  language TEXT DEFAULT 'Dutch',
  tone TEXT DEFAULT 'professional',
  topic TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── INDEXES ──────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS posts_user_id_idx ON public.posts(user_id);
CREATE INDEX IF NOT EXISTS posts_created_at_idx ON public.posts(created_at DESC);
CREATE INDEX IF NOT EXISTS users_email_idx ON public.users(email);
CREATE INDEX IF NOT EXISTS users_stripe_customer_idx ON public.users(stripe_customer_id);

-- ─── ROW LEVEL SECURITY ───────────────────────────────────────────────────────
-- Enable RLS (users can only see their own data)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;

-- Users can read/update their own profile
CREATE POLICY "users_own_profile" ON public.users
  FOR ALL USING (auth.uid() = id);

-- Users can read/insert their own posts
CREATE POLICY "users_own_posts" ON public.posts
  FOR ALL USING (auth.uid() = user_id);

-- Service role bypasses RLS (for webhook updates)
-- This is automatic for the service_role key

-- ─── AUTO-UPDATE updated_at ───────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ─── DONE ─────────────────────────────────────────────────────────────────────
-- You should now see 'users' and 'posts' tables in your Table Editor.
