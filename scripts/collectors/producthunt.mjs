import { fetchWithRetry, stripMarkup } from '../lib/http.mjs';
import { makeCollectedItem } from './normalize.mjs';

const PH_FEED = 'https://www.producthunt.com/feed';

export async function collectProductHunt() {
  const res = await fetchWithRetry(PH_FEED, { accept: 'application/atom+xml', timeoutMs: 8000 });
  const xml = await res.text();
  const entries = xml.split(/<entry>/i).slice(1, 7);
  return entries
    .map((entry) => {
      const title = stripMarkup(entry.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? '');
      const url = entry.match(/<link[^>]+href="([^"]+)"/i)?.[1] ?? '';
      const summary = stripMarkup(entry.match(/<content[^>]*>([\s\S]*?)<\/content>/i)?.[1] ?? '');
      const updated = stripMarkup(entry.match(/<updated>([\s\S]*?)<\/updated>/i)?.[1] ?? '');
      if (!title || !url) return null;
      return makeCollectedItem({
        title,
        creator: 'Product Hunt',
        url,
        urlType: 'app',
        sourcePlatform: 'Product Hunt',
        tags: ['free'],
        metric: 'Launch PH',
        score: 79,
        summary: summary || title,
        publishedAt: updated || new Date().toISOString(),
      });
    })
    .filter(Boolean);
}
