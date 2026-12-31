import type { AppRoute, BadgeFilter, CatalogFilters, ModelFamily, ProjectCategory, SortOption } from '../types/catalog';
import { BADGE_FILTER_ORDER, CATEGORY_ORDER, MODEL_ORDER } from '../data/taxonomy';

export function parseHashRoute(hash: string): AppRoute {
  const withoutHash = hash.replace(/^#\/?/, '');
  const pathOnly = (withoutHash.split('?')[0] ?? '').replace(/\/+$/, '');
  if (!pathOnly || pathOnly === 'explore') return { view: 'explore' };
  if (pathOnly === 'collections') return { view: 'collections' };
  if (pathOnly === 'favorites' || pathOnly === 'favoris') return { view: 'favorites' };
  if (pathOnly === 'pipeline') return { view: 'pipeline' };

  const detailMatch = pathOnly.match(/^(?:project|projet)\/([^/?#]+)$/);
  if (detailMatch?.[1]) {
    return { view: 'detail', slug: decodeURIComponent(detailMatch[1]) };
  }

  return { view: 'explore' };
}

export function buildHashRoute(route: AppRoute): string {
  switch (route.view) {
    case 'explore':
      return '#/explore';
    case 'collections':
      return '#/collections';
    case 'favorites':
      return '#/favorites';
    case 'pipeline':
      return '#/pipeline';
    case 'detail':
      return `#/project/${encodeURIComponent(route.slug)}`;
  }
}

export function parseFilterFromUrl(search: string, hash: string, fallback: CatalogFilters): CatalogFilters {
  const hashQuery = hash.includes('?') ? hash.split('?')[1] ?? '' : '';
  const params = new URLSearchParams(hashQuery || search.replace(/^\?/, ''));
  const next: CatalogFilters = { ...fallback };

  const q = params.get('q');
  if (q) next.query = q;

  const cat = params.get('cat');
  if (cat && (CATEGORY_ORDER as readonly string[]).includes(cat)) {
    next.category = cat as ProjectCategory | 'all';
  }

  const model = params.get('model');
  if (model && (MODEL_ORDER as readonly string[]).includes(model)) {
    next.model = model as ModelFamily;
  }

  const badge = params.get('badge');
  if (badge && (BADGE_FILTER_ORDER as readonly string[]).includes(badge)) {
    next.badge = badge as BadgeFilter;
  }

  const sort = params.get('sort');
  if (sort === 'score' || sort === 'recent' || sort === 'title') {
    next.sort = sort as SortOption;
  }

  return next;
}

export function buildFilterShareUrl(filters: CatalogFilters, href: string): string {
  const params = new URLSearchParams();
  if (filters.query.trim()) params.set('q', filters.query.trim());
  if (filters.category !== 'all') params.set('cat', filters.category);
  if (filters.model !== 'all') params.set('model', filters.model);
  if (filters.badge !== 'all') params.set('badge', filters.badge);
  if (filters.sort !== 'score') params.set('sort', filters.sort);

  const base = href.split('#')[0] ?? '';
  const qs = params.toString();
  return `${base}#/explore${qs ? `?${qs}` : ''}`;
}

