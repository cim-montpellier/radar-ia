import { useState } from 'react';
import { Menu, Search, X } from 'lucide-react';
import type { AppRoute, Locale } from '../types/catalog';
import { COPY } from '../data/i18n';
import { buildHashRoute } from '../lib/router';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  route: AppRoute;
  locale: Locale;
  favoritesCount: number;
  hoursAgo: number;
  onNavigate: (route: AppRoute) => void;
  onOpenPalette: () => void;
}

export function Header({
  route,
  locale,
  favoritesCount,
  hoursAgo,
  onNavigate,
  onOpenPalette,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = COPY[locale];

  const navItems: Array<{ label: string; target: AppRoute; active: boolean }> = [
    {
      label: t.navExplore,
      target: { view: 'explore' },
      active: route.view === 'explore' || route.view === 'detail',
    },
    {
      label: t.navCollections,
      target: { view: 'collections' },
      active: route.view === 'collections',
    },
    {
      label: favoritesCount > 0 ? `${t.navFavorites} (${favoritesCount})` : t.navFavorites,
      target: { view: 'favorites' },
      active: route.view === 'favorites',
    },
    {
      label: t.navPipeline,
      target: { view: 'pipeline' },
      active: route.view === 'pipeline',
    },
  ];

  const handleNavClick = (event: React.MouseEvent, target: AppRoute) => {
    event.preventDefault();
    onNavigate(target);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b hairline bg-[#F6F6F7]/90 dark:bg-[#090A0D]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a
          href={buildHashRoute({ view: 'explore' })}
          onClick={(e) => handleNavClick(e, { view: 'explore' })}
          className="font-display text-base sm:text-lg font-bold tracking-tight text-[#111318] dark:text-[#F4F5F7] whitespace-nowrap shrink-0 focus-ring rounded"
        >
          {t.siteTitle}
        </a>

        <nav aria-label="Navigation principale" className="hidden md:flex items-center gap-6 text-sm">
          {navItems.map((item) => (
            <a
              key={item.target.view}
              href={buildHashRoute(item.target)}
              onClick={(e) => handleNavClick(e, item.target)}
              aria-current={item.active ? 'page' : undefined}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors focus-ring rounded ${
                item.active
                  ? 'font-semibold text-[#111318] dark:text-[#F4F5F7] underline decoration-[#2563EB] dark:decoration-[#60A5FA] decoration-2 underline-offset-8'
                  : 'font-medium text-[#565E6B] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-[#F4F5F7]'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={buildHashRoute({ view: 'pipeline' })}
            onClick={(e) => handleNavClick(e, { view: 'pipeline' })}
            className="hidden sm:inline-flex h-8 items-center gap-1.5 rounded-full border hairline bg-white dark:bg-[#12151C] px-3 text-[11px] font-medium tracking-normal text-[#374151] dark:text-[#CBD5E1] hover:border-emerald-500/40 whitespace-nowrap shrink-0 focus-ring"
          >
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" aria-hidden="true" />
            <span className="tabular-nums tracking-normal">{t.updatedAgo(hoursAgo)}</span>
          </a>

          <PWAInstallButton locale={locale} />

          <button
            type="button"
            onClick={onOpenPalette}
            aria-label={`${t.searchBtn} (Cmd+K)`}
            className="inline-flex h-8 items-center gap-2 rounded-lg border hairline bg-white dark:bg-[#12151C] px-3 text-xs font-medium text-[#3F4652] dark:text-[#D1D5DB] hover:border-[#2563EB]/40 dark:hover:border-[#60A5FA]/40 whitespace-nowrap shrink-0 focus-ring"
          >
            <Search className="h-3.5 w-3.5 text-[#6B7280]" aria-hidden="true" />
            <span>{t.searchBtn}</span>
            <kbd className="hidden lg:inline font-mono text-[10px] text-[#6B7280]">⌘K</kbd>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            className="inline-flex md:hidden h-8 w-8 items-center justify-center rounded-lg border hairline bg-white dark:bg-[#12151C] text-[#111318] dark:text-[#F4F5F7] focus-ring"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Navigation mobile"
          className="md:hidden border-t hairline bg-[#F6F6F7] dark:bg-[#090A0D] px-4 py-2.5 flex flex-col gap-1"
        >
          {navItems.map((item) => (
            <a
              key={item.target.view}
              href={buildHashRoute(item.target)}
              onClick={(e) => handleNavClick(e, item.target)}
              className={`px-3 py-2 rounded-lg text-sm font-medium ${
                item.active
                  ? 'bg-white dark:bg-[#161922] text-[#111318] dark:text-white'
                  : 'text-[#565E6B] dark:text-[#9CA3AF]'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
