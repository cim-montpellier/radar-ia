import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, X } from 'lucide-react';
import type { Locale, ProjectItem } from '../types/catalog';
import { CATEGORY_LABELS, getProjectCtaLabel, MODEL_ACCENTS } from '../data/taxonomy';
import { COPY } from '../data/i18n';
import { comparisonToMarkdown, getScoreBreakdown } from '../lib/catalog';
import { formatDate } from '../lib/format';
import { getCardMetaLabel } from '../lib/meta';
import { safeExternalUrl } from '../lib/security';

interface CompareModalProps {
  open: boolean;
  projects: ProjectItem[];
  locale: Locale;
  onClose: () => void;
}

export function CompareModal({ open, projects, locale, onClose }: CompareModalProps) {
  const [mdCopied, setMdCopied] = useState(false);
  const t = COPY[locale];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open || projects.length < 2) return null;

  const axes: Array<{ key: keyof ReturnType<typeof getScoreBreakdown>; label: string }> = [
    { key: 'craft', label: t.breakdownCraft },
    { key: 'originality', label: t.breakdownOriginality },
    { key: 'utility', label: t.breakdownUtility },
    { key: 'proof', label: t.breakdownProof },
    { key: 'momentum', label: t.breakdownMomentum },
  ];

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(comparisonToMarkdown(projects, locale));
      setMdCopied(true);
      window.setTimeout(() => setMdCopied(false), 1800);
    } catch {
      setMdCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.compareTitle}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[88vh] overflow-y-auto rounded-xl border hairline bg-white dark:bg-[#12151C] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b hairline bg-white/95 dark:bg-[#12151C]/95 px-5 py-4 backdrop-blur-xs">
          <h2 className="font-display text-lg font-bold text-[#111318] dark:text-white">
            {t.compareTitle} ({projects.length})
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border hairline px-2.5 text-xs font-medium text-[#111318] dark:text-[#E5E7EB] hover:border-[#2563EB]/40 focus-ring"
            >
              {mdCopied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{mdCopied ? t.markdownCopied : t.copyMarkdown}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.compareClose}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border hairline text-[#565E6B] hover:text-[#111318] dark:hover:text-white focus-ring"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className={`grid grid-cols-1 divide-y sm:divide-y-0 sm:divide-x hairline ${projects.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
          {projects.map((project) => {
            const breakdown = getScoreBreakdown(project);
            const accent = MODEL_ACCENTS[project.primaryModel] ?? '#3B82F6';
            return (
              <div key={project.id} className="p-5 flex flex-col gap-4">
                <div>
                  <p className="text-[11px] font-medium text-[#565E6B] dark:text-[#9CA3AF]">
                    {getCardMetaLabel(project, locale)}
                  </p>
                  <h3 className="mt-1 font-display text-lg font-bold text-[#111318] dark:text-white">
                    {project.title}
                  </h3>
                  <div className="mt-2 flex items-center gap-2 font-mono text-xs">
                    <span className="rounded bg-[#111318] dark:bg-white/10 px-2 py-0.5 font-semibold text-white">
                      {project.tier} · {project.score}/100
                    </span>
                    <span className="text-[#565E6B] dark:text-[#9CA3AF] truncate">{project.metric}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 border-y hairline py-3.5">
                  {axes.map((axis) => {
                    const value = breakdown[axis.key];
                    return (
                      <div key={axis.key} className="flex flex-col gap-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#565E6B] dark:text-[#9CA3AF]">{axis.label}</span>
                          <span className="font-mono font-semibold tabular-nums text-[#111318] dark:text-white">
                            {value}
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7EB] dark:bg-[#222733]">
                          <div className="h-full rounded-full" style={{ width: `${value}%`, backgroundColor: accent }} />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <dl className="space-y-2 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#565E6B] dark:text-[#9CA3AF]">{locale === 'fr' ? 'Catégorie' : 'Category'}</dt>
                    <dd className="font-medium text-[#111318] dark:text-[#E5E7EB] text-right">
                      {CATEGORY_LABELS[locale][project.category]}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#565E6B] dark:text-[#9CA3AF]">Stack</dt>
                    <dd className="font-mono text-[11px] text-[#111318] dark:text-[#E5E7EB] text-right">
                      {project.stack.join(', ')}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#565E6B] dark:text-[#9CA3AF]">{locale === 'fr' ? 'Lien' : 'Link'}</dt>
                    <dd className="font-medium text-[11px] text-[#111318] dark:text-[#E5E7EB]">
                      {getProjectCtaLabel(project, locale, true)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#565E6B] dark:text-[#9CA3AF]">Date</dt>
                    <dd className="font-mono tabular-nums text-[#111318] dark:text-[#E5E7EB]">
                      {formatDate(project.publishedAt, locale)}
                    </dd>
                  </div>
                </dl>

                <a
                  href={safeExternalUrl(project.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#111318] dark:bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#262B36] dark:hover:bg-[#1D4ED8] focus-ring"
                >
                  <span>{getProjectCtaLabel(project, locale, false)}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
