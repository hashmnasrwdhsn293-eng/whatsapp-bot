const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => res.send('Bot Running'));
app.listen(PORT, () => console.log('Server running'));

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: {
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  }
});

client.on('qr', (qr) => {
  console.log('QR RECEIVED');
  qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
  console.log('Bot is ready!');
});

client.on('message', async (msg) => {
  const text = msg.body.toLowerCase();
  if (text === '!ping') {
    msg.reply('pong! البوت شغال تمام');
  }
  if (text === '!menu') {
    msg.reply('القائمة:\n!ping - فحص البوت\n!menu - القائمة');
  }
});

client.initialize();
