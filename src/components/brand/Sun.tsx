import { useRef, type RefObject } from 'react';
import { cn } from '@/lib/cn';
import { usePointerLight } from '@/hooks/usePointerLight';

/** It leans a few pixels towards the mouse, slowly. You should feel it more than see it. */
const DRIFT = { follow: 2.2, isSoft: true } as const;

interface SunProps {
  /** The block it shines in. It leans towards the mouse there, mostly sideways. */
  area: RefObject<HTMLElement | null>;
  /** Where its middle rests, as left and top of a box this component centres on. */
  className: string;
}

/** The low sun behind the home page's big moments. One layer, moved with a transform, still on touch and under reduced motion. */
export function Sun({ area, className }: SunProps) {
  const light = useRef<HTMLDivElement>(null);
  usePointerLight(light, area, DRIFT);
  return (
    <div
      ref={light}
      aria-hidden="true"
      className={cn(
        // Centred with margins, not a transform: the light measures its resting place from the layout.
        'pointer-events-none absolute -z-3 -m-[75vmax] size-[150vmax] will-change-transform [transform:translate3d(calc(var(--x,0px)*.07),calc(var(--y,0px)*.05),0)]',
        'bg-[radial-gradient(circle_closest-side,#fffbe9_0%,#ffefb8_12%,rgb(255_214_102/.75)_30%,rgb(255_197_46/.25)_52%,transparent_72%)]',
        // After lights out it is a single bulb.
        'dark:bg-[radial-gradient(circle_closest-side,rgb(255_178_48/.6)_0%,rgb(250_166_38/.47)_7%,rgb(242_150_28/.33)_14%,rgb(232_134_20/.215)_22%,rgb(220_120_14/.125)_31%,rgb(206_106_10/.062)_41%,rgb(196_98_8/.024)_52%,transparent_66%)]',
        className,
      )}
    />
  );
}
