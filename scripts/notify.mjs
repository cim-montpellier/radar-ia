import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readJsonSafe, writeJsonAtomic } from './lib/http.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../public/data');
const PROJECTS_PATH = path.join(DATA_DIR, 'projects.json');
const STATE_PATH = path.join(DATA_DIR, 'notify-state.json');

async function postJson(url, payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    return res.ok;
  } catch (err) {
    console.warn('Notification webhook error:', err.message);
    return false;
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  const discordWebhook = process.env.DISCORD_WEBHOOK_URL?.trim();
  const tgToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const tgChatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (!discordWebhook && !(tgToken && tgChatId)) {
    console.log('No notification secrets configured; skipping alerts.');
    return;
  }

  const projects = await readJsonSafe(PROJECTS_PATH, []);
  const state = await readJsonSafe(STATE_PATH, { notifiedIds: [] });
  const seen = new Set(Array.isArray(state.notifiedIds) ? state.notifiedIds : []);

  const freshTierS = projects
    .filter((p) => p.tier === 'S' && !seen.has(p.id))
    .slice(0, 5);

  if (freshTierS.length === 0) {
    console.log('No new Tier S entries to notify.');
    return;
  }

  const lines = freshTierS.map(
    (p) => `• **${p.title}** (${p.primaryModel} · ${p.score}/100) — ${p.metric}\n  ${p.url}`
  );
  const text = `🚀 AI Creations Radar — ${freshTierS.length} nouveau(x) projet(s) Tier S :\n${lines.join('\n')}`;

  let delivered = false;
  if (discordWebhook) {
    const ok = await postJson(discordWebhook, { content: text.slice(0, 1950) });
    delivered = delivered || ok;
  }
  if (tgToken && tgChatId) {
    const plain = text.replace(/\*\*/g, '');
    const ok = await postJson(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
      chat_id: tgChatId,
      text: plain.slice(0, 4000),
      disable_web_page_preview: true,
    });
    delivered = delivered || ok;
  }

  if (delivered) {
    for (const p of freshTierS) seen.add(p.id);
    await writeJsonAtomic(STATE_PATH, {
      updatedAt: new Date().toISOString(),
      notifiedIds: [...seen].slice(-300),
    });
    console.log(`Sent alert for ${freshTierS.length} Tier S projects.`);
  }
}

main().catch((err) => {
  console.warn('notify.mjs failed softly:', err.message);
  process.exitCode = 0;
});
