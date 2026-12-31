import { slugify } from '../lib/dedupe.mjs';

export function inferModel(text) {
  const s = String(text ?? '').toLowerCase();
  if (s.includes('fable 5.2') || s.includes('fable')) return 'Claude Fable 5.2';
  if (s.includes('opus 5.6') || s.includes('claude')) return 'Claude Opus 5.6';
  if (s.includes('gpt-6.3') || s.includes('astra')) return 'GPT-6.3 Astra';
  if (s.includes('carbon')) return 'Gemini 4 Carbon';
  if (s.includes('gemini 4') || s.includes('neon') || s.includes('hydrogen')) return 'Gemini 4 Neon';
  if (s.includes('kimi k3.2')) return 'Kimi K3.2 Flash';
  if (s.includes('kimi k3.1') || s.includes('kimi')) return 'Kimi K3.1 Pro';
  if (s.includes('deepseek')) return 'DeepSeek-V4.1-Flash';
  return 'Multi-modèles';
}

export function inferCategory(text) {
  const s = String(text ?? '').toLowerCase();
  if (/(race|rally|flight|surf|snowboard|driving|car)/.test(s)) return 'racing-flight';
  if (/(manhattan|san francisco|paris|city|ville|town|world|skyline|ruhrside)/.test(s)) return 'worlds-3d';
  if (/(cad|pcb|3d print|fdm|cargo plane|hardware|scooter|flight stick)/.test(s)) return 'cad-hardware';
  if (/(bridge|physics|engine|lean|fermat|theorem|science|molecule)/.test(s)) return 'science-physics';
  if (/(mrr|saas|stripe|revenue|paid|business)/.test(s)) return 'business-saas';
  if (/(blender|video|audio|music|hendrix|tab|cake|anim|cinema)/.test(s)) return 'cinema-audio';
  if (/(game|mmorpg|fps|minecraft|sandworm|aftershock|tiki|park|play)/.test(s)) return 'games-action';
  return 'dev-agents-cyber';
}

export function githubOgImage(url) {
  const match = String(url ?? '').match(/^https?:\/\/(?:www\.)?github\.com\/([^/]+)\/([^/?#]+)/i);
  if (!match) return null;
  return `https://opengraph.githubassets.com/1/${match[1]}/${match[2].replace(/\.git$/i, '')}`;
}

export function makeCollectedItem(raw) {
  const text = `${raw.title ?? ''} ${raw.summary ?? ''}`;
  const model = raw.primaryModel || inferModel(text);
  const category = raw.category || inferCategory(text);
  const score = Number.isFinite(raw.score) ? raw.score : 82;
  const tier = score >= 90 ? 'S' : score >= 80 ? 'A' : score >= 70 ? 'B' : 'C';
  return {
    id: raw.id || slugify(raw.title).slice(0, 16),
    slug: slugify(raw.title),
    title: String(raw.title ?? '').trim(),
    creator: String(raw.creator || 'communaute'),
    category,
    primaryModel: model,
    stack: Array.isArray(raw.stack) ? raw.stack.slice(0, 4) : [],
    url: raw.url,
    urlType: raw.urlType || 'article',
    repoUrl: raw.repoUrl,
    sourcePlatform: raw.sourcePlatform || 'Web',
    imageUrl: raw.imageUrl ?? githubOgImage(raw.url),
    tags: Array.isArray(raw.tags) ? raw.tags.slice(0, 3) : ['free'],
    metric: String(raw.metric || raw.sourcePlatform || 'Vérifié'),
    score,
    tier,
    publishedAt: raw.publishedAt || new Date().toISOString(),
    isNew48h: true,
    shortDescription: String(raw.shortDescription || raw.summary || raw.title).slice(0, 200),
    shortDescriptionEn: String(raw.shortDescriptionEn || raw.summary || raw.title).slice(0, 200),
  };
}
