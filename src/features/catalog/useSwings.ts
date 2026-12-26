import { useEffect, type RefObject } from 'react';
import { useAmbientMotion } from '@/hooks/useMotionPreference';
import { useInView } from '@/hooks/useInView';
import { Swing } from './swing';

const BRUSH = 0.0016;
const SCROLL = 0.0035;
/** They have only just been hung up. */
const HELLO = [0.55, -0.4, 0.48] as const;
/** Further than this and it was pulled, not clicked. */
const PULLED_PX = 6;

/** Makes every `data-swing` element in the rail hang and swing: brush past it, pull it, or swipe the rail. */
export function useSwings(rail: RefObject<HTMLElement | null>, count: number): void {
  const isAnimated = useAmbientMotion();
  const isInView = useInView(rail);

  useEffect(() => {
    const host = rail.current;
    if (!host || !isAnimated || !isInView || count === 0) return;
    const elements = [...host.querySelectorAll<HTMLElement>('[data-swing]')];
    const swings = elements.map((_, index) => {
      const swing = new Swing();
      swing.push(HELLO[index % HELLO.length] ?? 0);
      return swing;
    });
    let frame = 0;
    let before = 0;
    let scrolled = host.scrollLeft;
    let held: { swing: Swing; element: HTMLElement; id: number; x: number; isPulled: boolean } | null = null;
    let wasPulled = false;

    const move = (now: number) => {
      const delta = before ? (now - before) / 1000 : 1 / 60;
      before = now;
      swings.forEach((swing, index) => {
        swing.step(delta);
        elements[index]?.style.setProperty('rotate', `${swing.angle.toFixed(4)}rad`);
      });
      frame = swings.every((swing) => swing.isStill) ? 0 : requestAnimationFrame(move);
    };
    const wake = () => {
      if (frame) return;
      before = 0;
      frame = requestAnimationFrame(move);
    };
    const swingAt = (target: EventTarget | null) => {
      const element = target instanceof Element ? target.closest<HTMLElement>('[data-swing]') : null;
      const swing = element && swings[elements.indexOf(element)];
      return swing ? { element, swing } : null;
    };

    const onDown = (event: PointerEvent) => {
      wasPulled = false;
      const at = swingAt(event.target);
      if (!at || event.button !== 0 || event.pointerType === 'touch') return;
      held = { ...at, id: event.pointerId, x: event.clientX, isPulled: false };
    };
    const onMove = (event: PointerEvent) => {
      if (held?.id === event.pointerId) {
        const { left, width, top } = held.element.parentElement?.getBoundingClientRect() ?? held.element.getBoundingClientRect();
        held.isPulled ||= Math.abs(event.clientX - held.x) > PULLED_PX;
        if (held.isPulled) held.swing.hold(-Math.atan2(event.clientX - held.x + (held.x - left - width / 2) * 0.2, Math.max(120, event.clientY - top)));
        wake();
        return;
      }
      const at = event.pointerType === 'mouse' ? swingAt(event.target) : null;
      if (!at || !event.movementX) return;
      at.swing.push(-event.movementX * BRUSH);
      wake();
    };
    const onUp = (event: PointerEvent) => {
      if (held?.id !== event.pointerId) return;
      wasPulled = held.isPulled;
      held.swing.letGo();
      held = null;
    };
    const onClick = (event: MouseEvent) => {
      if (wasPulled && event.detail > 0) event.preventDefault();
      wasPulled = false;
    };
    const onScroll = () => {
      const by = host.scrollLeft - scrolled;
      scrolled = host.scrollLeft;
      for (const swing of swings) swing.push(-by * SCROLL);
      wake();
    };

    wake();
    host.addEventListener('pointerdown', onDown);
    host.addEventListener('click', onClick, true);
    host.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      cancelAnimationFrame(frame);
      host.removeEventListener('pointerdown', onDown);
      host.removeEventListener('click', onClick, true);
      host.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      for (const element of elements) element.style.removeProperty('rotate');
    };
  }, [rail, count, isAnimated, isInView]);
}
