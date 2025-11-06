export type SubscriptionTier = 'free' | 'pro' | 'premium';
export type SubscriptionStatus = 'active' | 'canceled' | 'past_due' | 'trialing';
export type AlertType = 'price_above' | 'price_below' | 'whale' | 'sentiment_change';
export type SentimentType = 'bullish' | 'bearish' | 'neutral';
export type AnalysisType = 'quick' | 'deep' | 'risk';
export type Blockchain = 'ethereum' | 'bsc';

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  subscription_tier: SubscriptionTier;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  subscription_status: SubscriptionStatus;
  subscription_current_period_end: string | null;
  discord_id: string | null;
  discord_username: string | null;
  telegram_id: string | null;
  telegram_username: string | null;
  created_at: string;
  updated_at: string;
}

export interface TokenCache {
  id: string;
  coin_id: string;
  symbol: string;
  name: string;
  current_price: number | null;
  market_cap: number | null;
  total_volume: number | null;
  price_change_24h: number | null;
  price_change_percentage_24h: number | null;
  market_cap_rank: number | null;
  image_url: string | null;
  last_updated: string;
  created_at: string;
}

export interface AIAnalysis {
  id: string;
  user_id: string | null;
  coin_id: string;
  symbol: string;
  analysis_type: AnalysisType;
  sentiment: SentimentType | null;
  verdict: string | null;
  full_analysis: any;
  market_data_snapshot: any;
  created_at: string;
}

export interface Alert {
  id: string;
  user_id: string;
  coin_id: string;
  symbol: string;
  alert_type: AlertType;
  target_value: number | null;
  is_active: boolean;
  notification_channels: string[];
  last_triggered_at: string | null;
  trigger_count: number;
  created_at: string;
  updated_at: string;
}

export interface WhaleEvent {
  id: string;
  blockchain: Blockchain;
  transaction_hash: string;
  coin_symbol: string;
  from_address: string;
  to_address: string;
  amount: number;
  usd_value: number;
  timestamp: string;
  wallet_label: string | null;
  created_at: string;
}

export interface APIUsage {
  id: string;
  user_id: string;
  endpoint: string;
  api_service: string;
  cost_units: number;
  created_at: string;
}
