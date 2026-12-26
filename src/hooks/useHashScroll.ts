import { useEffect } from 'react';
import { useLocation } from 'react-router';

/** How long a section is kept in place while the lists above it load. */
const SETTLE_LIMIT_MS = 8_000;
/** The visitor has started to move by themselves. */
const TAKEOVER_EVENTS = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;

function sectionFor(hash: string): string {
  try {
    return decodeURIComponent(hash.slice(1));
  } catch {
    return '';
  }
}

/**
 * Scrolls to #section links (the router does not), once the section has rendered. Lists above it are still loading then, and
 * push it down when they arrive, so it is brought back each time the page changes height, until the visitor moves.
 */
export function useHashScroll(): void {
  const { hash, pathname } = useLocation();
  useEffect(() => {
    const id = sectionFor(hash);
    const page = document.getElementById('main');
    if (!id || !page) return;

    const show = (behavior: ScrollBehavior) => document.getElementById(id)?.scrollIntoView({ behavior });
    const frame = requestAnimationFrame(() => show('auto'));
    let height = page.offsetHeight;
    const size =
      typeof ResizeObserver === 'undefined'
        ? null
        : new ResizeObserver(() => {
            if (page.offsetHeight === height) return;
            height = page.offsetHeight;
            show('instant');
          });
    size?.observe(page);

    const letGo = () => {
      cancelAnimationFrame(frame);
      size?.disconnect();
      window.clearTimeout(limit);
      TAKEOVER_EVENTS.forEach((name) => window.removeEventListener(name, letGo));
    };
    const limit = window.setTimeout(letGo, SETTLE_LIMIT_MS);
    TAKEOVER_EVENTS.forEach((name) => window.addEventListener(name, letGo, { passive: true }));
    return letGo;
  }, [hash, pathname]);
}
