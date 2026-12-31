import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import type { Locale } from '../types/catalog';
import { COPY } from '../data/i18n';

interface OfflineIndicatorProps {
  locale: Locale;
}

export function OfflineIndicator({ locale }: OfflineIndicatorProps) {
  const [online, setOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine
  );

  useEffect(() => {
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  if (online) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-center text-xs font-medium text-amber-800 dark:text-amber-200"
    >
      <span className="inline-flex items-center gap-2">
        <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{COPY[locale].offlineBanner}</span>
      </span>
    </div>
  );
}
