import { useLayoutEffect, type RefObject } from 'react';

/**
 * Publishes the header's real height as --nav-height, for sections that fill the rest of the screen or stick under it.
 * It cannot be a fixed number: the announcement runs to two lines on a narrow phone.
 */
export function useNavHeight(header: RefObject<HTMLElement | null>): void {
  useLayoutEffect(() => {
    const bar = header.current;
    if (!bar) return;
    const publish = () => document.documentElement.style.setProperty('--nav-height', `${bar.offsetHeight}px`);
    publish();
    if (typeof ResizeObserver === 'undefined') return;
    const size = new ResizeObserver(publish);
    size.observe(bar);
    return () => size.disconnect();
  }, [header]);
}
