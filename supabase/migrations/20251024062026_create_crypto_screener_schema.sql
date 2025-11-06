/*
  # AI Crypto Screener Database Schema

  ## Overview
  Complete database schema for AI-powered cryptocurrency screener with subscription management,
  alerts, AI analysis history, whale tracking, and community integrations.

  ## New Tables

  ### 1. profiles
  - `id` (uuid, primary key, references auth.users)
  - `email` (text)
  - `full_name` (text)
  - `avatar_url` (text)
  - `subscription_tier` (text) - free, pro, premium
  - `stripe_customer_id` (text)
  - `stripe_subscription_id` (text)
  - `subscription_status` (text) - active, canceled, past_due, trialing
  - `subscription_current_period_end` (timestamptz)
  - `discord_id` (text)
  - `discord_username` (text)
  - `telegram_id` (text)
  - `telegram_username` (text)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 2. tokens_cache
  - `id` (uuid, primary key)
  - `coin_id` (text, unique) - CoinGecko ID
  - `symbol` (text)
  - `name` (text)
  - `current_price` (numeric)
  - `market_cap` (numeric)
  - `total_volume` (numeric)
  - `price_change_24h` (numeric)
  - `price_change_percentage_24h` (numeric)
  - `market_cap_rank` (integer)
  - `image_url` (text)
  - `last_updated` (timestamptz)
  - `created_at` (timestamptz)

  ### 3. ai_analysis
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `coin_id` (text)
  - `symbol` (text)
  - `analysis_type` (text) - quick, deep, risk
  - `sentiment` (text) - bullish, bearish, neutral
  - `verdict` (text)
  - `full_analysis` (jsonb)
  - `market_data_snapshot` (jsonb)
  - `created_at` (timestamptz)

  ### 4. alerts
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `coin_id` (text)
  - `symbol` (text)
  - `alert_type` (text) - price_above, price_below, whale, sentiment_change
  - `target_value` (numeric)
  - `is_active` (boolean)
  - `notification_channels` (text[]) - telegram, email
  - `last_triggered_at` (timestamptz)
  - `trigger_count` (integer)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 5. whale_events
  - `id` (uuid, primary key)
  - `blockchain` (text) - ethereum, bsc
  - `transaction_hash` (text, unique)
  - `coin_symbol` (text)
  - `from_address` (text)
  - `to_address` (text)
  - `amount` (numeric)
  - `usd_value` (numeric)
  - `timestamp` (timestamptz)
  - `wallet_label` (text)
  - `created_at` (timestamptz)

  ### 6. api_usage
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `endpoint` (text)
  - `api_service` (text) - openai, coingecko, etherscan
  - `cost_units` (integer)
  - `created_at` (timestamptz)

  ## Security
  - Enable RLS on all tables
  - Add policies for authenticated users to access their own data
  - Add policies for subscription-tier-based access control
  - Public read access for tokens_cache and whale_events
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  full_name text,
  avatar_url text,
  subscription_tier text DEFAULT 'free' NOT NULL,
  stripe_customer_id text,
  stripe_subscription_id text,
  subscription_status text DEFAULT 'active',
  subscription_current_period_end timestamptz,
  discord_id text,
  discord_username text,
  telegram_id text,
  telegram_username text,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create tokens_cache table
CREATE TABLE IF NOT EXISTS tokens_cache (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coin_id text UNIQUE NOT NULL,
  symbol text NOT NULL,
  name text NOT NULL,
  current_price numeric,
  market_cap numeric,
  total_volume numeric,
  price_change_24h numeric,
  price_change_percentage_24h numeric,
  market_cap_rank integer,
  image_url text,
  last_updated timestamptz DEFAULT now() NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create ai_analysis table
CREATE TABLE IF NOT EXISTS ai_analysis (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  coin_id text NOT NULL,
  symbol text NOT NULL,
  analysis_type text DEFAULT 'quick' NOT NULL,
  sentiment text,
  verdict text,
  full_analysis jsonb,
  market_data_snapshot jsonb,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create alerts table
CREATE TABLE IF NOT EXISTS alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  coin_id text NOT NULL,
  symbol text NOT NULL,
  alert_type text NOT NULL,
  target_value numeric,
  is_active boolean DEFAULT true NOT NULL,
  notification_channels text[] DEFAULT ARRAY['telegram']::text[],
  last_triggered_at timestamptz,
  trigger_count integer DEFAULT 0 NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create whale_events table
CREATE TABLE IF NOT EXISTS whale_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  blockchain text NOT NULL,
  transaction_hash text UNIQUE NOT NULL,
  coin_symbol text NOT NULL,
  from_address text NOT NULL,
  to_address text NOT NULL,
  amount numeric NOT NULL,
  usd_value numeric NOT NULL,
  timestamp timestamptz NOT NULL,
  wallet_label text,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create api_usage table
CREATE TABLE IF NOT EXISTS api_usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  endpoint text NOT NULL,
  api_service text NOT NULL,
  cost_units integer DEFAULT 1 NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_tokens_cache_coin_id ON tokens_cache(coin_id);
CREATE INDEX IF NOT EXISTS idx_tokens_cache_last_updated ON tokens_cache(last_updated);
CREATE INDEX IF NOT EXISTS idx_ai_analysis_user_id ON ai_analysis(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_analysis_coin_id ON ai_analysis(coin_id);
CREATE INDEX IF NOT EXISTS idx_ai_analysis_created_at ON ai_analysis(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_user_id ON alerts(user_id);
CREATE INDEX IF NOT EXISTS idx_alerts_is_active ON alerts(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_whale_events_coin_symbol ON whale_events(coin_symbol);
CREATE INDEX IF NOT EXISTS idx_whale_events_timestamp ON whale_events(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_api_usage_user_id ON api_usage(user_id);
CREATE INDEX IF NOT EXISTS idx_api_usage_created_at ON api_usage(created_at DESC);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE tokens_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_analysis ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE whale_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_usage ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Tokens cache policies (public read)
CREATE POLICY "Anyone can view tokens cache"
  ON tokens_cache FOR SELECT
  TO authenticated
  USING (true);

-- AI analysis policies
CREATE POLICY "Users can view own AI analysis"
  ON ai_analysis FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create AI analysis"
  ON ai_analysis FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own AI analysis"
  ON ai_analysis FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Alerts policies
CREATE POLICY "Users can view own alerts"
  ON alerts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own alerts"
  ON alerts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own alerts"
  ON alerts FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own alerts"
  ON alerts FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Whale events policies (public read)
CREATE POLICY "Anyone can view whale events"
  ON whale_events FOR SELECT
  TO authenticated
  USING (true);

-- API usage policies
CREATE POLICY "Users can view own API usage"
  ON api_usage FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert API usage"
  ON api_usage FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create function to automatically create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
DROP TRIGGER IF EXISTS set_updated_at ON profiles;
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at ON alerts;
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON alerts
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();