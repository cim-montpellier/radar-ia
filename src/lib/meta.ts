import type { Locale, ProjectItem } from '../types/catalog';
import { BADGE_LABELS, CATEGORY_LABELS } from '../data/taxonomy';

const FORTY_EIGHT_HOURS_MS = 48 * 3600 * 1000;

/**
 * Dynamic 48h freshness check strictly based on publishedAt timestamp.
 * Never trusts a hardcoded isNew48h flag from JSON.
 */
export function isProjectNew48h(project: ProjectItem, nowMs = Date.now()): boolean {
  const ts = Date.parse(project.publishedAt);
  if (Number.isNaN(ts)) return false;
  const diff = nowMs - ts;
  return diff >= 0 && diff <= FORTY_EIGHT_HOURS_MS;
}

/**
 * SINGLE canonical metadata label used everywhere (Grid, List, Collections,
 * Detail Modal, and Command Palette) so duplicate labels like "Audio · Audio"
 * can never occur.
 */
export function getCardMetaLabel(project: ProjectItem, locale: Locale): string {
  const categoryLabel = CATEGORY_LABELS[locale][project.category] ?? project.category;
  const secondary = project.primaryModel;
  if (categoryLabel.trim().toLowerCase() === secondary.trim().toLowerCase()) {
    return `${categoryLabel} · ${project.creator}`;
  }
  return `${categoryLabel} · ${secondary}`;
}

export function getPrimaryBadge(
  project: ProjectItem,
  locale: Locale,
  nowMs = Date.now()
): { key: string; label: string; tone: 'emerald' | 'amber' | 'sky' | 'violet' | 'slate' } {
  // Always honor verified revenue first on mature SaaS / directories.
  if (project.tags.includes('revenue-verified')) {
    return { key: 'revenue-verified', label: BADGE_LABELS[locale]['revenue-verified'], tone: 'emerald' };
  }
  if (isProjectNew48h(project, nowMs)) {
    return { key: 'new48h', label: BADGE_LABELS[locale].new48h, tone: 'emerald' };
  }
  if (project.tags.includes('open-source')) {
    return { key: 'open-source', label: BADGE_LABELS[locale]['open-source'], tone: 'sky' };
  }
  if (project.tags.includes('3d-printable')) {
    return { key: '3d-printable', label: BADGE_LABELS[locale]['3d-printable'], tone: 'violet' };
  }
  if (project.tags.includes('prompt-public')) {
    return { key: 'prompt-public', label: BADGE_LABELS[locale]['prompt-public'], tone: 'amber' };
  }
  if (project.tags.includes('local-model')) {
    return { key: 'local-model', label: BADGE_LABELS[locale]['local-model'], tone: 'sky' };
  }
  if (project.tags.includes('playable')) {
    return { key: 'playable', label: BADGE_LABELS[locale].playable, tone: 'slate' };
  }
  return { key: 'free', label: BADGE_LABELS[locale].free, tone: 'slate' };
}
