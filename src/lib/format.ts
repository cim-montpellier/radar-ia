import type { Locale } from '../types/catalog';

export function formatStars(count: number, locale: Locale): string {
  if (!count || count <= 0) return '—';
  if (count >= 1000) {
    const value = count / 1000;
    const formatted = value >= 10 ? Math.round(value).toString() : value.toFixed(1);
    return `${locale === 'fr' ? formatted.replace('.', ',') : formatted}k`;
  }
  return String(count);
}

export function formatDate(isoDate: string, locale: Locale): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat(locale === 'fr' ? 'fr-FR' : 'en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}
