const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder } = require('discord.js');
const { createClient } = require('@supabase/supabase-js');

const DISCORD_TOKEN = process.env.DISCORD_BOT_TOKEN;
const DISCORD_CLIENT_ID = process.env.DISCORD_CLIENT_ID;
const DISCORD_GUILD_ID = process.env.DISCORD_GUILD_ID;

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
  ],
});

const commands = [
  new SlashCommandBuilder()
    .setName('link')
    .setDescription('Link your Discord account to your AI Crypto Screener account')
    .addStringOption(option =>
      option.setName('email')
        .setDescription('Your account email')
        .setRequired(true)
    ),
  new SlashCommandBuilder()
    .setName('token')
    .setDescription('Get quick info about a cryptocurrency')
    .addStringOption(option =>
      option.setName('symbol')
        .setDescription('Token symbol (e.g., BTC, ETH)')
        .setRequired(true)
    ),
  new SlashCommandBuilder()
    .setName('status')
    .setDescription('Check your subscription status'),
].map(command => command.toJSON());

const rest = new REST({ version: '10' }).setToken(DISCORD_TOKEN);

(async () => {
  try {
    console.log('Registering slash commands...');
    await rest.put(
      Routes.applicationGuildCommands(DISCORD_CLIENT_ID, DISCORD_GUILD_ID),
      { body: commands }
    );
    console.log('Commands registered successfully');
  } catch (error) {
    console.error('Error registering commands:', error);
  }
})();

client.on('ready', () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  const { commandName } = interaction;

  if (commandName === 'link') {
    const email = interaction.options.getString('email');
    const discordId = interaction.user.id;
    const discordUsername = interaction.user.username;

    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('email', email)
      .single();

    if (error || !profile) {
      return interaction.reply({
        content: 'Account not found. Please sign up at the AI Crypto Screener first.',
        ephemeral: true,
      });
    }

    await supabase
      .from('profiles')
      .update({
        discord_id: discordId,
        discord_username: discordUsername,
      })
      .eq('id', profile.id);

    await updateUserRoles(interaction.member, profile.subscription_tier);

    await interaction.reply({
      content: `Successfully linked your account! Your subscription tier: **${profile.subscription_tier.toUpperCase()}**`,
      ephemeral: true,
    });
  }

  if (commandName === 'token') {
    const symbol = interaction.options.getString('symbol').toUpperCase();
    await interaction.deferReply();

    try {
      const response = await fetch(`https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&symbols=${symbol}&per_page=1`);
      const data = await response.json();

      if (!data || data.length === 0) {
        return interaction.editReply('Token not found.');
      }

      const token = data[0];
      const priceChange = token.price_change_percentage_24h?.toFixed(2) || '0';
      const emoji = parseFloat(priceChange) >= 0 ? '📈' : '📉';

      await interaction.editReply({
        content: `**${token.name} (${token.symbol.toUpperCase()})**\n` +
          `Price: $${token.current_price?.toLocaleString()}\n` +
          `24h Change: ${emoji} ${priceChange}%\n` +
          `Market Cap: $${(token.market_cap / 1e9).toFixed(2)}B\n` +
          `Volume: $${(token.total_volume / 1e6).toFixed(2)}M`,
      });
    } catch (error) {
      console.error('Token lookup error:', error);
      await interaction.editReply('Failed to fetch token data.');
    }
  }

  if (commandName === 'status') {
    const discordId = interaction.user.id;

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('discord_id', discordId)
      .single();

    if (!profile) {
      return interaction.reply({
        content: 'Your Discord account is not linked. Use `/link` command to connect your account.',
        ephemeral: true,
      });
    }

    const limits = {
      free: { ai: 3, alerts: 5 },
      pro: { ai: 20, alerts: 25 },
      premium: { ai: 'Unlimited', alerts: 'Unlimited' },
    };

    const userLimits = limits[profile.subscription_tier];

    await interaction.reply({
      content: `**Your Subscription Status**\n` +
        `Tier: **${profile.subscription_tier.toUpperCase()}**\n` +
        `Status: **${profile.subscription_status}**\n` +
        `AI Analyses per day: ${userLimits.ai}\n` +
        `Active Alerts: ${userLimits.alerts}`,
      ephemeral: true,
    });
  }
});

async function updateUserRoles(member, tier) {
  const roleNames = {
    free: 'free-member',
    pro: 'pro-member',
    premium: 'premium-member',
  };

  const allRoles = ['free-member', 'pro-member', 'premium-member'];
  const guild = member.guild;

  for (const roleName of allRoles) {
    const role = guild.roles.cache.find(r => r.name === roleName);
    if (role && member.roles.cache.has(role.id)) {
      await member.roles.remove(role);
    }
  }

  const targetRole = guild.roles.cache.find(r => r.name === roleNames[tier]);
  if (targetRole) {
    await member.roles.add(targetRole);
  }
}

async function syncRolesFromWebhook(userId, tier) {
  const { data: profile } = await supabase
    .from('profiles')
    .select('discord_id')
    .eq('id', userId)
    .single();

  if (!profile || !profile.discord_id) {
    return;
  }

  const guild = client.guilds.cache.get(DISCORD_GUILD_ID);
  if (!guild) return;

  const member = await guild.members.fetch(profile.discord_id);
  if (member) {
    await updateUserRoles(member, tier);
  }
}

module.exports = { syncRolesFromWebhook };

client.login(DISCORD_TOKEN);
