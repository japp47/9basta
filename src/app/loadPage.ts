/** Set while a tab is reloading itself to find a page, so it only ever tries once. */
const RELOADED_KEY = '9basta:reloaded';

function markReload(): boolean {
  try {
    // eslint-disable-next-line no-restricted-properties -- a flag for this tab, not a token or personal data
    if (sessionStorage.getItem(RELOADED_KEY)) return false;
    // eslint-disable-next-line no-restricted-properties -- same
    sessionStorage.setItem(RELOADED_KEY, 'yes');
    return true;
  } catch {
    // Without storage there is no telling a first try from a tenth, so leave it to the visitor.
    return false;
  }
}

function clearReload(): void {
  try {
    // eslint-disable-next-line no-restricted-properties -- same
    sessionStorage.removeItem(RELOADED_KEY);
  } catch {
    // Nothing was stored.
  }
}

/**
 * Loads a page's own file. Every deploy renames those files, so a tab that was open before it asks for one that is gone. `reload`
 * gets the new site and the page that was asked for. If that does not help either, the error page shows.
 */
export async function loadPage<Page>(load: () => Promise<Page>, reload: () => void): Promise<Page> {
  try {
    const page = await load();
    clearReload();
    return page;
  } catch (error) {
    // Offline, a reload would swap our message for the browser's own.
    if (!navigator.onLine || !markReload()) throw error;
    reload();
    // The browser is leaving this page. Never settling keeps the old one on screen until it has.
    return new Promise<never>(() => undefined);
  }
}
