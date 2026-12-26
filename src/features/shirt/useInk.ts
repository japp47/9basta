import { useCallback, useEffect, useEffectEvent, useRef, type PointerEvent, type RefObject } from 'react';
import { drawMark, NOTE_FONT, repaint, toPoint, type Line, type Mark, type PenId } from './ink';

interface Ink {
  onPointerDown: (event: PointerEvent<HTMLCanvasElement>) => void;
  onPointerMove: (event: PointerEvent<HTMLCanvasElement>) => void;
  onPointerUp: (event: PointerEvent<HTMLCanvasElement>) => void;
}

/** Draws the marks on the canvas, and the line under your hand while you write. `canTouch` is off while a finger should scroll the page. */
export function useInk(canvas: RefObject<HTMLCanvasElement | null>, marks: readonly Mark[], pen: PenId, canTouch: boolean, onLine: (line: Line) => void): Ink {
  const writing = useRef<{ id: number; line: Line } | null>(null);

  const drawAll = useEffectEvent(() => {
    if (canvas.current) repaint(canvas.current, writing.current ? [...marks, writing.current.line] : marks);
  });

  useEffect(() => drawAll(), [marks]);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    // The handwriting font arrives after the first paint.
    void document.fonts?.load(`700 32px ${NOTE_FONT}`).then(() => drawAll());
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => drawAll());
    observer.observe(element);
    return () => observer.disconnect();
  }, [canvas]);

  const onPointerDown = useCallback(
    (event: PointerEvent<HTMLCanvasElement>) => {
      if (writing.current || event.button !== 0 || (event.pointerType === 'touch' && !canTouch)) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      const at = toPoint(event.clientX, event.clientY, event.currentTarget.getBoundingClientRect());
      writing.current = { id: event.pointerId, line: { kind: 'line', pen, points: [at] } };
    },
    [pen, canTouch],
  );

  const onPointerMove = useCallback((event: PointerEvent<HTMLCanvasElement>) => {
    const current = writing.current;
    if (current?.id !== event.pointerId) return;
    const element = event.currentTarget;
    const box = element.getBoundingClientRect();
    // Every point the hand passed since the last frame, not just the last one.
    const steps = event.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const step of steps.length > 0 ? steps : [event]) current.line.points.push(toPoint(step.clientX, step.clientY, box));
    const ctx = element.getContext('2d');
    if (ctx) drawMark(ctx, { ...current.line, points: current.line.points.slice(-steps.length - 4) }, element.width, element.height);
  }, []);

  const onPointerUp = useCallback(
    (event: PointerEvent<HTMLCanvasElement>) => {
      const current = writing.current;
      if (current?.id !== event.pointerId) return;
      writing.current = null;
      onLine(current.line);
    },
    [onLine],
  );

  return { onPointerDown, onPointerMove, onPointerUp };
}
