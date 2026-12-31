import { fetchWithRetry, stripMarkup } from '../lib/http.mjs';
import { githubOgImage, makeCollectedItem } from './normalize.mjs';

const SEARCH_URL =
  'https://api.github.com/search/repositories?q=%22opus%205.6%22+OR+%22gpt-6.3%22+OR+%22gemini%204%22+OR+%22deepseek-v4.1%22&sort=updated&order=desc&per_page=8';

export async function collectGithubSearch() {
  const headers = process.env.GITHUB_TOKEN
    ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
    : {};
  const res = await fetchWithRetry(SEARCH_URL, { headers, timeoutMs: 9000 });
  const data = await res.json();
  const repos = Array.isArray(data.items) ? data.items : [];
  return repos.map((repo) =>
    makeCollectedItem({
      title: repo.name,
      creator: repo.owner?.login || 'github',
      url: repo.html_url,
      repoUrl: repo.html_url,
      urlType: 'github',
      sourcePlatform: 'GitHub',
      imageUrl: githubOgImage(repo.html_url),
      stack: [repo.language || 'TypeScript', ...(repo.topics ?? []).slice(0, 2)],
      tags: ['open-source'],
      metric: `${Number(repo.stargazers_count ?? 0)} ★`,
      score: Math.min(94, 78 + Math.floor(Math.log10((repo.stargazers_count ?? 1) + 1) * 4)),
      summary: stripMarkup(repo.description || repo.name),
      publishedAt: repo.updated_at || new Date().toISOString(),
    })
  );
}
