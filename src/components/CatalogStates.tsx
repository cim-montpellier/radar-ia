import { RotateCcw } from 'lucide-react';

export function LoadingGrid() {
  return (
    <div
      aria-busy="true"
      aria-live="polite"
      className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: 6 }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-xl border hairline bg-white dark:bg-[#121418] p-4 animate-pulse"
        >
          <div className="aspect-[16/10] w-full rounded-lg bg-[#E5E7EB] dark:bg-[#1D2028]" />
          <div className="mt-4 h-3 w-28 rounded bg-[#E5E7EB] dark:bg-[#1D2028]" />
          <div className="mt-2.5 h-5 w-2/3 rounded bg-[#E5E7EB] dark:bg-[#1D2028]" />
          <div className="mt-2 h-3 w-full rounded bg-[#E5E7EB] dark:bg-[#1D2028]" />
          <div className="mt-1.5 h-3 w-4/5 rounded bg-[#E5E7EB] dark:bg-[#1D2028]" />
        </div>
      ))}
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, body, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="mt-8 rounded-xl border hairline bg-white dark:bg-[#121418] px-6 py-16 text-center">
      <h2 className="font-display text-xl font-semibold text-[#111318] dark:text-[#F4F5F7]">
        {title}
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-[#565E6B] dark:text-[#9CA3AF]">
        {body}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-[#111318] dark:bg-[#2563EB] px-4 text-sm font-medium text-white hover:bg-[#262B36] dark:hover:bg-[#1D4ED8] focus-ring"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>{actionLabel}</span>
        </button>
      )}
    </div>
  );
}
