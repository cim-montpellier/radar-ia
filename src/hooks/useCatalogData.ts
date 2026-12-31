import { useCallback, useEffect, useState } from 'react';
import type {
  CatalogMeta,
  CatalogStats,
  CollectionsData,
  ProjectItem,
  SourcesHealth,
} from '../types/catalog';

interface CatalogState {
  projects: ProjectItem[];
  collections: CollectionsData | null;
  health: SourcesHealth | null;
  stats: CatalogStats | null;
  meta: CatalogMeta | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

async function fetchStaticJson<T>(relativePath: string): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 9000);
  try {
    const response = await fetch(relativePath, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} (${relativePath})`);
    }
    return (await response.json()) as T;
  } finally {
    window.clearTimeout(timer);
  }
}

export function useCatalogData(): CatalogState {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [collections, setCollections] = useState<CollectionsData | null>(null);
  const [health, setHealth] = useState<SourcesHealth | null>(null);
  const [stats, setStats] = useState<CatalogStats | null>(null);
  const [meta, setMeta] = useState<CatalogMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  const reload = useCallback(() => setNonce((n) => n + 1), []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    Promise.all([
      fetchStaticJson<ProjectItem[]>('./data/projects.json'),
      fetchStaticJson<CollectionsData>('./data/collections.json'),
      fetchStaticJson<SourcesHealth>('./data/sources-health.json'),
      fetchStaticJson<CatalogStats>('./data/stats.json'),
      fetchStaticJson<CatalogMeta>('./data/meta.json'),
    ])
      .then(([projectsData, collectionsData, healthData, statsData, metaData]) => {
        if (!active) return;
        setProjects(Array.isArray(projectsData) ? projectsData : []);
        setCollections(collectionsData);
        setHealth(healthData);
        setStats(statsData);
        setMeta(metaData);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Erreur de chargement');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [nonce]);

  return { projects, collections, health, stats, meta, loading, error, reload };
}
