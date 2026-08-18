import { useCallback, useEffect, useState } from 'react';

export type Theme = 'dark' | 'light';

const STORAGE_KEY = 'fb-theme';

/** Lit le thème initial (localStorage → sinon sombre) et l'applique au <html>. */
export function initTheme(): Theme {
  const saved = (localStorage.getItem(STORAGE_KEY) as Theme | null) ?? 'dark';
  document.documentElement.dataset.theme = saved;
  return saved;
}

/** Hook de gestion du thème : bascule sombre/clair, persistée. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(
    () => (document.documentElement.dataset.theme as Theme) || 'dark',
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  const toggle = useCallback(
    () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
    [],
  );

  return { theme, toggle };
}
