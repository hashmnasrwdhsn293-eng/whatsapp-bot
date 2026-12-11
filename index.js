const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const express = require('express');
const axios = require('axios');
const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req,res)=>res.send('Bot Running!'));
app.listen(PORT, ()=>console.log('Server '+PORT));

let games = {};

// اسم مزخرف
const fancy = (name) => {
  const map = {'a':'𝔞','b':'𝔟','c':'𝔠','d':'𝔡','e':'𝔢','f':'𝔣','g':'𝔤','h':'𝔥','i':'𝔦','j':'𝔧','k':'𝔨','l':'𝔩','m':'𝔪','n':'𝔫','o':'𝔬','p':'𝔭','q':'𝔮','r':'𝔯','s':'𝔰','t':'𝔱','u':'𝔲','v':'𝔳','w':'𝔴','x':'𝔵','y':'𝔶','z':'𝔷','A':'𝔄','B':'𝔅','C':'ℭ','H':'ℌ','S':'𝔖','M':'𝔐','N':'𝔑'};
  let out='';
  for(let c of name){ out+=map[c]||c; }
  return out;
};

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer:{ headless:true, args:['--no-sandbox','--disable-setuid-sandbox','--disable-dev-shm-usage'] }
});

client.on('qr', qr=>{ console.log('SCAN QR:'); qrcode.generate(qr,{small:true}); });
client.on('ready', ()=>console.log('Bot Ready!'));

client.on('message', async (msg)=>{
  try{
  const text = msg.body.trim();
  const low = text.toLowerCase();
  const chatId = msg.from;
  let contact = await msg.getContact();
  let rawName = contact.pushname || 'Hashim';
  let engName = 'Hashim';
  if(/[\u0600-\u06FF]/.test(rawName)) engName='Hashim';
  else if(rawName) engName = rawName.split(' ')[0];
  let fancyName = fancy(engName);
  let welcomeName = `✨ ${fancyName} 👑\nأهلا بيك يا ملك`;

  if(low==='منيو' || low==='menu' || low==='القائمة'){
    await msg.reply(`☁️ *كوني غيمة وابقى ضلي* ☁️\n${welcomeName}\n\n🎵 أغنيتك المفضلة شغالة ليك...`);
    await msg.reply(`https://www.youtube.com/results?search_query=${encodeURIComponent('كوني غيمة وابقى ضلي')}`);
    return msg.reply(`🤖 *بوت هاشم - القائمة الكاملة* 🤖\n\n${welcomeName}\n\n📖 *قرآن:*\n- قران\n- سورة 1\n- سورة 36\n\n🎵 *أغاني وفيديو:*\n- اغنية [الاسم]\n- فيديو [الاسم]\n- صوتية [الاسم]\n- غيمة - أغنية كوني غيمة\n\n🎮 *ألعاب:*\n- لعبة\n- حجر / ورقة / مقص\n\n⚡ *أوامر:*\n- وقت\n- سلام`);
  }
  if(low==='سلام' || low==='hi' || low==='hello') return msg.reply(`${welcomeName}\nاكتب *منيو*`);
  if(low==='وقت') return msg.reply(`${welcomeName}\nالوقت: ${new Date().toLocaleString('ar-SD')}`);
  if(low==='قران') return msg.reply(`${welcomeName}\n📖 *سور القرآن:*\n1 الفاتحة | 2 البقرة | 18 الكهف\n36 يس | 55 الرحمن | 67 الملك\n112 الإخلاص | 114 الناس\n\nاكتب: *سورة 36*`);
  if(low.startsWith('سورة')){
    let num = text.replace('سورة','').trim();
    if(!num) return msg.reply('اكتب رقم السورة، مثال: سورة 36');
    try{
      let res = await axios.get(`https://api.alquran.cloud/v1/surah/${num}/ar.alafasy`);
      let s = res.data.data;
      return msg.reply(`📖 *${s.name}*\n${welcomeName}\nعدد الآيات: ${s.numberOfAyahs}\n🎧 استمع:\n${s.ayahs
