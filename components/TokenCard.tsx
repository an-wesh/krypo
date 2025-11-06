'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TrendingUp, TrendingDown, Sparkles } from 'lucide-react';
import { TokenCache } from '@/types/database.types';
import Link from 'next/link';

interface TokenCardProps {
  token: TokenCache;
  onAnalyze?: (token: TokenCache) => void;
}

export function TokenCard({ token, onAnalyze }: TokenCardProps) {
  const isPositive = (token.price_change_percentage_24h || 0) >= 0;

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            {token.image_url && (
              <img
                src={token.image_url}
                alt={token.name}
                className="w-10 h-10 rounded-full"
              />
            )}
            <div>
              <h3 className="font-semibold text-lg">{token.name}</h3>
              <p className="text-sm text-muted-foreground uppercase">
                {token.symbol}
              </p>
            </div>
          </div>
          {token.market_cap_rank && (
            <Badge variant="outline">#{token.market_cap_rank}</Badge>
          )}
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Price</span>
            <span className="text-lg font-bold">
              ${token.current_price?.toLocaleString()}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">24h Change</span>
            <div className="flex items-center gap-1">
              {isPositive ? (
                <TrendingUp className="w-4 h-4 text-green-500" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-500" />
              )}
              <span className={isPositive ? 'text-green-500' : 'text-red-500'}>
                {token.price_change_percentage_24h?.toFixed(2)}%
              </span>
            </div>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Market Cap</span>
            <span className="text-sm">
              ${(token.market_cap ? token.market_cap / 1e9 : 0).toFixed(2)}B
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Volume</span>
            <span className="text-sm">
              ${(token.total_volume ? token.total_volume / 1e6 : 0).toFixed(2)}M
            </span>
          </div>
        </div>

        <div className="flex gap-2">
          <Link href={`/token/${token.coin_id}`} className="flex-1">
            <Button variant="outline" className="w-full">
              View Details
            </Button>
          </Link>
          {onAnalyze && (
            <Button
              onClick={() => onAnalyze(token)}
              className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              AI Analysis
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
