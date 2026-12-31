import test from 'node:test';
import assert from 'node:assert/strict';
import type { ProjectItem } from '../types/catalog';
import { computeCategoryCounts, filterAndSortProjects, getRelatedProjects, projectsToCsv } from './catalog';
import { generateCoverSvg, getCoverConfig, hashSeed } from './coverGenerator';

const SAMPLE: ProjectItem[] = [
  {
    id: '01',
    slug: 'broken-sky',
    title: 'World of Oldcraft: The Broken Sky',
    creator: 'witnesstodark',
    category: 'games-action',
    primaryModel: 'Multi-modèles',
    stack: ['UE 5.9', 'Blender'],
    url: 'https://github.com/witnesstodark/broken-sky',
    urlType: 'github',
    sourcePlatform: 'GitHub',
    tags: ['open-source', 'playable'],
    metric: '49,5 Mrd tok',
    score: 96,
    tier: 'S',
    publishedAt: '2026-12-31T04:10:00Z',
    shortDescription: 'MMORPG complet sous Unreal Engine 5.9.',
    shortDescriptionEn: 'Full MMORPG built in Unreal Engine 5.9.',
  },
  {
    id: '02',
    slug: 'manhattan-3d',
    title: 'Exploring Manhattan in 3D',
    creator: '@anmoltukrel',
    category: 'worlds-3d',
    primaryModel: 'Claude Opus 5.6',
    stack: ['Three.js'],
    url: 'https://x.com/anmoltukrel/status/2135147978532737435',
    urlType: 'social-post',
    sourcePlatform: 'X / Awesome',
    tags: ['playable'],
    metric: '670 stations',
    score: 95,
    tier: 'S',
    publishedAt: '2026-12-30T22:00:00Z',
    shortDescription: 'Manhattan navigable en 3D avec 670 stations.',
    shortDescriptionEn: 'Navigable 3D Manhattan with 670 stations.',
  },
  {
    id: '03',
    slug: 'trustmrr',
    title: 'TrustMRR',
    creator: 'Marc Lou',
    category: 'business-saas',
    primaryModel: 'Multi-modèles',
    stack: ['Next.js', 'Stripe API'],
    url: 'https://trustmrr.com',
    urlType: 'app',
    sourcePlatform: 'TrustMRR',
    tags: ['revenue-verified'],
    metric: '330 K$ en 9 mois',
    score: 97,
    tier: 'S',
    publishedAt: '2026-04-01T10:00:00Z',
    shortDescription: 'Annuaire certifiant les revenus SaaS via Stripe.',
    shortDescriptionEn: 'Public ledger verifying indie SaaS revenue.',
  },
];

test('filterAndSortProjects filters by category, badge, favorites, downloadable, and accent-insensitive query', () => {
  const byCat = filterAndSortProjects(SAMPLE, {
    query: '',
    category: 'worlds-3d',
    model: 'all',
    badge: 'all',
    urlType: 'all',
    sort: 'score',
  });
  assert.equal(byCat.length, 1);
  assert.equal(byCat[0].slug, 'manhattan-3d');

  const byFavorites = filterAndSortProjects(
    SAMPLE,
    { query: '', category: 'all', model: 'all', badge: 'favorites', urlType: 'all', sort: 'score' },
    ['trustmrr']
  );
  assert.equal(byFavorites.length, 1);
  assert.equal(byFavorites[0].slug, 'trustmrr');

  const byDownloadable = filterAndSortProjects(SAMPLE, {
    query: '',
    category: 'all',
    model: 'all',
    badge: 'downloadable',
    urlType: 'all',
    sort: 'score',
  });
  assert.equal(byDownloadable.length, 1);
  assert.equal(byDownloadable[0].slug, 'broken-sky');

  const byAccent = filterAndSortProjects(SAMPLE, {
    query: 'certifiant',
    category: 'all',
    model: 'all',
    badge: 'all',
    urlType: 'all',
    sort: 'score',
  });
  assert.equal(byAccent.length, 1);
});

test('computeCategoryCounts and projectsToCsv neutralize formula injection', () => {
  const counts = computeCategoryCounts(SAMPLE);
  assert.equal(counts.all, 3);
  assert.equal(counts['worlds-3d'], 1);

  const csv = projectsToCsv([{ ...SAMPLE[0], title: '=SUM(A1:A2)' }], 'fr');
  assert.match(csv, /"'=SUM\(A1:A2\)"/);
});

test('getRelatedProjects returns highest affinity item', () => {
  const rel = getRelatedProjects(SAMPLE, SAMPLE[0], 2);
  assert.equal(rel[0].slug, 'trustmrr');
});

test('coverGenerator produces deterministic distinct SVG data URLs per project', () => {
  assert.equal(hashSeed('01'), hashSeed('01'));
  const a = getCoverConfig(SAMPLE[0]);
  const b = getCoverConfig(SAMPLE[1]);
  assert.notEqual(a.seed, b.seed);
  assert.notEqual(a.accent, b.accent);
  assert.match(generateCoverSvg(SAMPLE[0]), /^data:image\/svg\+xml/);
});
