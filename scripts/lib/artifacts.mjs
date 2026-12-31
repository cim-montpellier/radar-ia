import fs from 'node:fs/promises';
import path from 'node:path';
import { escapeXml, safeHttpUrl } from './xml.mjs';

const MODEL_COLORS = {
  'Claude Opus 5.6': '#F59E0B',
  'Claude Fable 5.2': '#D97706',
  'GPT-6.3 Astra': '#10B981',
  'Gemini 4 Neon': '#3B82F6',
  'Gemini 4 Carbon': '#0EA5E9',
  'Kimi K3.2 Flash': '#A855F7',
  'Kimi K3.1 Pro': '#8B5CF6',
  'DeepSeek-V4.1-Flash': '#06B6D4',
  'Multi-modèles': '#EC4899',
};

export function computeStats(projects, generatedAt) {
  const modelCounts = new Map(Object.keys(MODEL_COLORS).map((m) => [m, 0]));
  const catCounts = new Map();
  let directLinksCount = 0;
  let socialPostsCount = 0;
  let tierSCount = 0;
  let tierACount = 0;

  for (const p of projects) {
    modelCounts.set(p.primaryModel, (modelCounts.get(p.primaryModel) ?? 0) + 1);
    catCounts.set(p.category, (catCounts.get(p.category) ?? 0) + 1);
    if (p.urlType === 'social-post') socialPostsCount += 1;
    else directLinksCount += 1;
    if (p.tier === 'S') tierSCount += 1;
    if (p.tier === 'A') tierACount += 1;
  }

  return {
    generatedAt,
    totalProjects: projects.length,
    modelsCount: Object.keys(MODEL_COLORS).length,
    categoriesCount: catCounts.size,
    tierSCount,
    tierACount,
    directLinksCount,
    socialPostsCount,
    byModel: [...modelCounts.entries()]
      .map(([label, count]) => ({ label, count, color: MODEL_COLORS[label] }))
      .sort((a, b) => b.count - a.count),
    byCategory: [...catCounts.entries()]
      .map(([id, count]) => ({ id, count }))
      .sort((a, b) => b.count - a.count),
  };
}

export function buildRssFeed(projects, generatedAt) {
  const latest = [...projects]
    .sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)))
    .slice(0, 40);

  const itemsXml = latest
    .map((p) => {
      const link = safeHttpUrl(p.url);
      if (!link) return '';
      const pubDate = Number.isNaN(Date.parse(p.publishedAt))
        ? new Date(generatedAt).toUTCString()
        : new Date(p.publishedAt).toUTCString();
      const desc = `${p.shortDescription} (${p.primaryModel} · ${p.score}/100${p.metric ? ` · ${p.metric}` : ''})`;
      return [
        '    <item>',
        `      <title>${escapeXml(p.title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="false">${escapeXml(`${p.id}-${p.slug}`)}</guid>`,
        `      <description>${escapeXml(desc)}</description>`,
        `      <category>${escapeXml(p.category)}</category>`,
        `      <author>${escapeXml(p.creator)}</author>`,
        `      <pubDate>${escapeXml(pubDate)}</pubDate>`,
        '    </item>',
      ].join('\n');
    })
    .filter(Boolean)
    .join('\n');

  const lastBuild = new Date(generatedAt).toUTCString();
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0">',
    '  <channel>',
    '    <title>AI Creations Radar</title>',
    '    <link>./#/explore</link>',
    '    <description>Les meilleures créations, jeux vidéo, mondes 3D, recherches scientifiques et SaaS rentables bâtis avec l&apos;IA fin 2026.</description>',
    '    <language>fr</language>',
    `    <lastBuildDate>${escapeXml(lastBuild)}</lastBuildDate>`,
    itemsXml,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
}

export async function writeGeoArtifacts(publicDir, projects, generatedAt) {
  const datePart = String(generatedAt).slice(0, 10);
  const lines = projects.map(
    (p) => `- [${p.title}](${safeHttpUrl(p.url) || '#'}) (${p.primaryModel}, ${p.category}, ${p.score}/100): ${p.shortDescriptionEn}`
  );

  const llmsTxt = [
    '# AI Creations Radar',
    '',
    '> Static editorial directory tracking the best playable games, 3D worlds, scientific breakthroughs, CAD/hardware builds, and revenue-generating SaaS built with late-2026 AI models.',
    '',
    `- Updated: ${generatedAt} (every 12h, Europe/Paris)`,
    `- Verified entries: ${projects.length}`,
    '- RSS Feed: ./feed.xml',
    '- JSON Data: ./data/projects.json',
    '',
    '## All Verified Entries',
    ...lines,
    '',
  ].join('\n');

  const sitemapXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    `  <url><loc>./#/explore</loc><lastmod>${escapeXml(datePart)}</lastmod></url>`,
    `  <url><loc>./#/collections</loc><lastmod>${escapeXml(datePart)}</lastmod></url>`,
    `  <url><loc>./#/favorites</loc><lastmod>${escapeXml(datePart)}</lastmod></url>`,
    `  <url><loc>./#/pipeline</loc><lastmod>${escapeXml(datePart)}</lastmod></url>`,
    '</urlset>',
    '',
  ].join('\n');

  const feedXml = buildRssFeed(projects, generatedAt);

  await fs.writeFile(path.join(publicDir, 'llms.txt'), llmsTxt, 'utf8');
  await fs.writeFile(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');
  await fs.writeFile(path.join(publicDir, 'feed.xml'), feedXml, 'utf8');
}
