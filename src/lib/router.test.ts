import test from 'node:test';
import assert from 'node:assert/strict';
import { buildHashRoute, parseHashRoute } from './router';

test('parseHashRoute resolves canonical and alias routes', () => {
  assert.deepEqual(parseHashRoute(''), { view: 'explore' });
  assert.deepEqual(parseHashRoute('#/explore'), { view: 'explore' });
  assert.deepEqual(parseHashRoute('#/collections'), { view: 'collections' });
  assert.deepEqual(parseHashRoute('#/favorites'), { view: 'favorites' });
  assert.deepEqual(parseHashRoute('#/favoris'), { view: 'favorites' });
  assert.deepEqual(parseHashRoute('#/pipeline'), { view: 'pipeline' });
  assert.deepEqual(parseHashRoute('#/project/trustmrr'), { view: 'detail', slug: 'trustmrr' });
  assert.deepEqual(parseHashRoute('#/projet/trustmrr'), { view: 'detail', slug: 'trustmrr' });
});

test('buildHashRoute round-trips cleanly', () => {
  const routes = [
    { view: 'explore' as const },
    { view: 'collections' as const },
    { view: 'favorites' as const },
    { view: 'pipeline' as const },
    { view: 'detail' as const, slug: 'world-of-oldcraft-broken-sky' },
  ];
  for (const r of routes) {
    assert.deepEqual(parseHashRoute(buildHashRoute(r)), r);
  }
});
