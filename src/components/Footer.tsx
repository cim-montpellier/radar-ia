import { Rss } from 'lucide-react';
import type { AppRoute, Locale } from '../types/catalog';
import { COPY } from '../data/i18n';
import { buildHashRoute } from '../lib/router';

interface FooterProps {
  locale: Locale;
  onNavigate: (route: AppRoute) => void;
  onOpenPalette: () => void;
}

export function Footer({ locale, onNavigate, onOpenPalette }: FooterProps) {
  const t = COPY[locale];
  return (
    <footer className="mt-16 border-t hairline">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-7 text-xs text-[#565E6B] dark:text-[#9CA3AF] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <p>{t.footerNote}</p>
          <p className="mt-1 text-[11px] opacity-80">{t.footerSub}</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onOpenPalette}
            className="font-mono text-[11px] hover:text-[#111318] dark:hover:text-white focus-ring rounded"
          >
            ⌘K · / · g · l · t
          </button>
          <a
            href="./feed.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[#111318] dark:text-white hover:underline focus-ring rounded"
          >
            <Rss className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
            <span>{t.rssSubscribe}</span>
          </a>
          <a
            href={buildHashRoute({ view: 'pipeline' })}
            onClick={(e) => {
              e.preventDefault();
              onNavigate({ view: 'pipeline' });
            }}
            className="font-medium text-[#111318] dark:text-white hover:underline focus-ring rounded"
          >
            {t.navPipeline}
          </a>
        </div>
      </div>
    </footer>
  );
}
