import { NextResponse } from 'next/server';
import { coinGeckoApi } from '@/lib/coingecko';
import { getServerSupabaseClient } from '@/lib/supabase';

const CACHE_DURATION_MS = 5 * 60 * 1000;

export async function GET(request: Request) {
  try {
    const supabase = getServerSupabaseClient();
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');

    const fiveMinutesAgo = new Date(Date.now() - CACHE_DURATION_MS).toISOString();
    const { data: cachedData } = await supabase
      .from('tokens_cache')
      .select('*')
      .gte('last_updated', fiveMinutesAgo)
      .order('market_cap_rank', { ascending: true })
      .limit(limit);

    if (cachedData && cachedData.length >= Math.min(limit, 10)) {
      return NextResponse.json({ tokens: cachedData, cached: true });
    }

    const tokens = await coinGeckoApi.getTopMovers(limit);

    if (tokens.length > 0) {
      const tokensToCache = tokens.map((token) => ({
        coin_id: token.id,
        symbol: token.symbol,
        name: token.name,
        current_price: token.current_price,
        market_cap: token.market_cap,
        total_volume: token.total_volume,
        price_change_24h: token.price_change_24h,
        price_change_percentage_24h: token.price_change_percentage_24h,
        market_cap_rank: token.market_cap_rank,
        image_url: token.image,
        last_updated: new Date().toISOString(),
      }));

      for (const token of tokensToCache) {
        await supabase
          .from('tokens_cache')
          .upsert(token, { onConflict: 'coin_id' });
      }
    }

    return NextResponse.json({ tokens, cached: false });
  } catch (error: any) {
    console.error('Market data error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch market data' },
      { status: 500 }
    );
  }
}
