import test from 'node:test';
import assert from 'node:assert/strict';
import type { ProjectItem } from '../types/catalog';
import { getCardMetaLabel, getPrimaryBadge, isProjectNew48h } from './meta';
import { escapeXml, safeExternalUrl } from './security';
import { generateCoverSvg, getCoverConfig } from './coverGenerator';

const BASE_PROJECT: ProjectItem = {
  id: '06',
  slug: 'little-wing',
  title: 'Little Wing',
  creator: '@gakonst',
  category: 'cinema-audio',
  primaryModel: 'GPT-6.3 Astra',
  stack: ['Audio/Vidéo natif'],
  url: 'https://gpt63-astra-cases.netlify.app',
  urlType: 'live-demo',
  sourcePlatform: 'GitHub',
  tags: ['prompt-public'],
  metric: '1,5M vues',
  score: 94,
  tier: 'S',
  publishedAt: '2026-12-20T16:00:00Z',
  shortDescription: 'Transcription note à note.',
  shortDescriptionEn: 'Note-for-note transcription.',
};

test('getCardMetaLabel always formats strictly {categoryLabel} · {primaryModel} without duplicates', () => {
  const labelFr = getCardMetaLabel(BASE_PROJECT, 'fr');
  assert.equal(labelFr, 'Vidéo, Audio & Anim · GPT-6.3 Astra');
  const [left, right] = labelFr.split(' · ');
  assert.notEqual(left.toLowerCase(), right.toLowerCase());

  const labelEn = getCardMetaLabel(BASE_PROJECT, 'en');
  assert.equal(labelEn, 'Video, Audio & Anim · GPT-6.3 Astra');
});

test('isProjectNew48h computes strictly from publishedAt and ignores hardcoded isNew48h', () => {
  const now = Date.parse('2026-12-31T12:00:00Z');
  assert.equal(isProjectNew48h({ ...BASE_PROJECT, publishedAt: '2026-12-30T12:00:00Z', isNew48h: false }, now), true);
  assert.equal(isProjectNew48h({ ...BASE_PROJECT, publishedAt: '2026-04-01T10:00:00Z', isNew48h: true }, now), false);
});

test('getPrimaryBadge prioritizes revenue-verified over new48h on mature SaaS like TrustMRR', () => {
  const now = Date.parse('2026-12-31T12:00:00Z');
  const trustMrr: ProjectItem = {
    ...BASE_PROJECT,
    id: '03',
    slug: 'trustmrr',
    title: 'TrustMRR',
    tags: ['revenue-verified'],
    publishedAt: '2026-12-31T10:00:00Z',
    isNew48h: true,
  };
  assert.equal(getPrimaryBadge(trustMrr, 'fr', now).label, 'Revenu vérifié');
  assert.equal(getPrimaryBadge({ ...BASE_PROJECT, publishedAt: '2026-12-30T12:00:00Z' }, 'fr', now).label, 'Nouveau 48h');
  assert.equal(getPrimaryBadge({ ...BASE_PROJECT, tags: ['open-source'] }, 'fr', now).label, 'Open-Source');
  assert.equal(getPrimaryBadge({ ...BASE_PROJECT, tags: ['prompt-public'] }, 'fr', now).label, 'Prompt public');
});

test('safeExternalUrl blocks javascript/data schemes and escapeXml neutralizes XSS', () => {
  assert.equal(safeExternalUrl('https://github.com/openai'), 'https://github.com/openai');
  assert.equal(safeExternalUrl('javascript:alert(1)'), '#');
  assert.equal(safeExternalUrl('data:text/html,<script>alert(1)</script>'), '#');
  assert.equal(escapeXml('<script>"a&b\'</script>'), '&lt;script&gt;&quot;a&amp;b&apos;&lt;/script&gt;');
});

test('coverGenerator produces visually distinct SVGs for adjacent same-model same-category cards', () => {
  const manhattan: ProjectItem = {
    ...BASE_PROJECT,
    id: '02',
    slug: 'manhattan-3d',
    title: 'Exploring Manhattan in 3D',
    category: 'worlds-3d',
    primaryModel: 'Claude Opus 5.6',
  };
  const ruhrside: ProjectItem = {
    ...BASE_PROJECT,
    id: '14',
    slug: 'ruhrside',
    title: 'Ruhrside',
    category: 'worlds-3d',
    primaryModel: 'Claude Opus 5.6',
  };
  const cfgA = getCoverConfig(manhattan);
  const cfgB = getCoverConfig(ruhrside);
  assert.notEqual(cfgA.seed, cfgB.seed);
  assert.notEqual(generateCoverSvg(manhattan), generateCoverSvg(ruhrside));
  const xssProject: ProjectItem = { ...manhattan, title: '<img src=x onerror=alert(1)>' };
  const svg = decodeURIComponent(generateCoverSvg(xssProject));
  assert.equal(svg.includes('<img'), false);
});
