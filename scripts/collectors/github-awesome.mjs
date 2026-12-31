import { fetchWithRetry, stripMarkup } from '../lib/http.mjs';
import { makeCollectedItem } from './normalize.mjs';

const AWESOME_REPOS = [
  'flowith-ai/awesome-gpt-6.3-astra',
  'fengyiqicoder/awesome-opus-5.6',
  'JackChen-me/awesome-claude-opus-5.6-games',
  'yihui-dev/awesome-kimi-k3-1-videos',
  'witnesstodark/broken-sky',
];

function extractLinksFromMarkdown(md) {
  const regex = /\[([^\]]{4,80})\]\((https?:\/\/[^)\s]+)\)/g;
  const results = [];
  let match;
  while ((match = regex.exec(md)) !== null && results.length < 6) {
    const [, title, url] = match;
    if (/badges|shields\.io|LICENSE|CONTRIBUTING/i.test(url)) continue;
    results.push({ title: stripMarkup(title), url });
  }
  return results;
}

export async function collectGithubAwesome() {
  const items = [];
  for (const repo of AWESOME_REPOS) {
    const rawUrl = `https://raw.githubusercontent.com/${repo}/HEAD/README.md`;
    try {
      const res = await fetchWithRetry(rawUrl, { accept: 'text/plain', timeoutMs: 8000 });
      const md = await res.text();
      for (const link of extractLinksFromMarkdown(md)) {
        const isX = /^https?:\/\/(x\.com|twitter\.com)\//i.test(link.url);
        const isGh = /^https?:\/\/github\.com\//i.test(link.url);
        items.push(
          makeCollectedItem({
            title: link.title,
            creator: repo.split('/')[0],
            url: link.url,
            urlType: isX ? 'social-post' : isGh ? 'github' : 'live-demo',
            sourcePlatform: 'X / Awesome',
            tags: isGh ? ['open-source'] : ['playable'],
            score: 85,
          })
        );
      }
    } catch {
      // Single awesome list failure degrades gracefully
    }
  }
  return items;
}
