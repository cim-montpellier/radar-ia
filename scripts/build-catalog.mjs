import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runFetch } from './fetch.mjs';
import { dedupeProjects } from './lib/dedupe.mjs';
import { enrichProjects } from './enrich.mjs';
import { validateWithAntiRegression } from './lib/schema.mjs';
import { computeStats, writeGeoArtifacts } from './lib/artifacts.mjs';
import { readJsonSafe, writeJsonAtomic } from './lib/http.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '../public');
const DATA_DIR = path.join(PUBLIC_DIR, 'data');

const PROJECTS_PATH = path.join(DATA_DIR, 'projects.json');
const HEALTH_PATH = path.join(DATA_DIR, 'sources-health.json');
const STATS_PATH = path.join(DATA_DIR, 'stats.json');
const META_PATH = path.join(DATA_DIR, 'meta.json');

async function buildCatalog() {
  const previousProjects = await readJsonSafe(PROJECTS_PATH, []);
  const generatedAt = new Date().toISOString();

  let fetched;
  try {
    fetched = await runFetch();
  } catch (error) {
    console.warn('Fetch failed; preserving existing snapshot:', error.message);
    return;
  }

  const rawManual = await readJsonSafe(path.resolve(__dirname, './config/manual-seeds.json'), []);
  const manualSeeds = Array.isArray(rawManual) ? rawManual.filter((item) => item && item.id && item.url) : [];

  const merged = dedupeProjects([...previousProjects, ...manualSeeds, ...fetched.items])
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
    .slice(0, 80);

  const enriched = await enrichProjects(merged, { batchSize: 25 });
  const validation = validateWithAntiRegression(enriched.items, previousProjects);

  if (!validation.ok) {
    console.warn(validation.reason);
    return;
  }

  const stats = computeStats(validation.items, generatedAt);
  const health = {
    generatedAt,
    timezone: 'Europe/Paris',
    scheduleLabel: '05h17 & 17h17 (Europe/Paris)',
    cron: '17 4,16 * * *',
    sources: fetched.sources,
    blockedExcluded: [
      'reddit.com/.../.json & .rss',
      'nitter.*',
      'public.api.bsky.app searchPosts (403)',
      'X API v2 (paid)',
      'gemini-2.5-* / gemini-4-argon (deprecated)',
    ],
  };

  const meta = {
    generatedAt,
    totalProjects: validation.items.length,
    modelsCount: stats.modelsCount,
    enrichmentMode: enriched.mode,
    enrichmentModel: enriched.modelUsed,
    batchSize: enriched.batchSize,
    modelCascade: ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.5-flash-lite'],
    cron: '17 4,16 * * *',
    timezone: 'Europe/Paris',
    scheduleLabel: '05h17 & 17h17 (Europe/Paris)',
    storageBranch: 'data-store',
    validation: 'zod-anti-regression-50pct',
    fallbackUsed: false,
  };

  await writeJsonAtomic(PROJECTS_PATH, validation.items);
  await writeJsonAtomic(HEALTH_PATH, health);
  await writeJsonAtomic(STATS_PATH, stats);
  await writeJsonAtomic(META_PATH, meta);
  await writeGeoArtifacts(PUBLIC_DIR, validation.items, generatedAt);

  console.log(`Catalog synced: ${validation.items.length} verified entries (${enriched.mode}).`);
}

buildCatalog().catch((error) => {
  console.error('Pipeline error:', error);
  process.exitCode = 1;
});
