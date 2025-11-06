# AI Crypto Screener MVP

A production-ready, full-stack AI-powered cryptocurrency screener with Next.js 14, Supabase, Stripe subscriptions, OpenAI GPT-4 integration, and Discord/Telegram community access.

## Features

- **Real-time Market Data**: Live cryptocurrency prices from CoinGecko API
- **AI Analysis**: GPT-4 powered sentiment analysis and trading recommendations
- **Smart Alerts**: Price alerts, whale tracking, and sentiment change notifications
- **Subscription Tiers**: Free, Pro ($29/mo), and Premium ($79/mo) plans with Stripe
- **Community Integration**: Discord role assignment and Telegram bot for alerts
- **Whale Tracking**: Monitor large transactions on Ethereum and BSC
- **Modern UI**: Beautiful, responsive design with shadcn/ui components

## Tech Stack

### Frontend
- **Next.js 13.5** (App Router)
- **TypeScript** for type safety
- **TailwindCSS** for styling
- **shadcn/ui** component library
- **Recharts** for data visualization

### Backend
- **Supabase** (PostgreSQL database + Auth)
- **Next.js API Routes** for serverless functions
- **OpenAI GPT-4** for AI analysis
- **Stripe** for subscription management
- **Discord.js** for Discord bot
- **node-telegram-bot-api** for Telegram bot

### External APIs
- **CoinGecko** - Cryptocurrency market data
- **Etherscan/BSCScan** - Blockchain transaction data
- **OpenAI** - AI-powered analysis

## Project Structure

```
├── app/
│   ├── api/                    # Next.js API routes
│   │   ├── openai/analyze/     # AI analysis endpoint
│   │   ├── market/top/         # Top cryptocurrencies
│   │   ├── market/token/[id]/  # Individual token data
│   │   ├── alerts/create/      # Create price alerts
│   │   └── stripe/webhook/     # Stripe webhook handler
│   ├── layout.tsx              # Root layout
│   ├── page.tsx                # Landing page
│   └── globals.css             # Global styles
├── components/
│   ├── TokenCard.tsx           # Token display card
│   ├── SentimentBadge.tsx      # Sentiment indicator
│   └── ui/                     # shadcn/ui components
├── lib/
│   ├── supabase.ts             # Supabase client
│   ├── coingecko.ts            # CoinGecko API wrapper
│   ├── openai.ts               # OpenAI GPT-4 wrapper
│   ├── stripe.ts               # Stripe integration
│   └── etherscan.ts            # Blockchain data API
├── types/
│   ├── database.types.ts       # Database type definitions
│   └── api.types.ts            # API type definitions
├── discord-bot/
│   ├── index.js                # Discord bot implementation
│   └── package.json            # Discord bot dependencies
├── telegram-bot/
│   ├── index.js                # Telegram bot implementation
│   └── package.json            # Telegram bot dependencies
├── .env.example                # Environment variables template
├── DEPLOYMENT.md               # Detailed deployment guide
└── README.md                   # This file
```

## Quick Start

### 1. Clone and Install

```bash
git clone <your-repo>
cd ai-crypto-screener
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your API keys:

```bash
cp .env.example .env.local
```

**Required:**
- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL (already configured)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase anon key (already configured)
- `SUPABASE_SERVICE_ROLE_KEY` - Get from Supabase dashboard
- `OPENAI_API_KEY` - Get from OpenAI platform
- `STRIPE_SECRET_KEY` - Get from Stripe dashboard

**Optional (for full functionality):**
- `ETHERSCAN_API_KEY` - For whale tracking
- `BSCSCAN_API_KEY` - For BSC whale tracking
- `TELEGRAM_BOT_TOKEN` - For alert notifications
- `DISCORD_BOT_TOKEN` - For community access

### 3. Database Setup

The database schema is already created via Supabase migration. It includes:
- User profiles with subscription tiers
- Token cache for market data
- AI analysis history
- Price alerts
- Whale events tracking
- API usage tracking

### 4. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:3000` to see the application.

### 5. Build for Production

```bash
npm run build
npm run start
```

