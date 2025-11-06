import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { SentimentType } from '@/types/database.types';

interface SentimentBadgeProps {
  sentiment: SentimentType | null;
  showIcon?: boolean;
}

export function SentimentBadge({ sentiment, showIcon = true }: SentimentBadgeProps) {
  if (!sentiment) {
    return null;
  }

  const config = {
    bullish: {
      label: 'Bullish',
      variant: 'default' as const,
      className: 'bg-green-500/10 text-green-600 border-green-500/20',
      icon: TrendingUp,
    },
    bearish: {
      label: 'Bearish',
      variant: 'destructive' as const,
      className: 'bg-red-500/10 text-red-600 border-red-500/20',
      icon: TrendingDown,
    },
    neutral: {
      label: 'Neutral',
      variant: 'secondary' as const,
      className: 'bg-gray-500/10 text-gray-600 border-gray-500/20',
      icon: Minus,
    },
  };

  const { label, className, icon: Icon } = config[sentiment];

  return (
    <Badge className={className}>
      {showIcon && <Icon className="w-3 h-3 mr-1" />}
      {label}
    </Badge>
  );
}
