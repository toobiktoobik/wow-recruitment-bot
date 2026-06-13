require('dotenv').config();
const express = require('express');
const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');

const app = express();
app.use(express.json());

const DISCORD_TOKEN = process.env.DISCORD_TOKEN;
const CHANNEL_ID = process.env.CHANNEL_ID;

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
client.login(DISCORD_TOKEN);

client.once('ready', () => {
  console.log(`Bot connecté : ${client.user.tag}`);
});

app.post('/new-application', async (req, res) => {
  try {
    const data = req.body;

    const embed = new EmbedBuilder()
      .setTitle('📋 Nouvelle candidature')
      .setColor(0x5865F2)
      .setTimestamp();

    for (const [question, answer] of Object.entries(data)) {
      embed.addFields({ name: question, value: String(answer) || 'N/A' });
    }

    const channel = await client.channels.fetch(CHANNEL_ID);
    await channel.send({ embeds: [embed] });

    res.status(200).send('OK');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error');
  }
});

app.listen(3000, () => console.log('Serveur lancé sur le port 3000'));