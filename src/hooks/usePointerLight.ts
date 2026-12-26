import { useEffect, type RefObject } from 'react';
import { useAmbientMotion } from '@/hooks/useMotionPreference';
import { damp } from '@/lib/maths';

/** How quickly the light catches up with the mouse. */
const FOLLOW = 5;
/** Close enough, in pixels, to stop drawing. */
const ARRIVED = 0.4;
const LONGEST_FRAME = 0.05;

interface PointerLightOptions {
  /** Lower is lazier. */
  follow?: number;
  /** Eases into a move as well as out of it, for a large light that should drift and never jump. */
  isSoft?: boolean;
}

/**
 * Moves `light` after the mouse, by writing --x and --y: pixels from where CSS put it. It draws only while it is moving.
 * `area` is what listens; without one the whole page does. Touch is left alone, and so is everyone who asked for less motion.
 */
export function usePointerLight(light: RefObject<HTMLElement | null>, area?: RefObject<HTMLElement | null>, { follow = FOLLOW, isSoft = false }: PointerLightOptions = {}): void {
  const isOn = useAmbientMotion();
  useEffect(() => {
    const lamp = light.current;
    const host: HTMLElement | Document | null = area ? area.current : document;
    if (!lamp || !host || !isOn) return;
    const at = { x: 0, y: 0 };
    const to = { x: 0, y: 0 };
    /** What a soft light chases: it chases the mouse itself, one step behind. */
    const via = isSoft ? { x: 0, y: 0 } : to;
    let frame = 0;
    let last = 0;

    const move = (now: number) => {
      const step = Math.min((now - last) / 1000, LONGEST_FRAME);
      last = now;
      if (isSoft) {
        via.x = damp(via.x, to.x, follow, step);
        via.y = damp(via.y, to.y, follow, step);
      }
      at.x = damp(at.x, via.x, follow, step);
      at.y = damp(at.y, via.y, follow, step);
      lamp.style.setProperty('--x', `${at.x.toFixed(1)}px`);
      lamp.style.setProperty('--y', `${at.y.toFixed(1)}px`);
      frame = Math.hypot(to.x - at.x, to.y - at.y) > ARRIVED ? requestAnimationFrame(move) : 0;
    };
    const go = (x: number, y: number) => {
      to.x = x;
      to.y = y;
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(move);
    };
    const onMove = (event: Event) => {
      if (!(event instanceof PointerEvent) || event.pointerType === 'touch') return;
      const frameBox = lamp.offsetParent?.getBoundingClientRect();
      const restX = lamp.offsetLeft + lamp.offsetWidth / 2;
      const restY = lamp.offsetTop + lamp.offsetHeight / 2;
      go(event.clientX - (frameBox?.left ?? 0) - restX, event.clientY - (frameBox?.top ?? 0) - restY);
      lamp.dataset.lit = 'true';
    };
    const onLeave = () => {
      go(0, 0);
      delete lamp.dataset.lit;
    };
    host.addEventListener('pointermove', onMove, { passive: true });
    host.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      delete lamp.dataset.lit;
      lamp.style.removeProperty('--x');
      lamp.style.removeProperty('--y');
    };
  }, [light, area, isOn, follow, isSoft]);
}
