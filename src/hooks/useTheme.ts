import { useLayoutEffect } from 'react';
import { flushSync } from 'react-dom';
import { create } from 'zustand';
import { DEFAULT_THEME, THEME_BAR_COLOUR, THEME_STORAGE_KEY, THEMELESS_PAGE_THEME, THEMES, type Theme } from '@/constants/theme';

function readTheme(): Theme {
  try {
    // eslint-disable-next-line no-restricted-properties -- 'light' or 'dark' is a display setting, not a token or personal data
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return THEMES.find((theme) => theme === saved) ?? DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

function saveTheme(theme: Theme): void {
  try {
    // eslint-disable-next-line no-restricted-properties -- same: only 'light' or 'dark' is ever written
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Private windows can refuse storage. The switch still works until the tab closes.
  }
}

interface ThemeState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  theme: readTheme(),
  setTheme: (theme) => {
    saveTheme(theme);
    set({ theme });
  },
}));

/** Mirrors the theme onto <html data-theme>. Chhutti has no themes of its own, so it stays as it is, whatever was chosen. */
export function useThemeAttribute(hasDarkTheme: boolean): void {
  const chosen = useThemeStore((state) => state.theme);
  const theme = hasDarkTheme ? chosen : THEMELESS_PAGE_THEME;
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_BAR_COLOUR[theme]);
  }, [theme]);
}

/** Runs a change of theme so it spreads out from `source`, like light leaving a room. Browsers that can't do that just change. */
export function spreadFrom(source: Element, isAnimated: boolean, change: () => void): void {
  if (!isAnimated || typeof document.startViewTransition !== 'function') {
    change();
    return;
  }
  const box = source.getBoundingClientRect();
  const root = document.documentElement;
  root.style.setProperty('--switch-x', `${Math.round(box.left + box.width / 2)}px`);
  root.style.setProperty('--switch-y', `${Math.round(box.top + box.height / 2)}px`);
  document.startViewTransition(() => flushSync(change));
}
