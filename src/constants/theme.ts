export const THEMES = ['light', 'dark'] as const;
export type Theme = (typeof THEMES)[number];

/** What a first visit gets. public/theme.js holds the same default. */
export const DEFAULT_THEME: Theme = 'dark';
/** Chhutti paints its own black over the light tokens, so it needs these whatever the default is. */
export const THEMELESS_PAGE_THEME: Theme = 'light';
/** Also read by public/theme.js, before the app loads. */
export const THEME_STORAGE_KEY = '9basta:lights';
/** The browser's own bar on phones: haldi by day, black after lights out. */
export const THEME_BAR_COLOUR: Record<Theme, string> = { light: '#E3A21A', dark: '#0A0A0A' };
