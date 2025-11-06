const TelegramBot = require('node-telegram-bot-api');
const { createClient } = require('@supabase/supabase-js');

const TELEGRAM_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
const bot = new TelegramBot(TELEGRAM_TOKEN, { polling: true });

console.log('Telegram bot started');

bot.onText(/\/start/, async (msg) => {
  const chatId = msg.chat.id;
  await bot.sendMessage(
    chatId,
    'Welcome to AI Crypto Screener! 🚀\n\n' +
    'Commands:\n' +
    '/link <email> - Link your account\n' +
    '/token <symbol> - Get token info\n' +
    '/status - Check your subscription\n' +
    '/alerts - View your active alerts\n\n' +
    'First, link your account with /link your@email.com'
  );
});

bot.onText(/\/link (.+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  const email = match[1];
  const telegramId = msg.from.id.toString();
  const telegramUsername = msg.from.username;

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('email', email)
    .single();

  if (error || !profile) {
    return bot.sendMessage(
      chatId,
      '❌ Account not found. Please sign up at AI Crypto Screener first.'
    );
  }

  await supabase
    .from('profiles')
    .update({
      telegram_id: telegramId,
      telegram_username: telegramUsername,
    })
    .eq('id', profile.id);

  await bot.sendMessage(
    chatId,
    `✅ Account linked successfully!\n\n` +
    `Your tier: **${profile.subscription_tier.toUpperCase()}**\n` +
    `You will now receive alerts for your watched tokens.`
  );
});

bot.onText(/\/token (.+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  const symbol = match[1].toUpperCase();

  try {
    const response = await fetch(
      `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&symbols=${symbol}&per_page=1`
    );
    const data = await response.json();

    if (!data || data.length === 0) {
      return bot.sendMessage(chatId, '❌ Token not found.');
    }

    const token = data[0];
    const priceChange = token.price_change_percentage_24h?.toFixed(2) || '0';
    const emoji = parseFloat(priceChange) >= 0 ? '📈' : '📉';

    await bot.sendMessage(
      chatId,
      `**${token.name} (${token.symbol.toUpperCase()})**\n\n` +
      `💰 Price: $${token.current_price?.toLocaleString()}\n` +
      `${emoji} 24h Change: ${priceChange}%\n` +
      `📊 Market Cap: $${(token.market_cap / 1e9).toFixed(2)}B\n` +
      `💹 Volume: $${(token.total_volume / 1e6).toFixed(2)}M`,
      { parse_mode: 'Markdown' }
    );
  } catch (error) {
    console.error('Token lookup error:', error);
    await bot.sendMessage(chatId, '❌ Failed to fetch token data.');
  }
});

bot.onText(/\/status/, async (msg) => {
  const chatId = msg.chat.id;
  const telegramId = msg.from.id.toString();

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('telegram_id', telegramId)
    .single();

  if (!profile) {
    return bot.sendMessage(
      chatId,
      '❌ Your Telegram account is not linked. Use /link <email> to connect.'
    );
  }

  const limits = {
    free: { ai: 3, alerts: 5 },
    pro: { ai: 20, alerts: 25 },
    premium: { ai: '∞', alerts: '∞' },
  };

  const userLimits = limits[profile.subscription_tier];

  await bot.sendMessage(
    chatId,
    `📊 **Your Subscription Status**\n\n` +
    `Tier: **${profile.subscription_tier.toUpperCase()}**\n` +
    `Status: ${profile.subscription_status}\n` +
    `AI Analyses/day: ${userLimits.ai}\n` +
    `Alert Limit: ${userLimits.alerts}`,
    { parse_mode: 'Markdown' }
  );
});

bot.onText(/\/alerts/, async (msg) => {
  const chatId = msg.chat.id;
  const telegramId = msg.from.id.toString();

  const { data: profile } = await supabase
    .from('profiles')
    .select('id')
    .eq('telegram_id', telegramId)
    .single();

  if (!profile) {
    return bot.sendMessage(
      chatId,
      '❌ Please link your account first with /link <email>'
    );
  }

  const { data: alerts } = await supabase
    .from('alerts')
    .select('*')
    .eq('user_id', profile.id)
    .eq('is_active', true);

  if (!alerts || alerts.length === 0) {
    return bot.sendMessage(
      chatId,
      '📭 You have no active alerts.\n\nCreate alerts on the AI Crypto Screener dashboard.'
    );
  }

  const alertList = alerts
    .map((alert, i) => {
      let condition = '';
      if (alert.alert_type === 'price_above') {
        condition = `Price above $${alert.target_value}`;
      } else if (alert.alert_type === 'price_below') {
        condition = `Price below $${alert.target_value}`;
      } else {
        condition = alert.alert_type;
      }
      return `${i + 1}. ${alert.symbol.toUpperCase()} - ${condition}`;
    })
    .join('\n');

  await bot.sendMessage(
    chatId,
    `🔔 **Your Active Alerts** (${alerts.length})\n\n${alertList}`,
    { parse_mode: 'Markdown' }
  );
});

async function sendAlert(userId, symbol, message) {
  const { data: profile } = await supabase
    .from('profiles')
    .select('telegram_id')
    .eq('id', userId)
    .single();

  if (!profile || !profile.telegram_id) {
    return;
  }

  await bot.sendMessage(
    profile.telegram_id,
    `🚨 **ALERT: ${symbol.toUpperCase()}**\n\n${message}`,
    { parse_mode: 'Markdown' }
  );
}

module.exports = { sendAlert };
