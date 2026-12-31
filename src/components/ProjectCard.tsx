import { ArrowUpRight, Bookmark, Check, Plus } from 'lucide-react';
import type { Locale, ProjectItem, ViewMode } from '../types/catalog';
import { getProjectCtaLabel } from '../data/taxonomy';
import { COPY } from '../data/i18n';
import { getCardMetaLabel } from '../lib/meta';
import { buildHashRoute } from '../lib/router';
import { safeExternalUrl } from '../lib/security';
import { ProjectCover } from './ProjectCover';

interface ProjectCardProps {
  project: ProjectItem;
  locale: Locale;
  viewMode: ViewMode;
  isFavorite: boolean;
  isCompared: boolean;
  compareFull: boolean;
  onOpen: (slug: string) => void;
  onToggleFavorite: (slug: string) => void;
  onToggleCompare: (slug: string) => void;
}

export function ProjectCard({
  project,
  locale,
  viewMode,
  isFavorite,
  isCompared,
  compareFull,
  onOpen,
  onToggleFavorite,
  onToggleCompare,
}: ProjectCardProps) {
  const t = COPY[locale];
  const metaLabel = getCardMetaLabel(project, locale);
  const desc = locale === 'fr' ? project.shortDescription : project.shortDescriptionEn;
  const detailHref = buildHashRoute({ view: 'detail', slug: project.slug });
  const ctaLabel = getProjectCtaLabel(project, locale, viewMode !== 'list');
  const safeHref = safeExternalUrl(project.url);

  if (viewMode === 'list') {
    return (
      <article className="group flex flex-col gap-3 border-b hairline py-3.5 sm:flex-row sm:items-center sm:justify-between px-2 -mx-2 rounded-lg transition-colors hover:bg-white/60 dark:hover:bg-[#12151C]/60">
        <div className="flex items-start gap-3.5 min-w-0 flex-1">
          <div className="hidden sm:block w-28 shrink-0">
            <ProjectCover project={project} locale={locale} aspectClass="aspect-[16/10]" compact />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#565E6B] dark:text-[#9CA3AF]">
              <span className="font-mono font-semibold tabular-nums text-[#111318] dark:text-white">
                {project.tier} · {project.score}
              </span>
              <span aria-hidden="true">·</span>
              <span>{metaLabel}</span>
              {project.metric && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[11px]">{project.metric}</span>
                </>
              )}
            </div>
            <h3 className="mt-0.5 font-display text-base font-semibold tracking-tight text-[#111318] dark:text-[#F4F5F7]">
              <a
                href={detailHref}
                onClick={(e) => {
                  e.preventDefault();
                  onOpen(project.slug);
                }}
                className="hover:underline focus-ring rounded"
              >
                {project.title}
              </a>
            </h3>
            <p className="mt-1 text-sm text-[#4B5563] dark:text-[#A3AAB7] leading-snug">{desc}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={!isCompared && compareFull}
            onClick={() => onToggleCompare(project.slug)}
            aria-label={`${isCompared ? t.compareAdded : t.compareAdd}: ${project.title}`}
            aria-pressed={isCompared}
            className={`inline-flex h-8 items-center gap-1 rounded-md border px-2.5 text-xs font-medium transition-colors disabled:opacity-40 focus-ring ${
              isCompared
                ? 'border-[#2563EB] bg-[#2563EB]/10 text-[#2563EB] dark:border-[#60A5FA] dark:text-[#60A5FA]'
                : 'hairline text-[#565E6B] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-white'
            }`}
          >
            {isCompared ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            <span>{isCompared ? t.compareAdded : t.compareAdd}</span>
          </button>
          <button
            type="button"
            onClick={() => onToggleFavorite(project.slug)}
            aria-label={isFavorite ? `${t.removeFavorite}: ${project.title}` : `${t.saveFavorite}: ${project.title}`}
            aria-pressed={isFavorite}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-md border hairline focus-ring ${
              isFavorite
                ? 'border-[#2563EB]/40 bg-[#2563EB]/10 text-[#2563EB] dark:text-[#60A5FA]'
                : 'text-[#6B7280] hover:text-[#111318] dark:hover:text-white'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" fill={isFavorite ? 'currentColor' : 'none'} />
          </button>
          <a
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center gap-1 rounded-md bg-[#111318] dark:bg-[#2563EB] px-3 text-xs font-semibold text-white hover:bg-[#262B36] dark:hover:bg-[#1D4ED8] whitespace-nowrap shrink-0 focus-ring"
          >
            <span>{ctaLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col rounded-xl border hairline bg-white dark:bg-[#12151C] p-3.5 transition-colors duration-200 hover:border-[#2563EB]/35 dark:hover:border-[#60A5FA]/35">
      <a
        href={detailHref}
        onClick={(e) => {
          e.preventDefault();
          onOpen(project.slug);
        }}
        className="block focus-ring rounded-lg"
        aria-label={project.title}
      >
        <ProjectCover project={project} locale={locale} aspectClass="aspect-[16/10]" />
      </a>

      <div className="mt-3 flex flex-1 flex-col">
        <p className="text-[11px] font-medium text-[#565E6B] dark:text-[#9CA3AF] truncate">
          {metaLabel}
        </p>

        <h3 className="mt-1 font-display text-base font-bold leading-snug tracking-tight text-[#111318] dark:text-[#F4F5F7]">
          <a
            href={detailHref}
            onClick={(e) => {
              e.preventDefault();
              onOpen(project.slug);
            }}
            className="hover:underline focus-ring rounded"
          >
            {project.title}
          </a>
        </h3>

        <p className="mt-1.5 text-[13px] leading-relaxed text-[#4B5563] dark:text-[#A3AAB7] flex-1">
          {desc}
        </p>

        {project.stack.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1">
            {project.stack.slice(0, 3).map((tech) => (
              <span
                key={tech}
                className="rounded border hairline bg-[#F6F6F7] dark:bg-[#191D26] px-1.5 py-0.5 font-mono text-[10px] text-[#4B5563] dark:text-[#CBD5E1]"
              >
                {tech}
              </span>
            ))}
          </div>
        )}

        <div className="mt-3.5 flex items-center justify-between gap-2 border-t hairline pt-2.5">
          <a
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center gap-1 rounded-md bg-[#111318] dark:bg-[#2563EB] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#262B36] dark:hover:bg-[#1D4ED8] whitespace-nowrap shrink-0 focus-ring"
          >
            <span>{ctaLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={!isCompared && compareFull}
              onClick={() => onToggleCompare(project.slug)}
              aria-label={`${isCompared ? t.compareAdded : t.compareAdd}: ${project.title}`}
              aria-pressed={isCompared}
              className={`inline-flex h-8 items-center gap-1 rounded-md border px-2 text-[11px] font-medium transition-colors disabled:opacity-40 whitespace-nowrap focus-ring ${
                isCompared
                  ? 'border-[#2563EB] bg-[#2563EB]/10 text-[#2563EB] dark:border-[#60A5FA] dark:text-[#60A5FA]'
                  : 'hairline text-[#565E6B] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-white'
              }`}
            >
              {isCompared ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
              <span>{t.compareAdd}</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleFavorite(project.slug)}
              aria-label={isFavorite ? `${t.removeFavorite}: ${project.title}` : `${t.saveFavorite}: ${project.title}`}
              aria-pressed={isFavorite}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-md border hairline transition-colors focus-ring ${
                isFavorite
                  ? 'border-[#2563EB]/40 bg-[#2563EB]/10 text-[#2563EB] dark:text-[#60A5FA]'
                  : 'text-[#6B7280] dark:text-[#8E96A4] hover:text-[#111318] dark:hover:text-white'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" fill={isFavorite ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
