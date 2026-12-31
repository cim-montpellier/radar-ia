import { useState } from 'react';
import { Check, Copy, Download, ExternalLink, Flag, Rss } from 'lucide-react';
import type { CatalogMeta, CatalogStats, Locale, ProjectCategory, SourcesHealth } from '../types/catalog';
import { CATEGORY_LABELS } from '../data/taxonomy';
import { COPY } from '../data/i18n';
import { formatDate } from '../lib/format';
import { safeExternalUrl } from '../lib/security';

interface PipelineViewProps {
  meta: CatalogMeta | null;
  stats: CatalogStats | null;
  health: SourcesHealth | null;
  locale: Locale;
}

const SIX_HOUR_CRON = "cron: '17 1,7,13,19 * * *' # timezone: Europe/Paris";

const STATUS_STYLE = {
  ok: 'text-emerald-700 bg-emerald-500/10 border-emerald-500/30 dark:text-emerald-300',
  cache: 'text-amber-700 bg-amber-500/10 border-amber-500/30 dark:text-amber-300',
  degraded: 'text-rose-700 bg-rose-500/10 border-rose-500/30 dark:text-rose-300',
} as const;

export function PipelineView({ meta, stats, health, locale }: PipelineViewProps) {
  const [copied, setCopied] = useState(false);
  const t = COPY[locale];
  const activeModels = (stats?.byModel ?? []).filter((m) => m.count > 0);
  const maxModel = Math.max(1, ...activeModels.map((m) => m.count));
  const categories = stats?.byCategory ?? [];
  const maxCat = Math.max(1, ...categories.map((c) => c.count));
  const direct = stats?.directLinksCount ?? 0;
  const social = stats?.socialPostsCount ?? 0;
  const totalLinks = Math.max(1, direct + social);
  const directPct = Math.round((direct / totalLinks) * 100);
  const dashArray = `${(direct / totalLinks) * 251.2} 251.2`;

  const issueUrl = safeExternalUrl(
    'https://github.com/cim-montpellier/radar-ia/issues/new?template=submit-project.yml'
  );
  const brokenUrl = safeExternalUrl(
    'https://github.com/cim-montpellier/radar-ia/issues/new?template=broken-link.yml'
  );

  const handleCopyCron = async () => {
    try {
      await navigator.clipboard.writeText(SIX_HOUR_CRON);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="pt-8 sm:pt-12 pb-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111318] dark:text-white">
            {t.pipelineTitle}
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#4B5563] dark:text-[#A3AAB7]">
            {t.pipelineLead}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href={issueUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#111318] dark:bg-[#2563EB] px-3.5 text-xs font-semibold text-white whitespace-nowrap focus-ring"
          >
            <span>{t.proposeProject}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <a
            href="./feed.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border hairline bg-white dark:bg-[#12151C] px-3 text-xs font-medium text-[#111318] dark:text-[#E5E7EB] whitespace-nowrap focus-ring"
          >
            <Rss className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
            <span>{t.rssSubscribe}</span>
          </a>
          <a
            href={brokenUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border hairline bg-white dark:bg-[#12151C] px-3 text-xs font-medium text-[#111318] dark:text-[#E5E7EB] whitespace-nowrap focus-ring"
          >
            <Flag className="h-3.5 w-3.5 text-[#6B7280]" aria-hidden="true" />
            <span>{t.reportBroken}</span>
          </a>
          <a
            href="./data/projects.json"
            download="projects.json"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border hairline bg-white dark:bg-[#12151C] px-3 text-xs font-medium text-[#111318] dark:text-[#E5E7EB] whitespace-nowrap focus-ring"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.downloadJson}</span>
          </a>
        </div>
      </div>

      <dl className="mt-7 grid grid-cols-2 gap-4 border-y hairline py-5 sm:grid-cols-4">
        <div>
          <dt className="text-xs text-[#565E6B] dark:text-[#9CA3AF]">Cadence</dt>
          <dd className="mt-1 font-mono text-xs sm:text-sm font-medium text-[#111318] dark:text-white">
            {health?.scheduleLabel ?? '05h17 & 17h17 (Europe/Paris)'}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-[#565E6B] dark:text-[#9CA3AF]">Branche archive</dt>
          <dd className="mt-1 font-mono text-sm font-medium text-[#111318] dark:text-white">
            {meta?.storageBranch ?? 'data-store'}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-[#565E6B] dark:text-[#9CA3AF]">Validation</dt>
          <dd className="mt-1 font-mono text-xs sm:text-sm font-medium text-[#111318] dark:text-white">
            Zod ≥ 50 %
          </dd>
        </div>
        <div>
          <dt className="text-xs text-[#565E6B] dark:text-[#9CA3AF]">Snapshot</dt>
          <dd className="mt-1 font-mono text-sm tabular-nums text-[#111318] dark:text-white">
            {meta ? formatDate(meta.generatedAt, locale) : '—'}
          </dd>
        </div>
      </dl>

      <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-xl border hairline bg-white dark:bg-[#12151C] p-5">
          <h2 className="font-display text-base font-bold text-[#111318] dark:text-white">
            {t.chartModels}
          </h2>
          <div className="mt-4 space-y-2.5">
            {activeModels.map((row) => (
              <div key={row.label}>
                <div className="flex justify-between text-xs">
                  <span className="text-[#374151] dark:text-[#CBD5E1] truncate">{row.label}</span>
                  <span className="font-mono tabular-nums font-semibold text-[#111318] dark:text-white">
                    {row.count}
                  </span>
                </div>
                <svg viewBox="0 0 100 6" className="mt-1 h-1.5 w-full overflow-hidden rounded-full" aria-hidden="true">
                  <rect width="100" height="6" rx="3" fill="rgba(148,163,184,0.22)" />
                  <rect width={(row.count / maxModel) * 100} height="6" rx="3" fill={row.color} />
                </svg>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border hairline bg-white dark:bg-[#12151C] p-5">
          <h2 className="font-display text-base font-bold text-[#111318] dark:text-white">
            {t.chartCategories}
          </h2>
          <div className="mt-4 space-y-2.5">
            {categories.map((row) => (
              <div key={row.id}>
                <div className="flex justify-between text-xs">
                  <span className="text-[#374151] dark:text-[#CBD5E1] truncate">
                    {CATEGORY_LABELS[locale][row.id as ProjectCategory] ?? row.id}
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-[#111318] dark:text-white">
                    {row.count}
                  </span>
                </div>
                <svg viewBox="0 0 100 6" className="mt-1 h-1.5 w-full overflow-hidden rounded-full" aria-hidden="true">
                  <rect width="100" height="6" rx="3" fill="rgba(148,163,184,0.22)" />
                  <rect width={(row.count / maxCat) * 100} height="6" rx="3" fill="#3B82F6" />
                </svg>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border hairline bg-white dark:bg-[#12151C] p-5 flex flex-col justify-between">
          <h2 className="font-display text-base font-bold text-[#111318] dark:text-white">
            {t.chartLinks}
          </h2>
          <div className="mt-4 flex items-center gap-5">
            <svg viewBox="0 0 100 100" className="h-28 w-28 shrink-0 -rotate-90" aria-hidden="true">
              <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(148,163,184,0.25)" strokeWidth="12" />
              <circle cx="50" cy="50" r="40" fill="none" stroke="#10B981" strokeWidth="12" strokeDasharray={dashArray} strokeLinecap="round" />
            </svg>
            <div className="space-y-2 text-xs">
              <p className="font-display text-2xl font-bold tabular-nums text-[#111318] dark:text-white">
                {directPct}%
              </p>
              <p className="flex items-center gap-2 text-[#374151] dark:text-[#CBD5E1]">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span>{t.directLinks} : <strong className="font-mono">{direct}</strong></span>
              </p>
              <p className="flex items-center gap-2 text-[#374151] dark:text-[#CBD5E1]">
                <span className="h-2 w-2 rounded-full bg-slate-400" />
                <span>{t.socialLinks} : <strong className="font-mono">{social}</strong></span>
              </p>
            </div>
          </div>
          <div className="mt-5 flex items-center justify-between gap-3 rounded-lg border hairline bg-[#F6F6F7] dark:bg-[#0B0D13] px-3 py-2">
            <code className="min-w-0 flex-1 font-mono text-[10px] text-[#374151] dark:text-[#CBD5E1] truncate">
              17 1,7,13,19 * * *
            </code>
            <button
              type="button"
              onClick={handleCopyCron}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2563EB] dark:text-[#60A5FA] whitespace-nowrap shrink-0 focus-ring rounded"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? t.copied : t.copyCron}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <h2 className="font-display text-xl font-bold text-[#111318] dark:text-white">
            {t.healthTitle}
          </h2>
          <div className="mt-4 overflow-x-auto rounded-xl border hairline bg-white dark:bg-[#12151C]">
            <table className="w-full text-left text-xs">
              <thead className="border-b hairline text-[#565E6B] dark:text-[#9CA3AF]">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Collecteur</th>
                  <th className="px-4 py-2.5 font-medium">Statut</th>
                  <th className="px-4 py-2.5 font-medium text-right">Items</th>
                  <th className="px-4 py-2.5 font-medium text-right">Latence</th>
                </tr>
              </thead>
              <tbody className="divide-y hairline">
                {(health?.sources ?? []).map((src) => (
                  <tr key={src.id}>
                    <td className="px-4 py-2.5">
                      <p className="font-medium text-[#111318] dark:text-white">{src.name}</p>
                      <p className="font-mono text-[10px] text-[#6B7280] dark:text-[#8E96A4] truncate max-w-xs">
                        {src.endpoint}
                      </p>
                    </td>
                    <td className="px-4 py-2.5">
                      <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${STATUS_STYLE[src.status]}`}>
                        {src.status === 'ok' ? 'OK' : src.status === 'cache' ? 'Cache' : 'Dégradé'}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums text-[#111318] dark:text-white">
                      {src.itemsCount}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums text-[#565E6B] dark:text-[#9CA3AF]">
                      {src.latencyMs} ms
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-4">
          <h2 className="font-display text-xl font-bold text-[#111318] dark:text-white">
            {t.excludedTitle}
          </h2>
          <ul className="mt-4 divide-y hairline rounded-xl border hairline bg-white dark:bg-[#12151C]">
            {(health?.blockedExcluded ?? []).map((item) => (
              <li key={item} className="px-4 py-2.5 font-mono text-[11px] text-[#565E6B] dark:text-[#9CA3AF]">
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-[#565E6B] dark:text-[#9CA3AF]">
            CI cascade : <code className="font-mono">gemini-4-hydrogen → gemini-3.8-flash → gemini-3.5-flash-lite</code>
          </p>
        </div>
      </div>
    </section>
  );
}
