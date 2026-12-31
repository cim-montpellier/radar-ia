import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { computeStats, writeGeoArtifacts } from './lib/artifacts.mjs';
import { readJsonSafe, writeJsonAtomic } from './lib/http.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '../public');
const DATA_DIR = path.join(PUBLIC_DIR, 'data');

async function main() {
  const projects = await readJsonSafe(path.join(DATA_DIR, 'projects.json'), []);
  const prevMeta = await readJsonSafe(path.join(DATA_DIR, 'meta.json'), {});
  const generatedAt = prevMeta.generatedAt || new Date().toISOString();

  const stats = computeStats(projects, generatedAt);
  const meta = {
    ...prevMeta,
    generatedAt,
    totalProjects: projects.length,
    modelsCount: stats.modelsCount,
  };

  await writeJsonAtomic(path.join(DATA_DIR, 'stats.json'), stats);
  await writeJsonAtomic(path.join(DATA_DIR, 'meta.json'), meta);
  await writeGeoArtifacts(PUBLIC_DIR, projects, generatedAt);

  console.log(`Artifacts rebuilt for ${projects.length} projects (stats, meta, llms.txt, sitemap.xml, feed.xml).`);
}

main().catch((err) => {
  console.error('build-artifacts error:', err);
  process.exitCode = 1;
});
