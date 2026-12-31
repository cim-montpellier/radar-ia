import { fetchWithRetry } from '../lib/http.mjs';
import { makeCollectedItem } from './normalize.mjs';

const SPACES_URL = 'https://huggingface.co/api/spaces?sort=trendingScore&direction=-1&limit=5';
const MODELS_URL = 'https://huggingface.co/api/models?search=DeepSeek-V4.1&sort=downloads&limit=3';

export async function collectHuggingFace() {
  const items = [];
  try {
    const res = await fetchWithRetry(SPACES_URL, { timeoutMs: 8000 });
    const spaces = await res.json();
    if (Array.isArray(spaces)) {
      for (const sp of spaces) {
        if (!sp.id) continue;
        items.push(
          makeCollectedItem({
            title: sp.id.split('/').pop() || sp.id,
            creator: sp.author || sp.id.split('/')[0] || 'Hugging Face',
            url: `https://huggingface.co/spaces/${sp.id}`,
            urlType: 'live-demo',
            sourcePlatform: 'Hugging Face',
            tags: ['playable', 'free'],
            metric: `${sp.likes ?? 0} likes HF`,
            score: 82,
            publishedAt: sp.lastModified || new Date().toISOString(),
            summary: `Space Hugging Face tendance : ${sp.id}`,
          })
        );
      }
    }
  } catch {
    // Graceful degradation
  }

  try {
    const res = await fetchWithRetry(MODELS_URL, { timeoutMs: 8000 });
    const models = await res.json();
    if (Array.isArray(models)) {
      for (const mod of models) {
        if (!mod.id) continue;
        items.push(
          makeCollectedItem({
            title: mod.id.split('/').pop() || mod.id,
            creator: mod.id.split('/')[0] || 'Hugging Face',
            url: `https://huggingface.co/${mod.id}`,
            urlType: 'download',
            sourcePlatform: 'Hugging Face',
            primaryModel: 'DeepSeek-V4.1-Flash',
            category: 'dev-agents-cyber',
            tags: ['open-source', 'local-model', 'free'],
            metric: `${mod.downloads ?? 0} dl`,
            score: 84,
            publishedAt: mod.lastModified || new Date().toISOString(),
            summary: `Modèle open-weight hébergé sur Hugging Face : ${mod.id}`,
          })
        );
      }
    }
  } catch {
    // Graceful degradation
  }

  return items;
}