## API Routes

### Market Data
- `GET /api/market/top?limit=50` - Get top cryptocurrencies
- `GET /api/market/token/[id]` - Get specific token data

### AI Analysis
- `POST /api/openai/analyze` - Analyze a token with GPT-4
  ```json
  {
    "coinId": "bitcoin",
    "symbol": "BTC",
    "currentPrice": 50000,
    "priceChange24h": 1000,
    "volume": 30000000000,
    "marketCap": 1000000000000
  }
  ```

### Alerts
- `POST /api/alerts/create` - Create a price/whale alert
  ```json
  {
    "coinId": "ethereum",
    "symbol": "ETH",
    "alertType": "price_above",
    "targetValue": 3000,
    "notificationChannels": ["telegram"]
  }
  ```

### Stripe Webhooks
- `POST /api/stripe/webhook` - Handle subscription events

## Subscription Tiers

### Free (Default)
- View top 50 cryptocurrencies
- Basic market data
- 3 AI analyses per day
- 5 price alerts

### Pro ($29/month)
- All free features
- 20 AI analyses per day
- 25 alerts
- Whale tracking
- Discord Pro role
- Telegram Pro features

### Premium ($79/month)
- Unlimited AI analyses
- Unlimited alerts
- Priority support
- Discord Premium role
- Early access to new features

## Discord Bot

The Discord bot provides:
- `/link <email>` - Link Discord account to app
- `/token <symbol>` - Quick token lookup
- `/status` - Check subscription status
- Automatic role assignment based on subscription

### Deploy Discord Bot

```bash
cd discord-bot
npm install
# Set environment variables
export DISCORD_BOT_TOKEN=your_token
export DISCORD_CLIENT_ID=your_client_id
export DISCORD_GUILD_ID=your_server_id
export NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
export SUPABASE_SERVICE_ROLE_KEY=your_service_key

node index.js
```

## Telegram Bot

The Telegram bot provides:
- `/start` - Welcome message
- `/link <email>` - Link Telegram to app
- `/token <symbol>` - Token lookup
- `/status` - Check subscription
- `/alerts` - View active alerts
- Automatic alert notifications

### Deploy Telegram Bot

```bash
cd telegram-bot
npm install
# Set environment variables
export TELEGRAM_BOT_TOKEN=your_token
export NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
export SUPABASE_SERVICE_ROLE_KEY=your_service_key

node index.js
```

## Deployment to Vercel

1. Push your code to GitHub
2. Import project to Vercel
3. Add all environment variables in Vercel dashboard
4. Deploy

The application will be available at `https://your-project.vercel.app`

## Security Features

- Server-side API key management
- Supabase Row Level Security (RLS) policies
- Stripe webhook signature verification
- Rate limiting on AI analysis endpoints
- Subscription-based feature gating
- Input validation with Zod schemas

## Cost Breakdown

For 100 active users:
- **Vercel**: Free (Hobby) or $20/mo (Pro)
- **Supabase**: Free tier (up to 500MB database)
- **OpenAI**: ~$50-200/mo (varies by usage)
- **Stripe**: 2.9% + $0.30 per transaction
- **Bots**: Free (serverless) or $5-10/mo (VPS)

**Total**: ~$100-250/month

## Development

### Type Safety
All database queries and API responses are fully typed with TypeScript.

### Caching
- Market data cached for 5 minutes in Supabase
- AI analysis cached to reduce OpenAI costs
- Subscription limits enforced per day

### Error Handling
- Graceful fallbacks for failed API calls
- User-friendly error messages
- Comprehensive error logging

## Contributing

This is an MVP. Areas for improvement:
- Add more comprehensive auth pages
- Implement token detail pages with charts
- Add billing management dashboard
- Create admin panel for analytics
- Implement email notifications
- Add more whale tracking features

## License

Proprietary - All rights reserved

## Support

For questions or issues:
1. Check `DEPLOYMENT.md` for detailed deployment instructions
2. Review API documentation in this README
3. Check environment variable configuration in `.env.example`

---

**Built with ❤️ using Next.js, Supabase, and OpenAI**
