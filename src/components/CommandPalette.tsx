import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Globe, Moon, Search, Sun, X } from 'lucide-react';
import type { AppRoute, Locale, ProjectItem, ThemeMode } from '../types/catalog';
import { COPY } from '../data/i18n';
import { normalizeText } from '../lib/catalog';
import { getCardMetaLabel } from '../lib/meta';

interface CommandPaletteProps {
  open: boolean;
  projects: ProjectItem[];
  locale: Locale;
  theme: ThemeMode;
  onClose: () => void;
  onNavigate: (route: AppRoute) => void;
  onToggleTheme: () => void;
  onToggleLocale: () => void;
}

interface PaletteEntry {
  id: string;
  label: string;
  meta: string;
  run: () => void;
}

export function CommandPalette({
  open,
  projects,
  locale,
  theme,
  onClose,
  onNavigate,
  onToggleTheme,
  onToggleLocale,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const t = COPY[locale];

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      window.requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const entries = useMemo<PaletteEntry[]>(() => {
    const q = normalizeText(query);
    const pages: PaletteEntry[] = [
      { id: 'nav-explore', label: t.navExplore, meta: '#/explore', run: () => onNavigate({ view: 'explore' }) },
      { id: 'nav-collections', label: t.navCollections, meta: '#/collections', run: () => onNavigate({ view: 'collections' }) },
      { id: 'nav-favorites', label: t.navFavorites, meta: '#/favorites', run: () => onNavigate({ view: 'favorites' }) },
      { id: 'nav-pipeline', label: t.navPipeline, meta: '#/pipeline', run: () => onNavigate({ view: 'pipeline' }) },
    ];
    const actions: PaletteEntry[] = [
      { id: 'act-theme', label: theme === 'dark' ? 'Light mode' : 'Dark mode', meta: theme, run: onToggleTheme },
      { id: 'act-lang', label: locale === 'fr' ? 'Switch to English' : 'Passer en français', meta: 'FR | EN', run: onToggleLocale },
    ];
    const projectItems: PaletteEntry[] = projects.map((project) => ({
      id: `prj-${project.id}`,
      label: project.title,
      meta: getCardMetaLabel(project, locale),
      run: () => onNavigate({ view: 'detail', slug: project.slug }),
    }));

    const all = [...projectItems, ...pages, ...actions];
    if (!q) return [...pages, ...actions, ...projectItems.slice(0, 6)];
    return all
      .filter((entry) => normalizeText(`${entry.label} ${entry.meta}`).includes(q))
      .slice(0, 12);
  }, [projects, query, locale, theme, t, onNavigate, onToggleTheme, onToggleLocale]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((idx) => (entries.length ? (idx + 1) % entries.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((idx) => (entries.length ? (idx - 1 + entries.length) % entries.length : 0));
    } else if (event.key === 'Enter' && entries[activeIndex]) {
      event.preventDefault();
      entries[activeIndex].run();
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.searchBtn}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-xs px-4 pt-[12vh]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-xl border hairline bg-white dark:bg-[#12151C] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 border-b hairline px-4 py-3">
          <Search className="h-4 w-4 text-[#6B7280]" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.palettePlaceholder}
            className="w-full bg-transparent text-sm text-[#111318] dark:text-white placeholder:text-[#6B7280] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#6B7280] hover:text-[#111318] dark:hover:text-white focus-ring"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="max-h-[55vh] overflow-y-auto p-2" role="listbox">
          {entries.length === 0 ? (
            <li className="px-3 py-8 text-center text-sm text-[#6B7280]">{t.paletteEmpty}</li>
          ) : (
            entries.map((entry, idx) => {
              const selected = idx === activeIndex;
              return (
                <li key={entry.id} role="option" aria-selected={selected}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      entry.run();
                      onClose();
                    }}
                    className={`flex w-full items-center justify-between gap-4 rounded-lg px-3 py-2 text-left text-sm ${
                      selected
                        ? 'bg-[#EEF2FF] text-[#111318] dark:bg-[#1E2536] dark:text-white'
                        : 'text-[#3F4652] dark:text-[#D1D5DB]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      {entry.id === 'act-theme' ? (
                        theme === 'dark' ? <Sun className="h-4 w-4 text-[#6B7280]" /> : <Moon className="h-4 w-4 text-[#6B7280]" />
                      ) : entry.id === 'act-lang' ? (
                        <Globe className="h-4 w-4 text-[#6B7280]" />
                      ) : (
                        <ArrowRight className="h-3.5 w-3.5 text-[#6B7280]" />
                      )}
                      <span className="truncate font-medium">{entry.label}</span>
                    </span>
                    <span className="font-mono text-[11px] text-[#6B7280] dark:text-[#8E96A4] whitespace-nowrap shrink-0">
                      {entry.meta}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t hairline bg-[#F6F6F7] dark:bg-[#0D1017] px-4 py-2 text-[11px] text-[#565E6B] dark:text-[#9CA3AF]">
          <span className="font-medium">{t.shortcutsTitle}</span>
          <span className="font-mono">⌘K · / · g · l · t · Esc</span>
        </div>
      </div>
    </div>
  );
}
