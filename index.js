require('dotenv').config();
const express = require('express');
const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require('discord.js');

const app = express();
app.use(express.json());

const DISCORD_TOKEN = process.env.DISCORD_TOKEN;
const CHANNEL_ID = process.env.CHANNEL_ID;
const ROLE_ID = process.env.ROLE_ID;

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
client.login(DISCORD_TOKEN);

client.once('clientReady', () => {
  console.log(`Bot connecté : ${client.user.tag}`);
});

app.post('/new-application', async (req, res) => {
  try {
    const data = req.body;

    const get = (key) => {
      const value = data[key];
      return value && String(value).trim() ? String(value).trim() : 'N/A';
    };

    const embed = new EmbedBuilder()
      .setTitle('⚔️ Nouvelle candidature de recrutement')
      .setColor(0xF1C40F)
      .setThumbnail('https://wow.zamimg.com/images/wow/icons/large/achievement_guildperk_havegroupwilltravel.jpg')
      .setFooter({ text: 'Système de recrutement automatique' })
      .setTimestamp();

    embed.addFields(
      { name: '🎮 PSEUDO IG', value: get('PSEUDO IG :'), inline: true },
      { name: '💬 PSEUDO DISCORD', value: get('PSEUDO DISCORD :'), inline: true },
      { name: '🆔 BATTLE NET', value: get('BNET :'), inline: true },
      { name: '⚔️ CLASSE(S) & SPÉ(S)', value: get('CLASSE(S) & SPÉ(S) JOUÉE(S) :'), inline: false },
      { name: '📊 WARCRAFTLOGS', value: get('LIEN WARCRAFTLOGS :'), inline: false },
      { name: '📈 WOWPROGRESS', value: get('LIEN WOWPROGRESS :'), inline: false },
      { name: '🏆 EXPÉRIENCE (CE/progress)', value: get('EXPÉRIENCE SUR LE JEU (CE/progress) :'), inline: false },
      { name: '🗓️ DISPONIBILITÉS ENTRETIEN VOCAL', value: get('DISPONIBILITÉS POUR UN ENTRETIEN VOCAL :'), inline: false },
      { name: '📝 INFORMATIONS SUPPLÉMENTAIRES', value: get('INFORMATIONS SUPPLÉMENTAIRES (facultatif) :'), inline: false }
    );

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('apply_accept')
        .setLabel('✅ Accepter')
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId('apply_reject')
        .setLabel('❌ Refuser')
        .setStyle(ButtonStyle.Danger),
      new ButtonBuilder()
        .setCustomId('apply_pending')
        .setLabel('⏳ En attente')
        .setStyle(ButtonStyle.Secondary)
    );

    const channel = await client.channels.fetch(CHANNEL_ID);
    await channel.send({
      content: `📥 Nouvelle candidature ! <@&${ROLE_ID}>`,
      embeds: [embed],
      components: [row]
    });

    res.status(200).send('OK');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error');
  }
});

// Gestion des clics sur les boutons
client.on('interactionCreate', async (interaction) => {
  if (!interaction.isButton()) return;

  const originalEmbed = interaction.message.embeds[0];
  const newEmbed = EmbedBuilder.from(originalEmbed);

  let statusText = '';
  let color = 0xF1C40F;

  switch (interaction.customId) {
    case 'apply_accept':
      statusText = `✅ Acceptée par ${interaction.user.tag}`;
      color = 0x2ECC71;
      break;
    case 'apply_reject':
      statusText = `❌ Refusée par ${interaction.user.tag}`;
      color = 0xE74C3C;
      break;
    case 'apply_pending':
      statusText = `⏳ Mise en attente par ${interaction.user.tag}`;
      color = 0x95A5A6;
      break;
  }

  newEmbed.setColor(color);
  newEmbed.setFields(
    ...originalEmbed.fields,
  );
  newEmbed.setDescription(statusText);

  await interaction.update({ embeds: [newEmbed] });
});

app.listen(3000, () => console.log('Serveur lancé sur le port 3000'));