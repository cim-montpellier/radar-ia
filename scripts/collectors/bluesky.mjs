import { fetchWithRetry, stripMarkup } from '../lib/http.mjs';
import { makeCollectedItem } from './normalize.mjs';

// ONLY getAuthorFeed is allowed (unauthenticated searchPosts returns 403).
const ACTORS = ['simonwillison.net', 'huggingface.co'];

export async function collectBluesky() {
  const items = [];
  for (const actor of ACTORS) {
    const url = `https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed?actor=${encodeURIComponent(actor)}&limit=4`;
    try {
      const res = await fetchWithRetry(url, { timeoutMs: 8000 });
      const data = await res.json();
      const feed = Array.isArray(data.feed) ? data.feed : [];
      for (const entry of feed) {
        const record = entry.post?.record;
        const text = stripMarkup(record?.text ?? '');
        const embedUri = entry.post?.embed?.external?.uri;
        if (!text || !embedUri) continue;
        items.push(
          makeCollectedItem({
            title: text.slice(0, 72),
            creator: `@${actor}`,
            url: embedUri,
            urlType: 'article',
            sourcePlatform: 'Bluesky',
            tags: ['free'],
            metric: 'Post Bluesky',
            score: 79,
            publishedAt: record?.createdAt || new Date().toISOString(),
            summary: text.slice(0, 180),
          })
        );
      }
    } catch {
      // Graceful skip on transient Bluesky failure
    }
  }
  return items;
}
