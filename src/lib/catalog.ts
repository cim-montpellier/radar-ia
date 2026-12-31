import type { CatalogFilters, ProjectItem, ScoreBreakdown } from '../types/catalog';
import { escapeCsvCell } from './security';

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function scoreProjectMatch(project: ProjectItem, normalizedQuery: string): number {
  if (!normalizedQuery) return 1;
  const terms = normalizedQuery.split(/\s+/).filter(Boolean);
  const title = normalizeText(project.title);
  const creator = normalizeText(project.creator);
  const model = normalizeText(project.primaryModel);
  const category = normalizeText(project.category);
  const stack = normalizeText(project.stack.join(' '));
  const metric = normalizeText(project.metric);
  const desc = normalizeText(`${project.shortDescription} ${project.shortDescriptionEn}`);
  const tags = normalizeText(project.tags.join(' '));

  let score = 0;
  for (const term of terms) {
    let matched = false;
    if (title.includes(term)) {
      score += title.startsWith(term) ? 10 : 7;
      matched = true;
    }
    if (creator.includes(term) || model.includes(term)) {
      score += 5;
      matched = true;
    }
    if (stack.includes(term) || tags.includes(term) || category.includes(term) || metric.includes(term)) {
      score += 3;
      matched = true;
    }
    if (desc.includes(term)) {
      score += 2;
      matched = true;
    }
    if (!matched) return 0;
  }
  return score;
}

export function filterAndSortProjects(
  projects: ProjectItem[],
  filters: CatalogFilters,
  favoriteSlugs: string[] = []
): ProjectItem[] {
  const q = normalizeText(filters.query);
  const badge = filters.badge ?? 'all';
  const scored: Array<{ item: ProjectItem; score: number }> = [];

  for (const item of projects) {
    if (filters.category !== 'all' && item.category !== filters.category) continue;
    if (filters.model !== 'all' && item.primaryModel !== filters.model) continue;
    if (filters.urlType !== 'all' && item.urlType !== filters.urlType) continue;

    if (badge === 'favorites' && !favoriteSlugs.includes(item.slug)) continue;
    if (badge === 'downloadable' && item.urlType !== 'github' && item.urlType !== 'download') continue;
    if (
      badge !== 'all' &&
      badge !== 'favorites' &&
      badge !== 'downloadable' &&
      !item.tags.includes(badge)
    ) {
      continue;
    }

    const score = scoreProjectMatch(item, q);
    if (score === 0) continue;
    scored.push({ item, score });
  }

  scored.sort((a, b) => {
    if (q && b.score !== a.score) return b.score - a.score;
    if (filters.sort === 'recent') return b.item.publishedAt.localeCompare(a.item.publishedAt);
    if (filters.sort === 'title') return a.item.title.localeCompare(b.item.title);
    return b.item.score - a.item.score || b.item.publishedAt.localeCompare(a.item.publishedAt);
  });

  return scored.map((entry) => entry.item);
}

export function computeCategoryCounts(projects: ProjectItem[]): Record<string, number> {
  const counts: Record<string, number> = { all: projects.length };
  for (const p of projects) {
    counts[p.category] = (counts[p.category] ?? 0) + 1;
  }
  return counts;
}

export function getRelatedProjects(
  projects: ProjectItem[],
  target: ProjectItem,
  limit = 3
): ProjectItem[] {
  return projects
    .filter((item) => item.slug !== target.slug)
    .map((item) => {
      let affinity = 0;
      if (item.category === target.category) affinity += 3;
      if (item.primaryModel === target.primaryModel) affinity += 2;
      const sharedTags = item.tags.filter((tag) => target.tags.includes(tag)).length;
      affinity += sharedTags;
      return { item, affinity };
    })
    .sort((a, b) => b.affinity - a.affinity || b.item.score - a.item.score)
    .slice(0, limit)
    .map((entry) => entry.item);
}

export function getScoreBreakdown(project: ProjectItem): ScoreBreakdown {
  if (project.scoreBreakdown) return project.scoreBreakdown;
  const base = project.score;
  return {
    craft: Math.min(100, base + 1),
    originality: Math.max(60, base),
    utility: Math.max(60, base - 3),
    proof: Math.max(60, base - 1),
    momentum: Math.min(100, base + 2),
  };
}

export function getHoursSince(isoDate: string): number {
  const ts = Date.parse(isoDate);
  if (Number.isNaN(ts)) return 1;
  const diffHours = Math.max(1, Math.round((Date.now() - ts) / (1000 * 60 * 60)));
  return Math.min(diffHours, 720);
}

export function projectToMarkdown(project: ProjectItem, locale: 'fr' | 'en'): string {
  const desc = locale === 'fr' ? project.shortDescription : project.shortDescriptionEn;
  return [
    `### ${project.title} (${project.tier} · ${project.score}/100)`,
    `- **Model**: ${project.primaryModel} | **Category**: ${project.category}`,
    `- **Metric**: ${project.metric || '—'} | **Creator**: ${project.creator}`,
    `- **Link**: ${project.url}`,
    '',
    desc,
  ].join('\n');
}

export function comparisonToMarkdown(projects: ProjectItem[], locale: 'fr' | 'en'): string {
  const header = `| Projet | Modèle | Score | Métrique | Lien |\n| --- | --- | --- | --- | --- |`;
  const rows = projects.map(
    (p) => `| ${p.title} | ${p.primaryModel} | ${p.tier} · ${p.score}/100 | ${p.metric || '—'} | [Source](${p.url}) |`
  );
  return [`## AI Creations Radar — ${locale === 'fr' ? 'Comparatif' : 'Comparison'}`, '', header, ...rows].join('\n');
}

export function projectsToCsv(projects: ProjectItem[], locale: 'fr' | 'en'): string {
  const head = ['id', 'title', 'creator', 'category', 'primaryModel', 'score', 'tier', 'metric', 'urlType', 'url', 'description'];
  const rows = projects.map((p) =>
    [
      p.id,
      p.title,
      p.creator,
      p.category,
      p.primaryModel,
      String(p.score),
      p.tier,
      p.metric,
      p.urlType,
      p.url,
      locale === 'fr' ? p.shortDescription : p.shortDescriptionEn,
    ]
      .map(escapeCsvCell)
      .join(',')
  );
  return [head.join(','), ...rows].join('\n');
}
