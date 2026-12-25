import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

const ARROWS = {
  /** Points down and to the left of the note. */
  'down-left': { box: '0 0 64 48', path: 'M58 4 C 44 8, 22 14, 10 38', head: 'M4 30 L10 40 L20 35' },
  'down-right': { box: '0 0 64 48', path: 'M6 4 C 20 8, 42 14, 54 38', head: 'M44 35 L54 40 L60 30' },
  'up-left': { box: '0 0 64 48', path: 'M58 44 C 44 40, 22 34, 10 10', head: 'M4 18 L10 8 L20 13' },
  'up-right': { box: '0 0 64 48', path: 'M6 44 C 20 40, 42 34, 54 10', head: 'M44 13 L54 8 L60 18' },
} as const;

export type HandNoteArrow = keyof typeof ARROWS;

interface HandNoteProps {
  children: ReactNode;
  arrow?: HandNoteArrow;
  /** Where the arrow sits relative to the words. */
  arrowSide?: 'before' | 'after';
  className?: string;
}

/** A handwritten note with a drawn arrow, like a label scribbled on a product photo. */
export function HandNote({ children, arrow = 'down-left', arrowSide = 'before', className }: HandNoteProps) {
  const art = ARROWS[arrow];
  const drawn = (
    <svg viewBox={art.box} className="h-9 w-12 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={art.path} />
      <path d={art.head} />
    </svg>
  );
  return (
    <span className={cn('pointer-events-none flex items-end gap-1 font-note text-[22px] leading-[1.05] font-semibold', className)}>
      {arrowSide === 'before' && drawn}
      <span className="max-w-[11rem]">{children}</span>
      {arrowSide === 'after' && drawn}
    </span>
  );
}
