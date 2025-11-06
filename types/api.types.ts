import { SentimentType, AnalysisType } from './database.types';

export interface CoinGeckoToken {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  total_volume: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  circulating_supply: number;
  total_supply: number;
  ath: number;
  atl: number;
}

export interface MarketOverview {
  total_market_cap: number;
  total_volume: number;
  btc_dominance: number;
  market_cap_change_24h: number;
}

export interface OpenAIAnalysisRequest {
  coinId: string;
  symbol: string;
  currentPrice: number;
  priceChange24h: number;
  volume: number;
  marketCap: number;
  analysisType?: AnalysisType;
}

export interface OpenAIAnalysisResponse {
  sentiment: SentimentType;
  verdict: string;
  summary: string;
  technicals: string;
  riskLevel: 'low' | 'medium' | 'high';
  recommendation: string;
  timestamp: string;
}

export interface EtherscanTransaction {
  blockNumber: string;
  timeStamp: string;
  hash: string;
  from: string;
  to: string;
  value: string;
  tokenSymbol: string;
  tokenDecimal: string;
}

export interface CreateAlertRequest {
  coinId: string;
  symbol: string;
  alertType: 'price_above' | 'price_below' | 'whale' | 'sentiment_change';
  targetValue?: number;
  notificationChannels: string[];
}

export interface StripeCheckoutRequest {
  priceId: string;
  tier: 'pro' | 'premium';
}

export interface SubscriptionLimits {
  free: {
    aiAnalysisPerDay: number;
    alerts: number;
    whaleTracking: boolean;
  };
  pro: {
    aiAnalysisPerDay: number;
    alerts: number;
    whaleTracking: boolean;
  };
  premium: {
    aiAnalysisPerDay: number;
    alerts: number;
    whaleTracking: boolean;
  };
}

export const SUBSCRIPTION_LIMITS: SubscriptionLimits = {
  free: {
    aiAnalysisPerDay: 3,
    alerts: 5,
    whaleTracking: false,
  },
  pro: {
    aiAnalysisPerDay: 20,
    alerts: 25,
    whaleTracking: true,
  },
  premium: {
    aiAnalysisPerDay: -1,
    alerts: -1,
    whaleTracking: true,
  },
};
