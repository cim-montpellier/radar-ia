import { Columns2, X } from 'lucide-react';
import type { Locale, ProjectItem } from '../types/catalog';
import { COPY } from '../data/i18n';

interface CompareTrayProps {
  selected: ProjectItem[];
  locale: Locale;
  onOpen: () => void;
  onRemove: (slug: string) => void;
  onClear: () => void;
}

export function CompareTray({
  selected,
  locale,
  onOpen,
  onRemove,
  onClear,
}: CompareTrayProps) {
  const t = COPY[locale];
  if (selected.length === 0) return null;

  return (
    <div
      role="region"
      aria-label={t.compareTitle}
      className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2 w-[calc(100%-2rem)] max-w-2xl rounded-xl border border-[#2563EB]/35 dark:border-[#60A5FA]/35 bg-white/95 dark:bg-[#131722]/95 px-4 py-2.5 shadow-2xl backdrop-blur-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="font-mono text-xs font-semibold tabular-nums text-[#2563EB] dark:text-[#60A5FA]">
            {t.compareTray(selected.length)}
          </span>
          {selected.map((item) => (
            <button
              key={item.slug}
              type="button"
              onClick={() => onRemove(item.slug)}
              className="inline-flex items-center gap-1 rounded-md border hairline bg-[#F6F6F7] dark:bg-[#1D2230] px-2 py-0.5 text-xs text-[#111318] dark:text-[#E5E7EB] max-w-[140px] focus-ring"
            >
              <span className="truncate">{item.title}</span>
              <X className="h-3 w-3 shrink-0 text-[#6B7280]" aria-hidden="true" />
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onClear}
            className="text-xs font-medium text-[#565E6B] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-white focus-ring rounded px-1.5 py-1"
          >
            {t.compareClear}
          </button>
          <button
            type="button"
            disabled={selected.length < 2}
            onClick={onOpen}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#111318] dark:bg-[#2563EB] px-3 text-xs font-semibold text-white disabled:opacity-40 whitespace-nowrap focus-ring"
          >
            <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.compareOpen}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
