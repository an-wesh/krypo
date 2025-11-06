'use client';

import { useEffect, useState } from 'react';
import { TokenCard } from '@/components/TokenCard';
import { TokenCache } from '@/types/database.types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { TrendingUp, Sparkles, Bell, Users } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  const [tokens, setTokens] = useState<TokenCache[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTopTokens();
  }, []);

  const fetchTopTokens = async () => {
    try {
      const response = await fetch('/api/market/top?limit=20');
      const data = await response.json();
      setTokens(data.tokens || []);
    } catch (error) {
      console.error('Failed to fetch tokens:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-8 h-8 text-blue-600" />
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                AI Crypto Screener
              </h1>
            </div>
            <nav className="flex items-center gap-4">
              <Link href="/auth/login">
                <Button variant="ghost">Login</Button>
              </Link>
              <Link href="/auth/signup">
                <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                  Get Started
                </Button>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <section className="mb-12 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            AI-Powered Cryptocurrency Analysis
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Get GPT-4 powered insights, real-time whale tracking, and smart alerts for your crypto investments
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href="/auth/signup">
              <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                <Sparkles className="w-4 h-4 mr-2" />
                Start Free Trial
              </Button>
            </Link>
            <Link href="#features">
              <Button size="lg" variant="outline">
                Learn More
              </Button>
            </Link>
          </div>
        </section>

        <section className="mb-12 grid md:grid-cols-3 gap-6" id="features">
          <Card>
            <CardHeader>
              <Sparkles className="w-10 h-10 mb-2 text-blue-600" />
              <CardTitle>AI Analysis</CardTitle>
              <CardDescription>
                GPT-4 powered market analysis with sentiment scoring and trading recommendations
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Bell className="w-10 h-10 mb-2 text-purple-600" />
              <CardTitle>Smart Alerts</CardTitle>
              <CardDescription>
                Price alerts, whale tracking, and sentiment changes delivered via Telegram
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Users className="w-10 h-10 mb-2 text-pink-600" />
              <CardTitle>Community Access</CardTitle>
              <CardDescription>
                Join exclusive Discord and Telegram communities with tier-based access
              </CardDescription>
            </CardHeader>
          </Card>
        </section>

        <section>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-2xl font-bold mb-2">Top Cryptocurrencies</h3>
              <p className="text-muted-foreground">
                Live market data with AI-powered insights
              </p>
            </div>
            {loading && (
              <div className="text-sm text-muted-foreground">Loading...</div>
            )}
          </div>

          {tokens.length === 0 && !loading ? (
            <Card>
              <CardContent className="p-12 text-center">
                <p className="text-muted-foreground mb-4">
                  No market data available. This could be due to:
                </p>
                <ul className="text-sm text-muted-foreground space-y-2 max-w-md mx-auto text-left">
                  <li>• CoinGecko API rate limits</li>
                  <li>• Network connectivity issues</li>
                  <li>• API configuration needed</li>
                </ul>
                <Button
                  onClick={fetchTopTokens}
                  className="mt-4"
                  variant="outline"
                >
                  Retry
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tokens.slice(0, 12).map((token) => (
                <TokenCard key={token.coin_id} token={token} />
              ))}
            </div>
          )}

          {tokens.length > 12 && (
            <div className="mt-8 text-center">
              <Button size="lg" variant="outline">
                View All Tokens
              </Button>
            </div>
          )}
        </section>

        <section className="mt-20 mb-12">
          <Card className="bg-gradient-to-r from-blue-600 to-purple-600 text-white border-0">
            <CardContent className="p-12 text-center">
              <h3 className="text-3xl font-bold mb-4">
                Ready to supercharge your crypto trading?
              </h3>
              <p className="text-lg mb-8 opacity-90">
                Join thousands of traders using AI to make smarter investment decisions
              </p>
              <div className="flex gap-4 justify-center flex-wrap">
                <Link href="/auth/signup">
                  <Button size="lg" variant="secondary">
                    Get Started Free
                  </Button>
                </Link>
                <Link href="/pricing">
                  <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
                    View Pricing
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>

      <footer className="border-t bg-white mt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-6 h-6 text-blue-600" />
                <span className="font-bold">AI Crypto Screener</span>
              </div>
              <p className="text-sm text-muted-foreground">
                AI-powered cryptocurrency analysis and insights
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/features">Features</Link></li>
                <li><Link href="/pricing">Pricing</Link></li>
                <li><Link href="/docs">Documentation</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/about">About</Link></li>
                <li><Link href="/blog">Blog</Link></li>
                <li><Link href="/contact">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/privacy">Privacy</Link></li>
                <li><Link href="/terms">Terms</Link></li>
                <li><Link href="/disclaimer">Disclaimer</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
            <p>&copy; 2025 AI Crypto Screener. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
