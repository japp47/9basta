import { useEffect, type RefObject } from 'react';
import { usePrefersReducedMotion } from '@/hooks/useMotionPreference';
import { clamp } from '@/lib/maths';

/** pinned: 0 when the block reaches the top, 1 when its end arrives. passing: 0 when it enters below, 1 when it has left above. */
type Span = 'pinned' | 'passing';

const READ: Record<Span, (box: DOMRect, screen: number) => number> = {
  pinned: (box, screen) => -box.top / Math.max(box.height - screen, 1),
  passing: (box, screen) => (screen - box.top) / Math.max(box.height + screen, 1),
};

/**
 * Writes how far a block has scrolled into its --p, from 0 to 1. CSS does the rest, so scrolling never renders React.
 * Under reduced motion --p is not set, and each style falls back to its resting value.
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>, span: Span): void {
  const isReduced = usePrefersReducedMotion();
  useEffect(() => {
    const block = ref.current;
    if (!block || isReduced) return;
    let frame = 0;
    let shown = '';
    const read = () => {
      frame = 0;
      const value = clamp(READ[span](block.getBoundingClientRect(), window.innerHeight), 0, 1).toFixed(4);
      if (value === shown) return;
      shown = value;
      block.style.setProperty('--p', value);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(read);
    };
    read();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      block.style.removeProperty('--p');
    };
  }, [ref, span, isReduced]);
}
