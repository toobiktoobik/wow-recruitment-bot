require('dotenv').config();
const express = require('express');
const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');

const app = express();
app.use(express.json());

const DISCORD_TOKEN = process.env.DISCORD_TOKEN;
const CHANNEL_ID = process.env.CHANNEL_ID;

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
      { name: '🎮 Pseudo IG', value: get('PSEUDO IG :'), inline: true },
      { name: '💬 Pseudo Discord', value: get('PSEUDO DISCORD :'), inline: true },
      { name: '🆔 BattleNet', value: get('BNET :'), inline: true },
      { name: '⚔️ Classe(s) & Spé(s)', value: get('CLASSE(S) & SPÉ(S) JOUÉE(S) :'), inline: false },
      { name: '📊 WarcraftLogs', value: get('LIEN WARCRAFTLOGS :'), inline: false },
      { name: '📈 WowProgress', value: get('LIEN WOWPROGRESS :'), inline: false },
      { name: '🏆 Expérience (CE/progress)', value: get('EXPÉRIENCE SUR LE JEU (CE/progress) :'), inline: false },
      { name: '🗓️ Disponibilités entretien vocal', value: get('DISPONIBILITÉS POUR UN ENTRETIEN VOCAL :'), inline: false },
      { name: '📝 Informations supplémentaires', value: get('INFORMATIONS SUPPLÉMENTAIRES (facultatif) :'), inline: false }
    );

    const channel = await client.channels.fetch(CHANNEL_ID);
    await channel.send({
      content: '📥 Une nouvelle candidature vient d\'arriver !',
      embeds: [embed]
    });

    res.status(200).send('OK');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error');
  }
});

app.listen(3000, () => console.log('Serveur lancé sur le port 3000'));