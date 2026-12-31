import type { Locale } from '../types/catalog';
import { COPY } from '../data/i18n';

interface DirectoryHeroProps {
  totalCount: number;
  modelsCount: number;
  locale: Locale;
}

export function DirectoryHero({ totalCount, modelsCount, locale }: DirectoryHeroProps) {
  const t = COPY[locale];
  return (
    <section className="pt-6 pb-5 sm:pt-8 sm:pb-6">
      <p className="font-mono text-xs tabular-nums text-[#2563EB] dark:text-[#60A5FA]">
        {t.eyebrow(totalCount, modelsCount)}
      </p>
      <h1 className="mt-2 font-display text-[clamp(1.75rem,3.2vw,2.65rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#111318] dark:text-[#F4F5F7] text-balance max-w-3xl">
        {t.headline}
      </h1>
      <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#4B5563] dark:text-[#A3AAB7] max-w-3xl">
        {t.subtitle}
      </p>
    </section>
  );
}
