import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { CollectionsData, Locale, ProjectItem } from '../types/catalog';
import { COPY } from '../data/i18n';
import { getCardMetaLabel } from '../lib/meta';
import { safeExternalUrl } from '../lib/security';
import { ProjectCover } from './ProjectCover';

interface CollectionsViewProps {
  collections: CollectionsData | null;
  projects: ProjectItem[];
  locale: Locale;
  onOpenProject: (slug: string) => void;
}

export function CollectionsView({
  collections,
  projects,
  locale,
  onOpenProject,
}: CollectionsViewProps) {
  const t = COPY[locale];
  if (!collections) return null;
  const bySlug = new Map(projects.map((p) => [p.slug, p]));

  return (
    <section className="pt-8 sm:pt-12 pb-8">
      <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111318] dark:text-white">
        {t.collectionsTitle}
      </h1>
      <p className="mt-2.5 max-w-2xl text-sm sm:text-base text-[#4B5563] dark:text-[#A3AAB7]">
        {t.collectionsLead}
      </p>

      <div className="mt-10 divide-y hairline border-t hairline">
        {collections.tracks.map((track, idx) => {
          const items = track.slugs
            .map((slug) => bySlug.get(slug))
            .filter((p): p is ProjectItem => Boolean(p));
          return (
            <div key={track.id} className="py-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <span className="font-mono text-xs tabular-nums text-[#2563EB] dark:text-[#60A5FA]">
                  0{idx + 1}
                </span>
                <h2 className="mt-1 font-display text-xl font-bold text-[#111318] dark:text-white">
                  {locale === 'fr' ? track.titleFr : track.titleEn}
                </h2>
                <p className="mt-2 text-sm text-[#4B5563] dark:text-[#A3AAB7] leading-relaxed">
                  {locale === 'fr' ? track.descriptionFr : track.descriptionEn}
                </p>
                {track.bonusLinks && track.bonusLinks.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {track.bonusLinks.map((link) => (
                      <a
                        key={link.url}
                        href={safeExternalUrl(link.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border hairline bg-white dark:bg-[#12151C] px-2.5 py-1 text-xs font-medium text-[#111318] dark:text-[#E5E7EB] hover:border-[#2563EB]/40 focus-ring"
                      >
                        <span>{link.title}</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {items.map((item) => (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => onOpenProject(item.slug)}
                    className="group flex items-center gap-3 rounded-xl border hairline bg-white dark:bg-[#12151C] p-2.5 text-left transition-colors hover:border-[#2563EB]/40 focus-ring"
                  >
                    <div className="w-20 shrink-0">
                      <ProjectCover project={item} locale={locale} aspectClass="aspect-[4/3]" compact />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] text-[#565E6B] dark:text-[#9CA3AF] truncate">
                        {getCardMetaLabel(item, locale)}
                      </p>
                      <p className="mt-0.5 font-display text-sm font-semibold text-[#111318] dark:text-white truncate">
                        {item.title}
                      </p>
                      <p className="font-mono text-[10px] text-[#6B7280] dark:text-[#8E96A4] truncate">
                        {item.tier} · {item.score} — {item.metric}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#6B7280] group-hover:translate-x-0.5 transition-transform" />
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <section className="mt-10 rounded-xl border hairline bg-white dark:bg-[#12151C] p-6">
        <h2 className="font-display text-xl font-bold text-[#111318] dark:text-white">
          {locale === 'fr' ? collections.scienceSpotlight.titleFr : collections.scienceSpotlight.titleEn}
        </h2>
        <p className="mt-1 text-sm text-[#4B5563] dark:text-[#A3AAB7]">
          {locale === 'fr' ? collections.scienceSpotlight.subtitleFr : collections.scienceSpotlight.subtitleEn}
        </p>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {collections.scienceSpotlight.highlights.map((h) => (
            <div key={h.titleFr} className="rounded-lg border hairline bg-[#F6F6F7] dark:bg-[#0D1017] p-4">
              <p className="font-mono text-[11px] text-[#2563EB] dark:text-[#60A5FA]">{h.model}</p>
              <h3 className="mt-1 font-display text-base font-semibold text-[#111318] dark:text-white">
                {locale === 'fr' ? h.titleFr : h.titleEn}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#4B5563] dark:text-[#A3AAB7]">
                {locale === 'fr' ? h.detailFr : h.detailEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-[#111318] dark:text-white">
          {t.megaTitle}
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {collections.megaCatalogs.map((hub) => (
            <a
              key={hub.url}
              href={safeExternalUrl(hub.url)}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-xl border hairline bg-white dark:bg-[#12151C] p-4 transition-colors hover:border-[#2563EB]/40 focus-ring"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-[#2563EB] dark:text-[#60A5FA]">
                    {hub.metric}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[#6B7280] group-hover:text-[#111318] dark:group-hover:text-white" />
                </div>
                <h3 className="mt-1.5 font-display text-base font-bold text-[#111318] dark:text-white">
                  {hub.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563] dark:text-[#A3AAB7]">
                  {locale === 'fr' ? hub.noteFr : hub.noteEn}
                </p>
              </div>
            </a>
          ))}
        </div>
      </section>
    </section>
  );
}
