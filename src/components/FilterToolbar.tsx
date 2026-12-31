import { useState } from 'react';
import { Check, LayoutGrid, Link2, List, Moon, RotateCcw, Search, Sun } from 'lucide-react';
import type {
  BadgeFilter,
  CatalogFilters,
  Locale,
  ModelFamily,
  SortOption,
  ThemeMode,
  ViewMode,
} from '../types/catalog';
import {
  BADGE_FILTER_ORDER,
  BADGE_LABELS,
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  MODEL_ACCENTS,
  MODEL_ORDER,
} from '../data/taxonomy';
import { COPY } from '../data/i18n';

interface FilterToolbarProps {
  filters: CatalogFilters;
  categoryCounts: Record<string, number>;
  resultCount: number;
  viewMode: ViewMode;
  theme: ThemeMode;
  locale: Locale;
  onChange: (next: Partial<CatalogFilters>) => void;
  onReset: () => void;
  onViewModeChange: (mode: ViewMode) => void;
  onToggleTheme: () => void;
  onSetLocale: (loc: Locale) => void;
  onCopyFilterLink: () => void;
}

export function FilterToolbar({
  filters,
  categoryCounts,
  resultCount,
  viewMode,
  theme,
  locale,
  onChange,
  onReset,
  onViewModeChange,
  onToggleTheme,
  onSetLocale,
  onCopyFilterLink,
}: FilterToolbarProps) {
  const [linkCopied, setLinkCopied] = useState(false);
  const t = COPY[locale];
  const hasFilters =
    filters.query.trim() !== '' ||
    filters.category !== 'all' ||
    filters.model !== 'all' ||
    filters.badge !== 'all' ||
    filters.urlType !== 'all';

  const handleCopy = () => {
    onCopyFilterLink();
    setLinkCopied(true);
    window.setTimeout(() => setLinkCopied(false), 1800);
  };

  return (
    <section aria-label="Filtres et affichage" className="flex flex-col gap-3 border-y hairline py-3.5">
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={filters.query}
            onChange={(e) => onChange({ query: e.target.value })}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
            data-search-input="true"
            className="h-9 w-full rounded-lg border hairline bg-white dark:bg-[#12151C] pl-9 pr-3 text-sm text-[#111318] dark:text-[#F1F2F4] placeholder:text-[#6B7280] focus-ring"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filters.model}
            onChange={(e) => onChange({ model: e.target.value as ModelFamily | 'all' })}
            aria-label="Modèle"
            className="h-9 rounded-lg border hairline bg-white dark:bg-[#12151C] px-2.5 text-xs font-medium text-[#111318] dark:text-[#E5E7EB] focus-ring"
          >
            <option value="all">{t.allModels}</option>
            {MODEL_ORDER.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <select
            value={filters.badge}
            onChange={(e) => onChange({ badge: e.target.value as BadgeFilter })}
            aria-label={t.allBadges}
            className="h-9 rounded-lg border hairline bg-white dark:bg-[#12151C] px-2.5 text-xs font-medium text-[#111318] dark:text-[#E5E7EB] focus-ring"
          >
            <option value="all">{t.allBadges}</option>
            {BADGE_FILTER_ORDER.filter((b) => b !== 'all').map((b) => (
              <option key={b} value={b}>
                {BADGE_LABELS[locale][b]}
              </option>
            ))}
          </select>

          <select
            value={filters.sort}
            onChange={(e) => onChange({ sort: e.target.value as SortOption })}
            aria-label="Tri"
            className="h-9 rounded-lg border hairline bg-white dark:bg-[#12151C] px-2.5 text-xs font-medium text-[#111318] dark:text-[#E5E7EB] focus-ring"
          >
            <option value="score">{t.sortScore}</option>
            <option value="recent">{t.sortRecent}</option>
            <option value="title">{t.sortTitle}</option>
          </select>

          <div
            role="group"
            aria-label="Disposition"
            className="inline-flex h-9 items-center rounded-lg border hairline bg-white dark:bg-[#12151C] p-0.5"
          >
            <button
              type="button"
              onClick={() => onViewModeChange('grid')}
              aria-label="Grille"
              aria-pressed={viewMode === 'grid'}
              className={`inline-flex h-7 w-7 items-center justify-center rounded-md focus-ring ${
                viewMode === 'grid'
                  ? 'bg-[#111318] text-white dark:bg-[#2A3040]'
                  : 'text-[#6B7280] hover:text-[#111318] dark:hover:text-white'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('list')}
              aria-label="Liste"
              aria-pressed={viewMode === 'list'}
              className={`inline-flex h-7 w-7 items-center justify-center rounded-md focus-ring ${
                viewMode === 'list'
                  ? 'bg-[#111318] text-white dark:bg-[#2A3040]'
                  : 'text-[#6B7280] hover:text-[#111318] dark:hover:text-white'
              }`}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>

          <div
            role="group"
            aria-label="Langue"
            className="inline-flex h-9 items-center rounded-lg border hairline bg-[#EAEBEF] dark:bg-[#12151C] p-0.5 text-xs font-semibold"
          >
            <button
              type="button"
              onClick={() => onSetLocale('fr')}
              aria-pressed={locale === 'fr'}
              className={`h-7 rounded-md px-2.5 transition-colors focus-ring ${
                locale === 'fr'
                  ? 'bg-[#111318] text-white dark:bg-[#2563EB] dark:text-white shadow-xs'
                  : 'text-[#565E6B] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-white'
              }`}
            >
              FR
            </button>
            <button
              type="button"
              onClick={() => onSetLocale('en')}
              aria-pressed={locale === 'en'}
              className={`h-7 rounded-md px-2.5 transition-colors focus-ring ${
                locale === 'en'
                  ? 'bg-[#111318] text-white dark:bg-[#2563EB] dark:text-white shadow-xs'
                  : 'text-[#565E6B] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-white'
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border hairline bg-white dark:bg-[#12151C] text-[#3F4652] dark:text-[#D1D5DB] hover:text-[#111318] dark:hover:text-white shrink-0 focus-ring"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <div className="min-w-0">
        <div
          role="group"
          aria-label="Catégories"
          className="flex flex-nowrap items-center justify-between gap-0.5 overflow-x-auto rounded-lg bg-[#EAEBEF] dark:bg-[#12151C] p-1 [scrollbar-width:none]"
        >
          {CATEGORY_ORDER.map((category) => {
            const active = filters.category === category;
            const count = categoryCounts[category] ?? 0;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onChange({ category })}
                aria-pressed={active}
                className={`inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors focus-ring ${
                  active
                    ? 'bg-white dark:bg-[#252A36] text-[#111318] dark:text-white shadow-xs'
                    : 'text-[#565E6B] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-white'
                }`}
              >
                <span>{CATEGORY_LABELS[locale][category]}</span>
                <span className="font-mono text-[10px] tabular-nums opacity-70">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-w-0">
        <div
          className="flex flex-nowrap items-center justify-between gap-1 overflow-x-auto pb-0.5 [scrollbar-width:none]"
          role="group"
          aria-label="Modèles IA"
        >
          {MODEL_ORDER.map((model) => {
            const active = filters.model === model;
            return (
              <button
                key={model}
                type="button"
                onClick={() => onChange({ model: active ? 'all' : model })}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors focus-ring ${
                  active
                    ? 'border-[#2563EB] bg-[#2563EB]/10 text-[#111318] dark:border-[#60A5FA] dark:bg-[#60A5FA]/15 dark:text-white'
                    : 'hairline bg-white/70 dark:bg-[#12151C]/70 text-[#565E6B] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-white'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: MODEL_ACCENTS[model] }}
                  aria-hidden="true"
                />
                <span>{model}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#565E6B] dark:text-[#9CA3AF]">
        <span className="font-mono tabular-nums font-medium">{t.resultsCount(resultCount)}</span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 font-medium text-[#374151] dark:text-[#CBD5E1] hover:text-[#111318] dark:hover:text-white whitespace-nowrap focus-ring rounded"
          >
            {linkCopied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Link2 className="h-3.5 w-3.5" />}
            <span>{linkCopied ? t.linkCopied : t.copyFilterLink}</span>
          </button>
          {hasFilters && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline whitespace-nowrap focus-ring rounded"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.resetFilters}</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
