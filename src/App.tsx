import { useCallback, useMemo, useState } from 'react';
import type { CatalogFilters, Locale, ViewMode } from './types/catalog';
import { COPY } from './data/i18n';
import { useCatalogData } from './hooks/useCatalogData';
import { useHashRoute } from './hooks/useHashRoute';
import { usePreferences } from './hooks/usePreferences';
import { useShortcuts } from './hooks/useShortcuts';
import { computeCategoryCounts, filterAndSortProjects, getHoursSince } from './lib/catalog';
import { buildFilterShareUrl, parseFilterFromUrl } from './lib/router';
import { Header } from './components/Header';
import { OfflineIndicator } from './components/OfflineIndicator';
import { DirectoryHero } from './components/DirectoryHero';
import { FilterToolbar } from './components/FilterToolbar';
import { BentoHighlights } from './components/BentoHighlights';
import { ProjectCard } from './components/ProjectCard';
import { CompareTray } from './components/CompareTray';
import { CompareModal } from './components/CompareModal';
import { ProjectDetailView } from './components/ProjectDetailView';
import { FavoritesView } from './components/FavoritesView';
import { CollectionsView } from './components/CollectionsView';
import { PipelineView } from './components/PipelineView';
import { CommandPalette } from './components/CommandPalette';
import { EmptyState, LoadingGrid } from './components/CatalogStates';
import { Footer } from './components/Footer';

const DEFAULT_FILTERS: CatalogFilters = {
  query: '',
  category: 'all',
  model: 'all',
  badge: 'all',
  urlType: 'all',
  sort: 'score',
};

