// fakequote.js
// Branded fake-quote helpers for Baileys bots

const BRAND = {
  name: 'Abduxz Ofc',
  number: '94XXXXXXXXX', // your number, no + and no leading 0
};

// 1) Contact-card quote (most common style)
function contactQuote(name = BRAND.name, number = BRAND.number) {
  const vcard =
    'BEGIN:VCARD\n' +
    'VERSION:3.0\n' +
    `N:;${name};;;\n` +
    `FN:${name}\n` +
    `item1.TEL;waid=${number}:${number}\n` +
    'item1.X-ABLabel:Mobile\n' +
    'END:VCARD';

  return {
    key: {
      fromMe: false,
      participant: '0@s.whatsapp.net',
      remoteJid: 'status@broadcast',
      id: 'DUX' + Date.now(),
    },
    message: {
      contactMessage: { displayName: name, vcard },
    },
  };
}

// 2) Plain text quote (shows custom text inside the quoted bubble)
function textQuote(text, name = BRAND.name) {
  return {
    key: {
      fromMe: false,
      participant: '0@s.whatsapp.net',
      remoteJid: 'status@broadcast',
      id: 'DUX' + Date.now(),
    },
    message: { conversation: text },
    pushName: name,
  };
}

// 3) Send helper
async function sendWithQuote(sock, jid, content, quoted = contactQuote()) {
  const payload = typeof content === 'string' ? { text: content } : content;
  return sock.sendMessage(jid, payload, { quoted });
}

module.exports = { contactQuote, textQuote, sendWithQuote, BRAND };

/* 
Usage in a command:
const { sendWithQuote, textQuote, contactQuote } = require('./fakequote');

// Branded contact-card quote
await sendWithQuote(sock, m.key.remoteJid, '✅ Bot is online!');

// Custom text in the quote bubble
await sendWithQuote(
  sock,
  m.key.remoteJid,
  'Hello from DU-X!',
  textQuote('Powered by Dev Universe Team')
);

// Custom contact name
await sendWithQuote(sock, m.key.remoteJid, 'Done ✅', contactQuote('DU-X BOT')); 
/*
