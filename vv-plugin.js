// plugins/vv.js
'use strict';

const MAX_BYTES = 64 * 1024 * 1024;
const SEND_TO_SELF = false; // true = send recovered media to your own chat instead of the current chat

// @dnuzi/baileys is documented with ESM imports, so load it in a way that works from CommonJS too
let _baileys = null;
async function loadBaileys() {
  if (_baileys) return _baileys;
  try { _baileys = require('@dnuzi/baileys'); }
  catch (_) { _baileys = await import('@dnuzi/baileys'); }
  return _baileys;
}

function unwrap(msg) {
  let cur = msg;
  for (let i = 0; i < 8 && cur; i++) {
    const inner = cur.viewOnceMessageV2?.message
      || cur.viewOnceMessageV2Extension?.message
      || cur.viewOnceMessage?.message
      || cur.ephemeralMessage?.message
      || cur.documentWithCaptionMessage?.message
      || cur.editedMessage?.message;
    if (!inner) break;
    cur = inner;
  }
  return cur || null;
}

function findMedia(content) {
  if (!content) return null;
  if (content.imageMessage) return { kind: 'image', node: content.imageMessage };
  if (content.videoMessage) return { kind: 'video', node: content.videoMessage };
  if (content.audioMessage) return { kind: 'audio', node: content.audioMessage };
  return null;
}

const num = (v) => (v && typeof v === 'object' && typeof v.toNumber === 'function' ? v.toNumber() : Number(v) || 0);

function buildPayload(kind, buffer, node = {}) {
  const caption = '👁️ *Recovered* ✅';
  if (kind === 'image') return { image: buffer, caption };
  if (kind === 'video') return { video: buffer, caption, mimetype: 'video/mp4' };
  return { audio: buffer, mimetype: node.mimetype || 'audio/mpeg', ptt: Boolean(node.ptt) };
}

module.exports = {
  command: 'vv',
  aliases: ['viewonce', 'unlock'],
  category: 'tools',
  description: 'Recover a view-once photo, video or voice note',
  usage: '.vv (reply to a view-once)',

  async handler(sock, message, args, context = {}) {
    const chatId = context.chatId || message.key.remoteJid;
    const selfJid = sock.user.id.split(':')[0] + '@s.whatsapp.net';
    const target = SEND_TO_SELF ? selfJid : chatId;
    const q = { quoted: message };

    const say = (text) => sock.sendMessage(chatId, { text }, q);
    const react = (e) => sock.sendMessage(chatId, { react: { text: e, key: message.key } }).catch(() => {});

    const root = unwrap(message.message);
    const ci = root?.extendedTextMessage?.contextInfo
      || root?.imageMessage?.contextInfo
      || root?.videoMessage?.contextInfo;
    if (!ci?.quotedMessage) return say('📌 *Usage:* reply to a view-once photo, video or voice note with .vv');

    // 1) Optional local cache (same hook as the original plugin)
    try {
      const cached = require('../lib/vvCache').get(ci.stanzaId);
      if (cached) {
        await react('⏳');
        await sock.sendMessage(target, buildPayload(cached.kind, cached.buffer, cached), q);
        return react('✅');
      }
    } catch (_) {}

    await react('⏳');

    // 2) Built-in @dnuzi/baileys decryptViewOnce (uses sock.viewOnceCache)
    try {
      const opened = await sock.decryptViewOnce(message);
      if (opened?.text) {
        await sock.sendMessage(target, { text: opened.text }, q);
        return react('✅');
      }
      if (opened?.buffer?.length) {
        await sock.sendMessage(target, buildPayload(opened.kind, opened.buffer, opened), q);
        return react('✅');
      }
    } catch (err) {
      console.error('[vv] decryptViewOnce failed, trying manual download:', err.message);
    }

    // 3) Manual fallback: load the original message, then download it
    const { downloadMediaMessage, downloadContentFromMessage } = await loadBaileys();

    const sources = [];
    try {
      const store = require('../lib/lightweight_store');
      const orig = await store.loadMessage(chatId, ci.stanzaId);
      if (orig?.message) sources.push({ key: orig.key, content: unwrap(orig.message) });
    } catch (_) {}
    sources.push({
      key: { remoteJid: chatId, id: ci.stanzaId, participant: ci.participant, fromMe: false },
      content: unwrap(ci.quotedMessage)
    });

    const usable = sources.map((x) => ({ ...x, media: findMedia(x.content) })).filter((x) => x.media);
    if (!usable.length) {
      await react('❌');
      return say('❌ *No photo, video or audio found in that message.*');
    }

    const media = usable[0].media;
    if (num(media.node.fileLength) > MAX_BYTES) {
      await react('❌');
      return say('❌ *Media too big (max 64 MB).*');
    }

    let buffer = null;
    for (const src of usable) {
      const msg = { key: src.key, message: src.content };
      try {
        buffer = await downloadMediaMessage(msg, 'buffer', {}, { reuploadRequest: sock.updateMediaMessage });
      } catch (_) {
        try { buffer = await downloadMediaMessage(msg, 'buffer', {}); } catch (_) {}
        if ((!buffer || !buffer.length) && typeof downloadContentFromMessage === 'function') {
          try {
            const chunks = [];
            for await (const c of await downloadContentFromMessage(src.media.node, src.media.kind)) chunks.push(c);
            buffer = Buffer.concat(chunks);
          } catch (_) {}
        }
      }
      if (buffer && buffer.length) break;
    }

    if (!buffer || !buffer.length) {
      await react('❌');
      return say('❌ *Could not download this media (expired, already opened, or its key was never received).*');
    }

    await sock.sendMessage(target, buildPayload(media.kind, buffer, media.node), q);
    await react('✅');
  },
};
