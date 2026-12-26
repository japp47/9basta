// Sets the theme before the first paint, so a page never flashes the wrong colours. The rest lives in src/hooks/useTheme.ts.
// The site is dark unless this visitor has switched the lights on.
// Chhutti is always black and has no themes. Keep this in step with `ground: 'night'` in src/app/router.tsx.
let lights = null;
try {
  lights = localStorage.getItem('9basta:lights');
} catch {
  // Storage is blocked: use the default.
}
if (!['/klub/chhutti'].includes(location.pathname.replace(/\/$/, '')) && lights !== 'light') document.documentElement.dataset.theme = 'dark';
