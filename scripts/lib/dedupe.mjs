const TRACKING_PARAMS = new Set([
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'ref',
  'source',
  'fbclid',
  'gclid',
]);

export function canonicalizeUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  try {
    const parsed = new URL(rawUrl.trim());
    parsed.hash = '';
    parsed.hostname = parsed.hostname.toLowerCase().replace(/^www\./, '');
    for (const key of [...parsed.searchParams.keys()]) {
      if (TRACKING_PARAMS.has(key.toLowerCase())) {
        parsed.searchParams.delete(key);
      }
    }
    const cleanPath = parsed.pathname.replace(/\/+$/, '') || '/';
    parsed.pathname = cleanPath;
    const search = parsed.searchParams.toString();
    return `${parsed.protocol}//${parsed.hostname}${cleanPath}${search ? `?${search}` : ''}`;
  } catch {
    return rawUrl.trim().toLowerCase();
  }
}

export function normalizeTitle(title) {
  return String(title ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function titleTokenSet(title) {
  return new Set(
    normalizeTitle(title)
      .split(' ')
      .filter((token) => token.length > 2)
  );
}

export function jaccardSimilarity(setA, setB) {
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersection = 0;
  for (const item of setA) {
    if (setB.has(item)) intersection += 1;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export function slugify(input) {
  const clean = normalizeTitle(input).replace(/\s+/g, '-').slice(0, 64);
  return clean || 'projet-ia';
}

export function dedupeProjects(items) {
  const result = [];
  const seenUrls = new Map();
  const seenTitleTokens = [];

  for (const item of items) {
    const urlKey = canonicalizeUrl(item.url);
    const titleTokens = titleTokenSet(item.title);
    if (!urlKey && !item.title) continue;

    if (urlKey && seenUrls.has(urlKey)) {
      const idx = seenUrls.get(urlKey);
      if ((item.stars ?? 0) > (result[idx].stars ?? 0)) {
        result[idx] = { ...result[idx], ...item };
      }
      continue;
    }

    const fuzzyMatchIndex = seenTitleTokens.findIndex(
      (entry) => jaccardSimilarity(entry.tokens, titleTokens) >= 0.78
    );
    if (fuzzyMatchIndex !== -1) {
      const target = result[fuzzyMatchIndex];
      if (!target.repoUrl && item.repoUrl) {
        result[fuzzyMatchIndex] = { ...target, repoUrl: item.repoUrl };
      }
      continue;
    }

    const nextIndex = result.length;
    result.push({ ...item, slug: item.slug || slugify(item.title) });
    if (urlKey) seenUrls.set(urlKey, nextIndex);
    seenTitleTokens.push({ tokens: titleTokens, index: nextIndex });
  }

  return result;
}
