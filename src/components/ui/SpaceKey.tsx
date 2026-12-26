import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';

interface SpaceKeyProps extends ComponentProps<'button'> {
  isDown: boolean;
  /** Nothing more to wait for: the key asks to be let go. */
  isFull: boolean;
  /** Off when only the button works, as it is with motion paused. Then the key does not call itself the spacebar. */
  takesSpace?: boolean;
}

/**
 * The spacebar, standing on its own edge. It goes down when the real one does, and fills from left to right with `--fill`, 0 to 1,
 * from anything around it. A phone has no spacebar, so there it says so and is held with a finger.
 */
export function SpaceKey({ isDown, isFull, takesSpace = true, className, ...props }: SpaceKeyProps) {
  const word = isFull && isDown ? (
    'let go'
  ) : !takesSpace ? (
    'this'
  ) : (
    <>
      <span className="pointer-coarse:hidden">spacebar</span>
      <span className="hidden pointer-coarse:inline">this</span>
    </>
  );
  return (
    <button type="button" {...props} data-down={isDown || undefined} className={cn('space-key headline', className)}>
      <span aria-hidden="true" className="space-key-cap">
        {word}
        {/* The same word again in black, inside the yellow, so it stays readable as the yellow passes. */}
        <span className="space-key-fill">
          <span>{word}</span>
        </span>
      </span>
    </button>
  );
}
