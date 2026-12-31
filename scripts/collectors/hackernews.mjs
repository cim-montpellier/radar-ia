import { fetchWithRetry, stripMarkup } from '../lib/http.mjs';
import { makeCollectedItem } from './normalize.mjs';

const HN_URL =
  'https://hn.algolia.com/api/v1/search_by_date?query=Opus+5.6+OR+GPT-6.3+OR+Gemini+4+OR+DeepSeek+V4.1+OR+Kimi+K3.2&tags=story&hitsPerPage=8';

export async function collectHackerNews() {
  const res = await fetchWithRetry(HN_URL, { timeoutMs: 8000 });
  const data = await res.json();
  const hits = Array.isArray(data.hits) ? data.hits : [];
  return hits
    .filter((hit) => hit.url && hit.title)
    .map((hit) =>
      makeCollectedItem({
        title: stripMarkup(hit.title).replace(/^Show HN:\s*/i, ''),
        creator: hit.author || 'hn',
        url: hit.url,
        urlType: /github\.com/i.test(hit.url) ? 'github' : 'live-demo',
        sourcePlatform: 'Hacker News',
        tags: ['free'],
        metric: `${hit.points ?? 0} pts HN`,
        score: Math.min(90, 76 + Math.floor((hit.points ?? 0) / 30)),
        publishedAt: hit.created_at || new Date().toISOString(),
        summary: `Découverte Hacker News (${hit.points ?? 0} points).`,
      })
    );
}
