# AI Crypto Screener - Deployment Guide

## Overview
This is a production-ready AI-powered cryptocurrency screener with Supabase backend, Stripe subscriptions, OpenAI GPT-4 analysis, and community integrations (Discord & Telegram).

## Prerequisites
- Vercel account (for Next.js deployment)
- Supabase project (already configured)
- OpenAI API key
- Stripe account
- (Optional) Etherscan/BSCScan API keys
- (Optional) Discord bot and Telegram bot tokens

## Quick Start

### 1. Database Setup ✅
The database schema is already created with the migration. Tables include:
- `profiles` - User profiles and subscription data
- `tokens_cache` - Cached cryptocurrency data
- `ai_analysis` - AI analysis history
- `alerts` - User price/whale alerts
- `whale_events` - Large transaction tracking
- `api_usage` - API usage tracking per user

### 2. Environment Variables
Copy `.env.example` to `.env.local` and fill in your API keys:

```bash
cp .env.example .env.local
```

**Required variables:**
- `NEXT_PUBLIC_SUPABASE_URL` - Already set
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Already set
- `SUPABASE_SERVICE_ROLE_KEY` - Get from Supabase dashboard > Settings > API
- `OPENAI_API_KEY` - Get from https://platform.openai.com/api-keys
- `STRIPE_SECRET_KEY` - Get from Stripe dashboard
- `STRIPE_WEBHOOK_SECRET` - Create webhook endpoint first
- `NEXT_PUBLIC_APP_URL` - Your deployment URL

### 3. Stripe Setup

1. Create products in Stripe dashboard:
   - **Pro Plan**: $29/month
   - **Premium Plan**: $79/month

2. Get the Price IDs and add to `.env.local`:
   ```
   STRIPE_PRO_PRICE_ID=price_xxxxx
   STRIPE_PREMIUM_PRICE_ID=price_xxxxx
   ```

3. Create webhook endpoint:
   - URL: `https://your-domain.com/api/stripe/webhook`
   - Events to listen for:
     - `checkout.session.completed`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`
     - `invoice.payment_failed`

4. Copy webhook signing secret to `STRIPE_WEBHOOK_SECRET`

### 4. Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel --prod
```

Or use the Vercel dashboard:
1. Import your Git repository
2. Add all environment variables
3. Deploy

### 5. Supabase Auth Setup

In your Supabase dashboard:
1. Go to Authentication > Providers
2. Enable Email provider
3. Enable Google OAuth (optional):
   - Add Google Client ID and Secret
   - Add redirect URL: `https://your-domain.com/auth/callback`

### 6. Optional: Discord Bot Setup

1. Create bot at https://discord.com/developers/applications
2. Get bot token and add to `.env.local`
3. Create three roles in your Discord server:
   - `free-member` (default)
   - `pro-member`
   - `premium-member`
4. Deploy bot code from `/discord-bot` folder (see discord-bot/README.md)

### 7. Optional: Telegram Bot Setup

1. Create bot with @BotFather on Telegram
2. Get bot token and add to `.env.local`
3. Deploy bot code from `/telegram-bot` folder (see telegram-bot/README.md)

## Features by Subscription Tier

### Free Tier
- View top 50 cryptocurrencies
- Basic market data
- 3 AI analyses per day
- 5 price alerts
- Public whale tracking view

### Pro Tier ($29/month)
- All free features
- 20 AI analyses per day
- 25 alerts (price, whale, sentiment)
- Discord Pro role access
- Telegram Pro bot features
- Advanced whale tracking

### Premium Tier ($79/month)
- Unlimited AI analyses
- Unlimited alerts
- Priority support
- Discord Premium role
- Telegram Premium features
- Early access to new features

## API Routes

- `POST /api/openai/analyze` - AI token analysis
- `GET /api/market/top` - Top cryptocurrencies
- `GET /api/market/token/[id]` - Single token data
- `POST /api/alerts/create` - Create price/whale alert
- `POST /api/stripe/webhook` - Stripe webhook handler

## Bot Deployments

### Discord Bot
The Discord bot handles:
- Role assignment based on subscription tier
- Token lookup commands
- Quick AI analysis commands
- Community announcements

Deploy to:
- Railway (recommended)
- Heroku
- Cloud Run
- Your own VPS

### Telegram Bot
The Telegram bot handles:
- Alert notifications
- Account linking
- Quick token lookups
- AI analysis requests

Deploy to:
- Vercel Edge Functions
- Railway
- Your own VPS

## Monitoring & Maintenance

### Daily Tasks
- Monitor Stripe webhook deliveries
- Check OpenAI usage and costs
- Review error logs

### Weekly Tasks
- Check database size and optimize queries
- Review user feedback
- Update token cache if needed

### Monthly Tasks
- Review API costs (OpenAI, Etherscan, etc.)
- Analyze user growth and churn
- Plan new features

## Cost Estimates (for 100 users)

- **Supabase**: Free tier (up to 500MB database)
- **Vercel**: Free tier (hobby) or $20/month (Pro)
- **OpenAI**: ~$50-200/month (depends on usage)
- **Stripe**: 2.9% + $0.30 per transaction
- **Discord/Telegram bots**: Free (serverless) or $5-10/month (VPS)

**Total**: ~$100-250/month for 100 active users

## Security Checklist

- [ ] All API keys in server-side environment variables
- [ ] Stripe webhook signature verification enabled
- [ ] Supabase RLS policies tested
- [ ] Rate limiting implemented on expensive endpoints
- [ ] CORS configured correctly
- [ ] User input validation on all forms
- [ ] SQL injection prevention (using Supabase client)
- [ ] XSS prevention (React escaping)

## Troubleshooting

### AI Analysis not working
- Check `OPENAI_API_KEY` is set correctly
- Verify OpenAI account has credits
- Check API usage limits

### Stripe webhooks failing
- Verify webhook secret matches
- Check webhook URL is accessible
- Review Stripe dashboard logs

### Database connection issues
- Verify Supabase credentials
- Check if database is paused (free tier)
- Review connection pool settings

## Support
For issues or questions, contact your development team or refer to:
- Next.js docs: https://nextjs.org/docs
- Supabase docs: https://supabase.com/docs
- Stripe docs: https://stripe.com/docs
- OpenAI docs: https://platform.openai.com/docs

## License
Proprietary - All rights reserved
