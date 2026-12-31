import { useState } from 'react';
import { ArrowUpRight, ChevronDown, ChevronUp } from 'lucide-react';
import type { Locale, ProjectItem } from '../types/catalog';
import { getProjectCtaLabel } from '../data/taxonomy';
import { COPY } from '../data/i18n';
import { getCardMetaLabel } from '../lib/meta';
import { safeExternalUrl } from '../lib/security';
import { ProjectCover } from './ProjectCover';

interface BentoHighlightsProps {
  items: ProjectItem[];
  locale: Locale;
  onOpenProject: (slug: string) => void;
}

export function BentoHighlights({ items, locale, onOpenProject }: BentoHighlightsProps) {
  const [collapsed, setCollapsed] = useState(false);
  const t = COPY[locale];
  if (items.length < 4) return null;

  const [primary, ...secondary] = items.slice(0, 4);

  return (
    <section className="mt-5 rounded-xl border hairline bg-white/80 dark:bg-[#0F1117]/90 p-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-sm sm:text-base font-bold tracking-tight text-[#111318] dark:text-[#F4F5F7]">
          {t.bentoTitle}
        </h2>
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          aria-expanded={!collapsed}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#565E6B] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-white focus-ring rounded"
        >
          <span>{collapsed ? t.bentoExpand : t.bentoCollapse}</span>
          {collapsed ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
        </button>
      </div>

      {!collapsed && (
        <div className="mt-3.5 grid grid-cols-1 gap-4 lg:grid-cols-12">
          <article className="group flex flex-col justify-between rounded-xl border hairline bg-white dark:bg-[#14171F] p-3.5 lg:col-span-6">
            <button
              type="button"
              onClick={() => onOpenProject(primary.slug)}
              className="block w-full text-left focus-ring rounded-lg"
              aria-label={primary.title}
            >
              <ProjectCover project={primary} locale={locale} aspectClass="aspect-[16/10]" />
            </button>
            <div className="mt-3">
              <p className="text-xs text-[#565E6B] dark:text-[#9CA3AF]">
                {getCardMetaLabel(primary, locale)}
              </p>
              <div className="mt-1 flex items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onOpenProject(primary.slug)}
                  className="font-display text-xl font-bold tracking-tight text-[#111318] dark:text-white hover:underline text-left line-clamp-2 focus-ring rounded"
                >
                  {primary.title}
                </button>
                <a
                  href={safeExternalUrl(primary.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center gap-1 rounded-md bg-[#111318] dark:bg-[#2563EB] px-3 text-xs font-semibold text-white hover:bg-[#262B36] dark:hover:bg-[#1D4ED8] whitespace-nowrap shrink-0 focus-ring"
                >
                  <span>{getProjectCtaLabel(primary, locale, true)}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
              <p className="mt-1.5 text-sm text-[#4B5563] dark:text-[#A3AAB7] leading-snug line-clamp-2">
                {locale === 'fr' ? primary.shortDescription : primary.shortDescriptionEn}
              </p>
            </div>
          </article>

          <div className="flex flex-col gap-3 lg:col-span-6">
            {secondary.map((item) => (
              <article
                key={item.id}
                className="group flex items-center gap-3.5 rounded-xl border hairline bg-white dark:bg-[#14171F] p-2.5 transition-colors hover:border-[#2563EB]/35 dark:hover:border-[#60A5FA]/35"
              >
                <button
                  type="button"
                  onClick={() => onOpenProject(item.slug)}
                  className="w-28 sm:w-36 shrink-0 focus-ring rounded-lg"
                  aria-label={item.title}
                >
                  <ProjectCover project={item} locale={locale} aspectClass="aspect-[16/10]" compact />
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-[#565E6B] dark:text-[#9CA3AF]">
                    <span className="font-mono font-semibold tabular-nums text-[#111318] dark:text-white">
                      {item.tier} · {item.score}
                    </span>
                    <span className="truncate">{getCardMetaLabel(item, locale)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenProject(item.slug)}
                    className="mt-0.5 block font-display text-sm sm:text-[15px] font-semibold leading-snug text-[#111318] dark:text-white hover:underline text-left line-clamp-2 w-full focus-ring rounded"
                  >
                    {item.title}
                  </button>
                  <p className="mt-0.5 text-xs text-[#4B5563] dark:text-[#A3AAB7] truncate">
                    {item.metric}
                  </p>
                </div>
                <a
                  href={safeExternalUrl(item.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:inline-flex h-8 items-center gap-1 rounded-md border hairline bg-[#F6F6F7] dark:bg-[#1B202C] px-2.5 text-xs font-semibold text-[#111318] dark:text-[#F4F5F7] hover:border-[#2563EB]/40 whitespace-nowrap shrink-0 focus-ring"
                >
                  <span>{getProjectCtaLabel(item, locale, true)}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
