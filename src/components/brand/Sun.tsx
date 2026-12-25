import { useRef, type RefObject } from 'react';
import { cn } from '@/lib/cn';
import { usePointerLight } from '@/hooks/usePointerLight';

interface SunProps {
  /** The block it shines in. It drifts after the mouse there, mostly sideways. */
  area: RefObject<HTMLElement | null>;
  /** Where its middle rests, as left and top of a box this component centres on. */
  className: string;
}

/** The low sun behind the home page's big moments. One layer, moved with a transform, still on touch and under reduced motion. */
export function Sun({ area, className }: SunProps) {
  const light = useRef<HTMLDivElement>(null);
  usePointerLight(light, area);
  return (
    <div
      ref={light}
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute -z-3 size-[150vmax] will-change-transform [transform:translate3d(calc(-50%+var(--x,0px)*.5),calc(-50%+var(--y,0px)*.18),0)]',
        'bg-[radial-gradient(circle_closest-side,#fffbe9_0%,#ffefb8_12%,rgb(255_214_102/.75)_30%,rgb(255_197_46/.25)_52%,transparent_72%)]',
        className,
      )}
    />
  );
}
