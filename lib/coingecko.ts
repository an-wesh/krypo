import axios from 'axios';
import { CoinGeckoToken } from '@/types/api.types';

const COINGECKO_BASE_URL = 'https://api.coingecko.com/api/v3';

export const coinGeckoApi = {
  async getTopMovers(limit: number = 50): Promise<CoinGeckoToken[]> {
    try {
      const response = await axios.get(`${COINGECKO_BASE_URL}/coins/markets`, {
        params: {
          vs_currency: 'usd',
          order: 'market_cap_desc',
          per_page: limit,
          page: 1,
          sparkline: false,
        },
      });
      return response.data;
    } catch (error) {
      console.error('CoinGecko API error:', error);
      return [];
    }
  },

  async getCoinDetails(coinId: string): Promise<CoinGeckoToken | null> {
    try {
      const response = await axios.get(`${COINGECKO_BASE_URL}/coins/markets`, {
        params: {
          vs_currency: 'usd',
          ids: coinId,
          sparkline: false,
        },
      });
      return response.data[0] || null;
    } catch (error) {
      console.error('CoinGecko API error:', error);
      return null;
    }
  },

  async getGlobalMarketData() {
    try {
      const response = await axios.get(`${COINGECKO_BASE_URL}/global`);
      const data = response.data.data;
      return {
        total_market_cap: data.total_market_cap.usd,
        total_volume: data.total_volume.usd,
        btc_dominance: data.market_cap_percentage.btc,
        market_cap_change_24h: data.market_cap_change_percentage_24h_usd,
      };
    } catch (error) {
      console.error('CoinGecko API error:', error);
      return null;
    }
  },

  async searchCoins(query: string) {
    try {
      const response = await axios.get(`${COINGECKO_BASE_URL}/search`, {
        params: { query },
      });
      return response.data.coins;
    } catch (error) {
      console.error('CoinGecko API error:', error);
      return [];
    }
  },
};