export default function App() {
  const { projects, collections, health, stats, meta, loading, error, reload } = useCatalogData();
  const { route, navigate } = useHashRoute();
  const { theme, locale, favorites, toggleTheme, toggleLocale, toggleFavorite, isFavorite, importFavorites } =
    usePreferences();

  const [filters, setFilters] = useState<CatalogFilters>(() =>
    typeof window === 'undefined' ? DEFAULT_FILTERS : parseFilterFromUrl(window.location.search, window.location.hash, DEFAULT_FILTERS)
  );
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const t = COPY[locale];

  const handleFocusSearch = useCallback(() => {
    if (route.view !== 'explore') navigate({ view: 'explore' });
    window.requestAnimationFrame(() => {
      const input = document.querySelector<HTMLInputElement>('[data-search-input="true"]');
      input?.focus();
    });
  }, [route.view, navigate]);

  useShortcuts({
    onOpenPalette: useCallback(() => setPaletteOpen((open) => !open), []),
    onFocusSearch: handleFocusSearch,
    onSetGrid: useCallback(() => setViewMode('grid'), []),
    onSetList: useCallback(() => setViewMode('list'), []),
    onToggleTheme: toggleTheme,
  });

  const filtered = useMemo(
    () => filterAndSortProjects(projects, filters, favorites),
    [projects, filters, favorites]
  );
  const categoryCounts = useMemo(() => computeCategoryCounts(projects), [projects]);
  const allSlugs = useMemo(() => new Set(projects.map((p) => p.slug)), [projects]);
  const topFour = useMemo(() => [...projects].sort((a, b) => b.score - a.score).slice(0, 4), [projects]);
  const comparedItems = useMemo(() => projects.filter((p) => compareSlugs.includes(p.slug)), [projects, compareSlugs]);
  const favoriteItems = useMemo(() => projects.filter((p) => favorites.includes(p.slug)), [projects, favorites]);
  const activeDetail = useMemo(
    () => (route.view === 'detail' ? projects.find((p) => p.slug === route.slug) ?? null : null),
    [route, projects]
  );

  const toggleCompare = (slug: string) => {
    setCompareSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : prev.length < 3 ? [...prev, slug] : prev
    );
  };

  const setLocaleExplicit = (target: Locale) => {
    if (locale !== target) toggleLocale();
  };

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2000);
  };

  const handleCopyFilterLink = async () => {
    const shareUrl = buildFilterShareUrl(filters, window.location.href);
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast(t.linkCopied);
    } catch {
      showToast(t.linkCopied);
    }
  };

  const hasFilters =
    filters.query.trim() !== '' ||
    filters.category !== 'all' ||
    filters.model !== 'all' ||
    filters.badge !== 'all' ||
    filters.urlType !== 'all';

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F6F7] text-[#111318] dark:bg-[#090A0D] dark:text-[#F1F2F4]">
      <Header
        route={route}
        locale={locale}
        favoritesCount={favorites.length}
        hoursAgo={getHoursSince(meta?.generatedAt ?? new Date().toISOString())}
        onNavigate={navigate}
        onOpenPalette={() => setPaletteOpen(true)}
      />
      <OfflineIndicator locale={locale} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 lg:px-8 pb-20">
        {loading && <LoadingGrid />}
        {!loading && error && (
          <EmptyState title="Erreur de chargement" body={error} actionLabel="Réessayer" onAction={reload} />
        )}

        {!loading && !error && route.view === 'explore' && (
          <>
            <DirectoryHero totalCount={projects.length} modelsCount={meta?.modelsCount ?? 9} locale={locale} />

            <FilterToolbar
              filters={filters}
              categoryCounts={categoryCounts}
              resultCount={filtered.length}
              viewMode={viewMode}
              theme={theme}
              locale={locale}
              onChange={(partial) => setFilters((prev) => ({ ...prev, ...partial }))}
              onReset={() => setFilters(DEFAULT_FILTERS)}
              onViewModeChange={setViewMode}
              onToggleTheme={toggleTheme}
              onSetLocale={setLocaleExplicit}
              onCopyFilterLink={() => void handleCopyFilterLink()}
            />

            {!hasFilters && (
              <>
                <BentoHighlights
                  items={topFour}
                  locale={locale}
                  onOpenProject={(slug) => navigate({ view: 'detail', slug })}
                />
                <div className="mt-7 flex items-baseline justify-between border-b hairline pb-2">
                  <h2 className="font-display text-sm sm:text-base font-bold tracking-tight text-[#111318] dark:text-[#F4F5F7]">
                    {locale === 'fr' ? 'Tous les projets' : 'All projects'}
                  </h2>
                  <span className="font-mono text-xs tabular-nums text-[#565E6B] dark:text-[#9CA3AF]">
                    {t.resultsCount(filtered.length)}
                  </span>
                </div>
              </>
            )}

            {filtered.length === 0 ? (
              <EmptyState
                title={t.emptyTitle}
                body={t.emptyBody}
                actionLabel={t.resetFilters}
                onAction={() => setFilters(DEFAULT_FILTERS)}
              />
            ) : viewMode === 'grid' ? (
              <div data-testid="project-grid" className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    locale={locale}
                    viewMode="grid"
                    isFavorite={isFavorite(project.slug)}
                    isCompared={compareSlugs.includes(project.slug)}
                    compareFull={compareSlugs.length >= 3}
                    onOpen={(slug) => navigate({ view: 'detail', slug })}
                    onToggleFavorite={toggleFavorite}
                    onToggleCompare={toggleCompare}
                  />
                ))}
              </div>
            ) : (
              <div data-testid="project-list" className="mt-4">
                {filtered.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    locale={locale}
                    viewMode="list"
                    isFavorite={isFavorite(project.slug)}
                    isCompared={compareSlugs.includes(project.slug)}
                    compareFull={compareSlugs.length >= 3}
                    onOpen={(slug) => navigate({ view: 'detail', slug })}
                    onToggleFavorite={toggleFavorite}
                    onToggleCompare={toggleCompare}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {!loading && !error && route.view === 'detail' && activeDetail && (
          <ProjectDetailView
            project={activeDetail}
            allProjects={projects}
            locale={locale}
            isFavorite={isFavorite(activeDetail.slug)}
            isFavoriteSlug={isFavorite}
            isComparedSlug={(slug) => compareSlugs.includes(slug)}
            compareFull={compareSlugs.length >= 3}
            onBack={() => navigate({ view: 'explore' })}
            onOpenProject={(slug) => navigate({ view: 'detail', slug })}
            onToggleFavorite={toggleFavorite}
            onToggleCompare={toggleCompare}
          />
        )}

        {!loading && !error && route.view === 'favorites' && (
          <FavoritesView
            favoriteItems={favoriteItems}
            filteredItems={filtered}
            allSlugs={allSlugs}
            favoriteSlugs={favorites}
            compareSlugs={compareSlugs}
            locale={locale}
            onExplore={() => navigate({ view: 'explore' })}
            onOpenProject={(slug) => navigate({ view: 'detail', slug })}
            onToggleFavorite={toggleFavorite}
            onToggleCompare={toggleCompare}
            onImportFavorites={importFavorites}
          />
        )}

        {!loading && !error && route.view === 'collections' && (
          <CollectionsView collections={collections} projects={projects} locale={locale} onOpenProject={(slug) => navigate({ view: 'detail', slug })} />
        )}

        {!loading && !error && route.view === 'pipeline' && (
          <PipelineView meta={meta} stats={stats} health={health} locale={locale} />
        )}
      </main>

      <Footer locale={locale} onNavigate={navigate} onOpenPalette={() => setPaletteOpen(true)} />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 rounded-lg border border-emerald-500/35 bg-[#111318] px-3.5 py-2 text-xs font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      )}

      <CompareTray
        selected={comparedItems}
        locale={locale}
        onOpen={() => setCompareOpen(true)}
        onRemove={toggleCompare}
        onClear={() => setCompareSlugs([])}
      />
      <CompareModal open={compareOpen} projects={comparedItems} locale={locale} onClose={() => setCompareOpen(false)} />
      <CommandPalette
        open={paletteOpen}
        projects={projects}
        locale={locale}
        theme={theme}
        onClose={() => setPaletteOpen(false)}
        onNavigate={navigate}
        onToggleTheme={toggleTheme}
        onToggleLocale={toggleLocale}
      />
    </div>
  );
}
