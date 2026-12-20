<div align="center">

# 🆓 Free Codes

**Free, ready-to-use plugins and helpers for WhatsApp bots built on Baileys.**

Made by [Abduxz](https://abduxz.zone.id) · Powered by Dev Universe Team

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)
![Baileys](https://img.shields.io/badge/Baileys-supported-25D366?logo=whatsapp&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-blue)
![PRs](https://img.shields.io/badge/PRs-welcome-brightgreen)

</div>

---

## 📦 What's inside

| File | Description |
| --- | --- |
| [`vv-plugin.js`](./vv-plugin.js) | View Once unlock plugin. Reply to a View Once photo, video or audio and the bot sends it back as a normal message. |
| [`fakequote.js`](./fakequote.js) | Helper functions for branded quoted replies (contact card and text style). |

More plugins will be added over time.

---

## ⚙️ Requirements

- Node.js 18 or newer
- A working WhatsApp bot built on [Baileys](https://github.com/WhiskeySockets/Baileys)

---

## 🚀 Installation

```bash
# 1. Clone the repository
git clone https://github.com/Abduxz-2/Free-codes.git

# 2. Copy the file you want into your bot's plugins folder
cp Free-codes/vv-plugin.js /path/to/your-bot/plugins/

# 3. Restart your bot
```

---

## 🔓 VV Unlock Plugin

**Usage**

1. Reply to a View Once message.
2. Send the command:

```
.vv
```

3. The bot sends the media back as a normal message.

> Change the command or prefix inside the file to match your bot.

---

## 💬 Fake Quote Helper

Adds branded quoted replies to your bot's messages.

```js
const { sendWithQuote, textQuote, contactQuote } = require('./fakequote');

// Branded contact-card quote
await sendWithQuote(sock, m.key.remoteJid, '✅ Bot is online!');

// Custom text inside the quote bubble
await sendWithQuote(
  sock,
  m.key.remoteJid,
  'Hello from DU-X!',
  textQuote('Powered by Dev Universe Team')
);

// Custom contact name
await sendWithQuote(sock, m.key.remoteJid, 'Done ✅', contactQuote('DU-X BOT'));
```

**Setup:** open `fakequote.js` and set your own name and number in the `BRAND` object (number without `+` and without a leading `0`).

---

## ⚠️ Disclaimer

These tools are shared for learning and for use on your own bots.

- Use the View Once plugin responsibly and respect other people's privacy.
- Do not use the quote helper to impersonate other people or to scam anyone.
- This project is not affiliated with or endorsed by WhatsApp or Meta.
- You are responsible for how you use this code.

---

## 🤝 Contributing

Found a bug or have an idea? Open an issue or send a pull request.

1. Fork the repository
2. Create your branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m "Add my feature"`
4. Push and open a pull request

---

## 📩 Contact

- 🌐 Website: [abduxz.zone.id](https://abduxz.zone.id)
- 💬 WhatsApp: [wa.me/94XXXXXXXXX](https://wa.me/94XXXXXXXXX)
- 📢 WhatsApp Channel: Abduxz Ofc
- 👤 Developer: @abduxz

---

<div align="center">

⭐ If this helped you, give the repo a star!

**Made with ❤️ by Abduxz · Dev Universe Team**

</div>

