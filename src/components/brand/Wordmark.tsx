import { BRAND } from '@/constants/colours';
import { cn } from '@/lib/cn';

const VIEW_W = 538;
const VIEW_H = 160;
const STROKE = 18;

interface WordmarkProps {
  /** Height in px. */
  size: number;
  color?: string;
  bg?: string;
  className?: string;
  /** Set when the wordmark is the only name on a link. */
  label?: string;
}

const A_GLYPH = (
  <>
    <path d="M9 160 V31 A22 22 0 0 1 31 9 H41 A22 22 0 0 1 63 31 V160" fill="none" strokeWidth={STROKE} />
    <rect x="9" y="104" width="54" height="18" />
  </>
);

/** The 9BASTA wordmark, drawn as geometry so it needs no font. */
export function Wordmark({ size, color = BRAND.INK, bg = BRAND.PAPER, className, label }: WordmarkProps) {
  const width = Math.round(((size * VIEW_W) / VIEW_H) * 100) / 100;
  const a11y = label ? { role: 'img' as const, 'aria-label': label } : { 'aria-hidden': true as const };
  return (
    <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} width={width} height={size} className={cn('block shrink-0', className)} {...a11y}>
      <g fill={color} stroke={color}>
        <rect x="9" y="9" width="82" height="82" rx="30" fill="none" strokeWidth={STROKE} />
        <rect x="82" y="50" width="18" height="110" stroke="none" />
        <g stroke={bg} strokeWidth="1.6" fill="none">
          <rect x="85" y="103" width="12" height="16" />
          <path d="M85 103 L97 119 M97 103 L85 119" />
        </g>
        <g transform="translate(114 0)">
          <rect x="0" y="0" width="18" height="160" stroke="none" />
          <path
            d="M0 9 H40 A22 22 0 0 1 62 31 V49 A22 22 0 0 1 40 71 H0 M0 71 H46 A22 22 0 0 1 68 93 V129 A22 22 0 0 1 46 151 H0"
            fill="none"
            strokeWidth={STROKE}
          />
        </g>
        <g transform="translate(205 0)" strokeWidth={0}>
          {A_GLYPH}
        </g>
        <g transform="translate(291 0)">
          <path
            d="M66 32 V27 A18 18 0 0 0 48 9 H27 A18 18 0 0 0 9 27 V62 A18 18 0 0 0 27 80 H48 A18 18 0 0 1 66 98 V133 A18 18 0 0 1 48 151 H27 A18 18 0 0 1 9 133 V128"
            fill="none"
            strokeWidth={STROKE}
          />
        </g>
        <g transform="translate(380 0)" stroke="none">
          <rect x="0" y="0" width="72" height="18" />
          <rect x="27" y="0" width="18" height="160" />
        </g>
        <g transform="translate(466 0)" strokeWidth={0}>
          {A_GLYPH}
        </g>
      </g>
    </svg>
  );
}
