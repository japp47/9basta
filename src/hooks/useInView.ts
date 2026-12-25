import { useEffect, useState, type RefObject } from 'react';

/** True while the element is on screen, so off-screen work (WebGL frames) can stop. */
export function useInView(ref: RefObject<Element | null>, rootMargin = '120px'): boolean {
  const [isInView, setIsInView] = useState(true);
  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setIsInView(Boolean(entry?.isIntersecting)), { rootMargin });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, rootMargin]);
  return isInView;
}

/** Turns true once, the first time the element comes within `rootMargin` of the screen. For loading heavy things late. */
export function useHasBeenNear(ref: RefObject<Element | null>, rootMargin: string): boolean {
  const [hasBeenNear, setHasBeenNear] = useState(() => typeof IntersectionObserver === 'undefined');
  useEffect(() => {
    const element = ref.current;
    if (!element || hasBeenNear) return;
    const observer = new IntersectionObserver(([entry]) => entry?.isIntersecting && setHasBeenNear(true), { rootMargin });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, rootMargin, hasBeenNear]);
  return hasBeenNear;
}
