import { fetchWithRetry, stripMarkup } from '../lib/http.mjs';
import { makeCollectedItem } from './normalize.mjs';

const ITCH_TAGS = ['ai', 'claude', 'threejs', 'procedural'];

export async function collectItchRss() {
  const items = [];
  for (const tag of ITCH_TAGS) {
    const feedUrl = `https://itch.io/games/tag-${tag}.xml`;
    try {
      const res = await fetchWithRetry(feedUrl, { accept: 'application/rss+xml', timeoutMs: 8000 });
      const xml = await res.text();
      for (const item of xml.split(/<item>/i).slice(1, 3)) {
        const title = stripMarkup(item.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? '');
        const url = stripMarkup(item.match(/<link>([\s\S]*?)<\/link>/i)?.[1] ?? '');
        const desc = stripMarkup(item.match(/<description>([\s\S]*?)<\/description>/i)?.[1] ?? '');
        const pubDate = stripMarkup(item.match(/<pubDate>([\s\S]*?)<\/pubDate>/i)?.[1] ?? '');
        if (!title || !url) continue;
        items.push(
          makeCollectedItem({
            title,
            creator: 'itch.io',
            url,
            urlType: 'live-demo',
            sourcePlatform: 'itch.io',
            category: 'games-action',
            tags: ['playable', 'free'],
            metric: `itch.io · #${tag}`,
            score: 81,
            publishedAt: pubDate ? new Date(pubDate).toISOString() : new Date().toISOString(),
            summary: desc || title,
          })
        );
      }
    } catch {
      // Skip failing tag feed cleanly
    }
  }
  return items;
}
