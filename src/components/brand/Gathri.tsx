import { useId } from 'react';
import { BRAND } from '@/constants/colours';
import { cn } from '@/lib/cn';
import { GATHRI_EYES, GATHRI_MOTIFS, type GathriMood, type GathriMotif } from './gathriParts';

const VIEW_W = 120;
const VIEW_H = 140;
const MOTIF_EYE_SHIFT = -14;
const BODY_PATH = 'M22 64 C22 46 40 42 60 42 C80 42 98 46 98 64 L103 112 C105 128 90 136 60 136 C30 136 15 128 17 112 Z';

export interface GathriProps {
  /** Height in px. Width follows the 120:140 mark. */
  size: number;
  color?: string;
  bg?: string;
  accent?: string;
  mood?: GathriMood;
  motif?: GathriMotif;
  blink?: boolean;
  /** Accessible name. Leave empty when the mark is decorative. */
  label?: string;
  className?: string;
}

/** Gathri, the 9Basta bundle mascot. A city motif sits inside the body when given. */
export function Gathri({
  size,
  color = BRAND.INK,
  bg = BRAND.HALDI,
  accent,
  mood = 'calm',
  motif = 'none',
  blink = false,
  label,
  className,
}: GathriProps) {
  const clipId = useId();
  const colours = { color, bg, accent: accent ?? bg };
  const width = Math.round(((size * VIEW_W) / VIEW_H) * 100) / 100;
  const a11y = label ? { role: 'img' as const, 'aria-label': label } : { 'aria-hidden': true as const };

  return (
    <svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      width={width}
      height={size}
      className={cn('block shrink-0', className)}
      xmlns="http://www.w3.org/2000/svg"
      {...a11y}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={BODY_PATH} />
        </clipPath>
      </defs>
      <path d={BODY_PATH} fill={color} />
      <path d="M47 36 C36 26 26 12 30 6 C36 2 50 16 56 34 Z" fill={color} />
      <path d="M73 36 C84 26 94 12 90 6 C84 2 70 16 64 34 Z" fill={color} />
      <rect x="44" y="32" width="32" height="14" rx="7" fill={color} />
      <rect x="40" y="46" width="40" height="3" rx="1.5" fill={bg} />
      {motif !== 'none' && <g clipPath={`url(#${clipId})`}>{GATHRI_MOTIFS[motif](colours)}</g>}
      <g transform={`translate(0 ${motif === 'none' ? 0 : MOTIF_EYE_SHIFT})`}>
        <g className={blink ? 'origin-center animate-blink [transform-box:fill-box]' : undefined}>
          {GATHRI_EYES[mood](colours)}
        </g>
      </g>
    </svg>
  );
}
