import { useRef, useState } from 'react';
import { Download, FileSpreadsheet, Upload } from 'lucide-react';
import type { Locale, ProjectItem } from '../types/catalog';
import { COPY } from '../data/i18n';
import { projectsToCsv } from '../lib/catalog';
import { ProjectCard } from './ProjectCard';
import { EmptyState } from './CatalogStates';

interface FavoritesViewProps {
  favoriteItems: ProjectItem[];
  filteredItems: ProjectItem[];
  allSlugs: Set<string>;
  favoriteSlugs: string[];
  compareSlugs: string[];
  locale: Locale;
  onExplore: () => void;
  onOpenProject: (slug: string) => void;
  onToggleFavorite: (slug: string) => void;
  onToggleCompare: (slug: string) => void;
  onImportFavorites: (slugs: string[]) => void;
}

function downloadBlob(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function FavoritesView({
  favoriteItems,
  filteredItems,
  allSlugs,
  favoriteSlugs,
  compareSlugs,
  locale,
  onExplore,
  onOpenProject,
  onToggleFavorite,
  onToggleCompare,
  onImportFavorites,
}: FavoritesViewProps) {
  const t = COPY[locale];
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<{ kind: 'ok' | 'err'; msg: string } | null>(null);

  const handleExportJson = () => {
    downloadBlob(JSON.stringify({ exportedAt: new Date().toISOString(), favorites: favoriteSlugs }, null, 2), 'ai-creations-favorites.json', 'application/json');
  };

  const handleExportCsv = () => {
    const source = favoriteItems.length > 0 ? favoriteItems : filteredItems;
    downloadBlob(projectsToCsv(source, locale), 'ai-creations-radar.csv', 'text/csv;charset=utf-8');
  };

  const handleImportFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      const candidate = Array.isArray(parsed)
        ? parsed
        : parsed && typeof parsed === 'object' && Array.isArray((parsed as { favorites?: unknown }).favorites)
          ? (parsed as { favorites: unknown[] }).favorites
          : null;
      if (!candidate) {
        setStatus({ kind: 'err', msg: t.importError });
        return;
      }
      const valid = candidate.filter((s): s is string => typeof s === 'string' && allSlugs.has(s));
      onImportFavorites(valid);
      setStatus({ kind: 'ok', msg: t.importSuccess(valid.length) });
    } catch {
      setStatus({ kind: 'err', msg: t.importError });
    }
  };

  return (
    <section className="pt-8 sm:pt-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#111318] dark:text-white">{t.favoritesTitle}</h1>
          <p className="mt-2 text-sm text-[#4B5563] dark:text-[#A3AAB7]">{t.favoritesLead}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportJson}
            disabled={favoriteSlugs.length === 0}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border hairline bg-white dark:bg-[#12151C] px-3 text-xs font-medium text-[#111318] dark:text-[#E5E7EB] disabled:opacity-40 focus-ring"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.exportJson}</span>
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border hairline bg-white dark:bg-[#12151C] px-3 text-xs font-medium text-[#111318] dark:text-[#E5E7EB] focus-ring"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.importJson}</span>
          </button>
          <input ref={fileRef} type="file" accept="application/json" onChange={handleImportFile} className="hidden" aria-label={t.importJson} />
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#111318] dark:bg-[#2563EB] px-3 text-xs font-semibold text-white focus-ring"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.exportCsv}</span>
          </button>
        </div>
      </div>

      {status && (
        <p
          role="status"
          className={`mt-4 inline-flex rounded-lg border px-3 py-1.5 text-xs font-medium ${
            status.kind === 'ok'
              ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              : 'border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300'
          }`}
        >
          {status.msg}
        </p>
      )}

      {favoriteItems.length === 0 ? (
        <EmptyState title={t.favoritesEmptyTitle} body={t.favoritesEmptyBody} actionLabel={t.navExplore} onAction={onExplore} />
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {favoriteItems.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              locale={locale}
              viewMode="grid"
              isFavorite
              isCompared={compareSlugs.includes(project.slug)}
              compareFull={compareSlugs.length >= 3}
              onOpen={onOpenProject}
              onToggleFavorite={onToggleFavorite}
              onToggleCompare={onToggleCompare}
            />
          ))}
        </div>
      )}
    </section>
  );
}
