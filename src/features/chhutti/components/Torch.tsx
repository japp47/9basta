import { useRef, type RefObject } from 'react';
import { cn } from '@/lib/cn';
import { usePointerLight } from '@/hooks/usePointerLight';

interface TorchProps {
  /** The picture's frame. The light follows the mouse inside it. */
  area: RefObject<HTMLElement | null>;
  /** Where the light rests: the centre of the box, as left and top, and its size. It has to be over twice the frame's diagonal. */
  className: string;
  /** How dark the room is where the light does not reach, 0 to 1. */
  dark?: number;
}

/**
 * A dark room with one soft light in it. It is a sheet of near-black with a hole, laid over a bright picture, so moving the
 * light only moves one layer. If the block has a scroll progress (--p), the light also grows with it.
 */
export function Torch({ area, className, dark = 1 }: TorchProps) {
  const sheet = useRef<HTMLDivElement>(null);
  usePointerLight(sheet, area);
  return (
    <div
      ref={sheet}
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute will-change-transform',
        '[transform:translate3d(var(--x,0px),var(--y,0px),0)_scale(calc(1+var(--p,0)*var(--grow,0)))]',
        className,
      )}
    >
      <div style={{ opacity: dark }} className="size-full bg-[radial-gradient(circle_closest-side,rgb(5_5_5/0)_3%,rgb(5_5_5/.34)_9%,rgb(5_5_5/.68)_16%,rgb(5_5_5/.84)_26%,rgb(5_5_5/.88)_40%)] motion-safe:animate-breathe" />
    </div>
  );
}
