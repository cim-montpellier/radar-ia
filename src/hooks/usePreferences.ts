import { useCallback, useEffect, useState } from 'react';
import type { Locale, ThemeMode } from '../types/catalog';

const THEME_KEY = 'atelier-ia:theme';
const LOCALE_KEY = 'atelier-ia:locale';
const FAVORITES_KEY = 'atelier-ia:favorites';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage unavailable (private mode or quota limit)
  }
}

export function usePreferences() {
  const [theme, setTheme] = useState<ThemeMode>(() =>
    readStorage<ThemeMode>(THEME_KEY, 'dark') === 'light' ? 'light' : 'dark'
  );
  const [locale, setLocale] = useState<Locale>(() =>
    readStorage<Locale>(LOCALE_KEY, 'fr') === 'en' ? 'en' : 'fr'
  );
  const [favorites, setFavorites] = useState<string[]>(() => {
    const stored = readStorage<unknown>(FAVORITES_KEY, []);
    return Array.isArray(stored) ? stored.filter((v): v is string => typeof v === 'string') : [];
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    writeStorage(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = locale;
    writeStorage(LOCALE_KEY, locale);
  }, [locale]);

  useEffect(() => {
    writeStorage(FAVORITES_KEY, favorites);
  }, [favorites]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale((prev) => (prev === 'fr' ? 'en' : 'fr'));
  }, []);

  const toggleFavorite = useCallback((slug: string) => {
    setFavorites((prev) =>
      prev.includes(slug) ? prev.filter((item) => item !== slug) : [slug, ...prev]
    );
  }, []);

  const isFavorite = useCallback((slug: string) => favorites.includes(slug), [favorites]);

  const importFavorites = useCallback((incoming: string[]) => {
    setFavorites((prev) => Array.from(new Set([...incoming, ...prev])));
  }, []);

  return {
    theme,
    locale,
    favorites,
    toggleTheme,
    toggleLocale,
    toggleFavorite,
    isFavorite,
    importFavorites,
  };
}
