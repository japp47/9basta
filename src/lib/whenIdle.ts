/** Runs work when the browser has nothing better to do. Returns a way to call it off. Safari has no idle callback, so it waits a moment there. */
const FALLBACK_MS = 200;

export function whenIdle(work: () => void): () => void {
  if (typeof requestIdleCallback === 'function') {
    const id = requestIdleCallback(work, { timeout: 2000 });
    return () => cancelIdleCallback(id);
  }
  const id = setTimeout(work, FALLBACK_MS);
  return () => clearTimeout(id);
}
