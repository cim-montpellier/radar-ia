import { fetchWithRetry, stripMarkup } from '../lib/http.mjs';
import { makeCollectedItem } from './normalize.mjs';

// Google News RSS captures Reddit indirectly (site:reddit.com) without touching dead reddit.com/.json or .rss
const GNEWS_URL =
  'https://news.google.com/rss/search?q=(site:reddit.com+OR+AI)+(%22Opus+5.6%22+OR+%22GPT-6.3%22+OR+%22Gemini+4%22+OR+%22Kimi+K3.2%22+OR+%22DeepSeek-V4.1%22)&hl=en-US&gl=US&ceid=US:en';
const LOBSTERS_URL = 'https://lobste.rs/t/ai.json';
const SIMON_FEED = 'https://simonwillison.net/atom/everything/';

export async function collectGoogleNewsRss() {
  const items = [];

  try {
    const res = await fetchWithRetry(GNEWS_URL, { accept: 'application/rss+xml', timeoutMs: 8000 });
    const xml = await res.text();
    for (const block of xml.split(/<item>/i).slice(1, 5)) {
      const title = stripMarkup(block.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? '');
      const url = stripMarkup(block.match(/<link>([\s\S]*?)<\/link>/i)?.[1] ?? '');
      const pubDate = stripMarkup(block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i)?.[1] ?? '');
      if (!title || !url) continue;
      items.push(
        makeCollectedItem({
          title,
          creator: 'Google News',
          url,
          urlType: 'article',
          sourcePlatform: 'Google News',
          tags: ['free'],
          metric: 'Article presse',
          score: 80,
          publishedAt: pubDate ? new Date(pubDate).toISOString() : new Date().toISOString(),
          summary: title,
        })
      );
    }
  } catch {
    // Graceful skip
  }

  try {
    const res = await fetchWithRetry(LOBSTERS_URL, { timeoutMs: 8000 });
    const stories = await res.json();
    if (Array.isArray(stories)) {
      for (const s of stories.slice(0, 3)) {
        if (!s.url || !s.title) continue;
        items.push(
          makeCollectedItem({
            title: stripMarkup(s.title),
            creator: s.submitter_user?.username || 'lobste.rs',
            url: s.url,
            urlType: 'article',
            sourcePlatform: 'Lobste.rs',
            tags: ['free'],
            metric: `${s.score ?? 0} pts`,
            score: 79,
            publishedAt: s.created_at || new Date().toISOString(),
            summary: stripMarkup(s.description_plain || s.title),
          })
        );
      }
    }
  } catch {
    // Graceful skip
  }

  try {
    const res = await fetchWithRetry(SIMON_FEED, { accept: 'application/atom+xml', timeoutMs: 8000 });
    const xml = await res.text();
    for (const entry of xml.split(/<entry>/i).slice(1, 3)) {
      const title = stripMarkup(entry.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? '');
      const url = entry.match(/<link[^>]+href="([^"]+)"/i)?.[1] ?? '';
      if (!title || !url) continue;
      items.push(
        makeCollectedItem({
          title,
          creator: 'Simon Willison',
          url,
          urlType: 'article',
          sourcePlatform: 'Simon Willison',
          tags: ['free'],
          metric: 'Note technique',
          score: 81,
          summary: title,
        })
      );
    }
  } catch {
    // Graceful skip
  }

  return items;
}
