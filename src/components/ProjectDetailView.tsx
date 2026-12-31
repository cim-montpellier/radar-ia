import { useState } from 'react';
import { ArrowLeft, ArrowUpRight, Bookmark, Check, Copy, Flag, Plus } from 'lucide-react';
import type { Locale, ProjectItem } from '../types/catalog';
import { getProjectCtaLabel, MODEL_ACCENTS } from '../data/taxonomy';
import { COPY } from '../data/i18n';
import { getRelatedProjects, getScoreBreakdown, projectToMarkdown } from '../lib/catalog';
import { formatDate } from '../lib/format';
import { getCardMetaLabel } from '../lib/meta';
import { safeExternalUrl } from '../lib/security';
import { ProjectCover } from './ProjectCover';
import { ProjectCard } from './ProjectCard';

interface ProjectDetailViewProps {
  project: ProjectItem;
  allProjects: ProjectItem[];
  locale: Locale;
  isFavorite: boolean;
  isFavoriteSlug: (slug: string) => boolean;
  isComparedSlug: (slug: string) => boolean;
  compareFull: boolean;
  onBack: () => void;
  onOpenProject: (slug: string) => void;
  onToggleFavorite: (slug: string) => void;
  onToggleCompare: (slug: string) => void;
}

export function ProjectDetailView({
  project,
  allProjects,
  locale,
  isFavorite,
  isFavoriteSlug,
  isComparedSlug,
  compareFull,
  onBack,
  onOpenProject,
  onToggleFavorite,
  onToggleCompare,
}: ProjectDetailViewProps) {
  const [copied, setCopied] = useState(false);
  const [mdCopied, setMdCopied] = useState(false);
  const t = COPY[locale];
  const breakdown = getScoreBreakdown(project);
  const accent = MODEL_ACCENTS[project.primaryModel] ?? '#3B82F6';
  const related = getRelatedProjects(allProjects, project, 3);
  const compared = isComparedSlug(project.slug);
  const revenueNote = project.metrics?.revenueNote ?? project.revenueNote;
  const brokenIssueUrl = `https://github.com/cim-montpellier/radar-ia/issues/new?template=broken-link.yml&title=${encodeURIComponent(`[Lien mort] ${project.title}`)}&body=${encodeURIComponent(`URL: ${project.url}`)}`;

  const axes = [
    { label: t.breakdownCraft, value: breakdown.craft },
    { label: t.breakdownOriginality, value: breakdown.originality },
    { label: t.breakdownUtility, value: breakdown.utility },
    { label: t.breakdownProof, value: breakdown.proof },
    { label: t.breakdownMomentum, value: breakdown.momentum },
  ];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleCopyMd = async () => {
    try {
      await navigator.clipboard.writeText(projectToMarkdown(project, locale));
      setMdCopied(true);
      window.setTimeout(() => setMdCopied(false), 1800);
    } catch {
      setMdCopied(false);
    }
  };

  return (
    <article className="pt-8 pb-10">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#565E6B] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-white focus-ring rounded"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>{t.backToExplore}</span>
      </button>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ProjectCover project={project} locale={locale} aspectClass="aspect-[16/10]" />
          <div className="mt-6 rounded-xl border hairline bg-white dark:bg-[#12151C] p-5">
            <h2 className="font-display text-base font-bold text-[#111318] dark:text-white">
              Score {project.score}/100 · Tier {project.tier}
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {axes.map((axis) => (
                <div key={axis.label}>
                  <div className="flex justify-between text-xs">
                    <span className="text-[#565E6B] dark:text-[#9CA3AF]">{axis.label}</span>
                    <span className="font-mono font-semibold tabular-nums text-[#111318] dark:text-white">
                      {axis.value}
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7EB] dark:bg-[#222733]">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${axis.value}%`, backgroundColor: accent }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col gap-5">
          <div>
            <p className="text-xs font-medium text-[#565E6B] dark:text-[#9CA3AF]">
              {getCardMetaLabel(project, locale)}
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#111318] dark:text-white text-balance">
              {project.title}
            </h1>
            <p className="mt-1 text-sm text-[#565E6B] dark:text-[#9CA3AF]">
              {project.creator} · {project.sourcePlatform}
            </p>
          </div>

          <p className="text-base leading-relaxed text-[#374151] dark:text-[#D1D5DB]">
            {locale === 'fr' ? project.shortDescription : project.shortDescriptionEn}
          </p>

          {revenueNote && (
            <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-800 dark:text-emerald-200">
              {revenueNote}
            </p>
          )}

          <div className="flex flex-wrap gap-1.5">
            {project.stack.map((item) => (
              <span
                key={item}
                className="rounded border hairline bg-white dark:bg-[#12151C] px-2 py-0.5 font-mono text-xs text-[#374151] dark:text-[#CBD5E1]"
              >
                {item}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={safeExternalUrl(project.url)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#111318] dark:bg-[#2563EB] px-5 text-sm font-semibold text-white hover:bg-[#262B36] dark:hover:bg-[#1D4ED8] focus-ring"
            >
              <span>{getProjectCtaLabel(project, locale, false)}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              disabled={!compared && compareFull}
              onClick={() => onToggleCompare(project.slug)}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border hairline bg-white dark:bg-[#12151C] px-4 text-sm font-medium text-[#111318] dark:text-[#E5E7EB] disabled:opacity-40 focus-ring"
            >
              {compared ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              <span>{compared ? t.compareAdded : t.compareAdd}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleFavorite(project.slug)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium focus-ring ${
                isFavorite
                  ? 'border-[#2563EB]/40 bg-[#2563EB]/10 text-[#2563EB] dark:text-[#60A5FA]'
                  : 'hairline bg-white dark:bg-[#12151C] text-[#111318] dark:text-[#E5E7EB]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" fill={isFavorite ? 'currentColor' : 'none'} />
              <span>{isFavorite ? t.removeFavorite : t.saveFavorite}</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border hairline bg-white dark:bg-[#12151C] px-3 text-xs font-medium text-[#111318] dark:text-[#E5E7EB] focus-ring"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? t.copied : t.copyLink}</span>
            </button>
            <button
              type="button"
              onClick={handleCopyMd}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border hairline bg-white dark:bg-[#12151C] px-3 text-xs font-medium text-[#111318] dark:text-[#E5E7EB] focus-ring"
            >
              {mdCopied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{mdCopied ? t.markdownCopied : t.copyMarkdown}</span>
            </button>
          </div>

          <dl className="divide-y hairline border-y hairline text-xs">
            <div className="flex justify-between py-2.5">
              <dt className="text-[#565E6B] dark:text-[#9CA3AF]">Metric</dt>
              <dd className="font-mono font-medium text-[#111318] dark:text-white">{project.metric}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-[#565E6B] dark:text-[#9CA3AF]">Date</dt>
              <dd className="font-mono tabular-nums text-[#111318] dark:text-white">
                {formatDate(project.publishedAt, locale)}
              </dd>
            </div>
          </dl>

          <a
            href={safeExternalUrl(brokenIssueUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-[#6B7280] hover:text-[#111318] dark:hover:text-white w-fit focus-ring rounded"
          >
            <Flag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.reportBroken}</span>
          </a>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-14 border-t hairline pt-8">
          <h2 className="font-display text-xl font-bold text-[#111318] dark:text-white">
            {t.relatedTitle}
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ProjectCard
                key={item.id}
                project={item}
                locale={locale}
                viewMode="grid"
                isFavorite={isFavoriteSlug(item.slug)}
                isCompared={isComparedSlug(item.slug)}
                compareFull={compareFull}
                onOpen={onOpenProject}
                onToggleFavorite={onToggleFavorite}
                onToggleCompare={onToggleCompare}
              />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
