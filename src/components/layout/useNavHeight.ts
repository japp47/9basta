import { useLayoutEffect, type RefObject } from 'react';

/**
 * Publishes the real height of what stands above a page. They cannot be fixed numbers: the announcement runs to two lines on a
 * narrow phone.
 * --nav-height is the menu bar, which stays on screen on a phone: for sections that stick under it.
 * --top-height is the announcement and the menu bar together: for a first section that fills the rest of the screen.
 */
export function useNavHeight(notice: RefObject<HTMLElement | null>, header: RefObject<HTMLElement | null>): void {
  useLayoutEffect(() => {
    const line = notice.current;
    const bar = header.current;
    if (!line || !bar) return;
    const publish = () => {
      const { style } = document.documentElement;
      style.setProperty('--nav-height', `${bar.offsetHeight}px`);
      style.setProperty('--top-height', `${line.offsetHeight + bar.offsetHeight}px`);
    };
    publish();
    if (typeof ResizeObserver === 'undefined') return;
    const size = new ResizeObserver(publish);
    size.observe(line);
    size.observe(bar);
    return () => size.disconnect();
  }, [notice, header]);
}
