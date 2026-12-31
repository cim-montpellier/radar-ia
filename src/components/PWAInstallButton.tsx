import { Download } from 'lucide-react';
import type { Locale } from '../types/catalog';
import { COPY } from '../data/i18n';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  locale: Locale;
}

export function PWAInstallButton({ locale }: PWAInstallButtonProps) {
  const { canInstall, promptInstall } = usePWAInstall();
  if (!canInstall) return null;

  return (
    <button
      type="button"
      onClick={() => void promptInstall()}
      className="hidden sm:inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#2563EB]/30 bg-[#2563EB]/10 px-2.5 text-xs font-semibold text-[#1D4ED8] dark:border-[#60A5FA]/35 dark:bg-[#60A5FA]/15 dark:text-[#93C5FD] hover:bg-[#2563EB]/15 whitespace-nowrap shrink-0 focus-ring"
    >
      <Download className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{COPY[locale].installApp}</span>
    </button>
  );
}
