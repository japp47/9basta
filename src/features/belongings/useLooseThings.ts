import { useEffect, useEffectEvent, type RefObject } from 'react';
import { knock, wakeSound } from '@/features/bag3d/sound';
import { useAmbientMotion } from '@/hooks/useMotionPreference';
import { damp } from '@/lib/maths';
import { Drift, sideOf, type Packed, type View } from './drift';
import { THINGS } from './things';

/** Seconds before the first thing comes out, and between one and the next. */
const FIRST_OUT = 0.9;
const OUT_GAP = 0.09;
/** Further than this and it was carried, not tapped. */
const CARRIED_PX = 6;
const POINTER_FOLLOW = 3;
/** The opening, from the top of the bag's box, and how near counts as in, both as a share of its height. */
const MOUTH = 0.36;
const REACH = { x: 0.3, y: 0.42 } as const;
const LOUDNESS = { left: 0.35, returned: 0.8 } as const;
const NOWHERE = { x: 0, y: 0 };
export const THING = '[data-thing]';

interface LooseThingsOptions {
  /** Holds one `data-thing` element for each thing, in the same order. */
  layer: RefObject<HTMLElement | null>;
  things: readonly Packed[];
  /** What they come out of and go into. Without one they just hang there. */
  bag?: RefObject<HTMLElement | null>;
  isOn: boolean;
  isPacked?: (index: number) => boolean;
  /** Let go over the bag. */
  onDrop?: (index: number) => void;
}

function measure(layer: HTMLElement, bag: HTMLElement | null | undefined): { view: View; middle: number; reach: number } {
  const { top, width, height } = layer.getBoundingClientRect();
  if (!bag) return { view: { width, height, mouth: NOWHERE }, middle: height / 2, reach: 0 };
  const box = bag.getBoundingClientRect();
  return { view: { width, height, mouth: { x: 0, y: box.height * (MOUTH - 0.5) } }, middle: box.top - top + box.height / 2, reach: box.height };
}

/** Real things that float, can be picked up, carried and thrown, and go into a bag if there is one. */
export function useLooseThings({ layer, things, bag, isOn, isPacked, onDrop }: LooseThingsOptions): void {
  const isAnimated = useAmbientMotion();
  const isIn = useEffectEvent((index: number) => isPacked?.(index) ?? false);
  const drop = useEffectEvent((index: number) => onDrop?.(index));

  useEffect(() => {
    const host = layer.current;
    if (!host || !isOn) return;
    const elements = [...host.querySelectorAll<HTMLElement>(THING)];
    const drifts = things.map((thing, index) => new Drift(thing, index));
    let measured = measure(host, bag?.current);
    let held: { index: number; id: number; grip: { x: number; y: number }; from: { x: number; y: number }; hand: { x: number; y: number }; isCarried: boolean } | null = null;
    let wasCarried = false;
    const mouse = { x: 0, y: 0 };
    const pointer = { x: 0, y: 0 };

    const resize = () => {
      measured = measure(host, bag?.current);
      host.style.setProperty('--middle', `${measured.middle.toFixed(1)}px`);
      things.forEach((thing, index) => elements[index]?.style.setProperty('--side', `${sideOf(thing, measured.view).toFixed(0)}px`));
    };
    const place = (event: PointerEvent) => {
      const { left, top } = host.getBoundingClientRect();
      return { x: event.clientX - left - measured.view.width / 2, y: event.clientY - top - measured.middle };
    };
    const onDown = (event: PointerEvent) => {
      const element = event.target instanceof Element ? event.target.closest<HTMLElement>(THING) : null;
      const index = element ? elements.indexOf(element) : -1;
      const drift = drifts[index];
      if (!element || !drift || event.button !== 0 || held || isIn(index)) return;
      wakeSound();
      element.setPointerCapture(event.pointerId);
      element.dataset.carried = '';
      const from = place(event);
      held = { index, id: event.pointerId, from, grip: { x: drift.at.x - from.x, y: drift.at.y - from.y }, hand: { ...drift.at }, isCarried: false };
      wasCarried = false;
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') {
        mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        mouse.y = (event.clientY / window.innerHeight) * 2 - 1;
      }
      if (held?.id !== event.pointerId) return;
      const at = place(event);
      held.hand = { x: at.x + held.grip.x, y: at.y + held.grip.y };
      held.isCarried ||= Math.hypot(at.x - held.from.x, at.y - held.from.y) > CARRIED_PX;
    };
    const onUp = (event: PointerEvent) => {
      if (held?.id !== event.pointerId) return;
      const { index, hand, isCarried } = held;
      held = null;
      wasCarried = isCarried;
      delete elements[index]?.dataset.carried;
      const { reach } = measured;
      if (isCarried && event.type === 'pointerup' && Math.abs(hand.x) < reach * REACH.x && Math.abs(hand.y) < reach * REACH.y) drop(index);
    };
    // Letting go of something you carried is not a tap on it.
    const onClick = (event: MouseEvent) => {
      if (wasCarried && event.detail > 0) event.stopPropagation();
      wasCarried = false;
    };

    let frame = 0;
    let time = 0;
    let before = performance.now();
    const move = (now: number) => {
      const delta = (now - before) / 1000;
      before = now;
      time += delta;
      pointer.x = damp(pointer.x, mouse.x, POINTER_FOLLOW, delta);
      pointer.y = damp(pointer.y, mouse.y, POINTER_FOLLOW, delta);
      const wait = bag && isAnimated ? FIRST_OUT : 0;
      drifts.forEach((drift, index) => {
        const element = elements[index];
        const thing = things[index];
        if (!element || !thing) return;
        const hand = held?.index === index && held.isCarried ? held.hand : undefined;
        const isOut = !isIn(index) && time >= wait + index * (isAnimated ? OUT_GAP : 0);
        const news = drift.step(element, { isOut, isAnimated, time, delta, view: measured.view, pointer, hand });
        if (news && bag) knock(THINGS[thing.id].sound, LOUDNESS[news]);
      });
      frame = requestAnimationFrame(move);
    };

    resize();
    const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize);
    watch?.observe(host);
    host.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    host.addEventListener('click', onClick, true);
    frame = requestAnimationFrame(move);
    return () => {
      cancelAnimationFrame(frame);
      watch?.disconnect();
      host.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      host.removeEventListener('click', onClick, true);
      for (const element of elements) delete element.dataset.carried;
    };
  }, [layer, things, bag, isOn, isAnimated]);
}
