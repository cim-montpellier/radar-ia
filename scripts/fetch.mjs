import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeJsonAtomic } from './lib/http.mjs';
import { collectGithubAwesome } from './collectors/github-awesome.mjs';
import { collectGithubSearch } from './collectors/github-search.mjs';
import { collectHackerNews } from './collectors/hackernews.mjs';
import { collectProductHunt } from './collectors/producthunt.mjs';
import { collectYouTubeRss } from './collectors/youtube-rss.mjs';
import { collectItchRss } from './collectors/itch-rss.mjs';
import { collectBluesky } from './collectors/bluesky.mjs';
import { collectHuggingFace } from './collectors/huggingface.mjs';
import { collectGoogleNewsRss } from './collectors/google-news-rss.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAW_OUT = path.resolve(__dirname, '../.cache/raw-items.json');

const COLLECTORS = [
  { id: 'github-awesome', name: 'GitHub Awesome Lists', endpoint: 'raw.githubusercontent.com + fxtwitter/oembed', fn: collectGithubAwesome },
  { id: 'github-search', name: 'GitHub REST Search', endpoint: 'api.github.com/search/repositories', fn: collectGithubSearch },
  { id: 'hackernews', name: 'Hacker News Algolia', endpoint: 'hn.algolia.com/api/v1/search_by_date', fn: collectHackerNews },
  { id: 'producthunt', name: 'Product Hunt RSS', endpoint: 'producthunt.com/feed', fn: collectProductHunt },
  { id: 'youtube-rss', name: 'YouTube Atom RSS', endpoint: 'youtube.com/feeds/videos.xml', fn: collectYouTubeRss },
  { id: 'itch-rss', name: 'itch.io Tag RSS', endpoint: 'itch.io/games/tag-{ai,claude,threejs,procedural}.xml', fn: collectItchRss },
  { id: 'bluesky', name: 'Bluesky Author Feeds', endpoint: 'public.api.bsky.app getAuthorFeed', fn: collectBluesky },
  { id: 'huggingface', name: 'Hugging Face Spaces & Models', endpoint: 'huggingface.co/api/spaces & models', fn: collectHuggingFace },
  { id: 'google-news-rss', name: 'Google News RSS + Lobste.rs', endpoint: 'news.google.com/rss (incl. site:reddit.com)', fn: collectGoogleNewsRss },
];

export async function runFetch() {
  const items = [];
  const sources = [];

  const settled = await Promise.allSettled(
    COLLECTORS.map(async (collector) => {
      const started = Date.now();
      const rows = await collector.fn();
      return { collector, rows, latencyMs: Date.now() - started };
    })
  );

  settled.forEach((result, idx) => {
    const meta = COLLECTORS[idx];
    if (result.status === 'fulfilled') {
      const count = result.value.rows.length;
      items.push(...result.value.rows);
      sources.push({
        id: meta.id,
        name: meta.name,
        endpoint: meta.endpoint,
        status: count > 0 ? 'ok' : 'cache',
        itemsCount: count,
        latencyMs: result.value.latencyMs,
      });
    } else {
      sources.push({
        id: meta.id,
        name: meta.name,
        endpoint: meta.endpoint,
        status: 'degraded',
        itemsCount: 0,
        latencyMs: 0,
        error: result.reason instanceof Error ? result.reason.message : String(result.reason),
      });
    }
  });

  return { fetchedAt: new Date().toISOString(), items, sources };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const payload = await runFetch();
  await writeJsonAtomic(RAW_OUT, payload);
  console.log(`Collected ${payload.items.length} raw entries across ${payload.sources.length} sources.`);
}
