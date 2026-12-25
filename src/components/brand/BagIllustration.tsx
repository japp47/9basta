import { BAG_COLOURS, patchLook, type BagColourId, type PatchId } from '@/constants/catalog';
import { BRAND } from '@/constants/colours';
import { cn } from '@/lib/cn';
import { Gathri } from './Gathri';
import { Wordmark } from './Wordmark';

const VIEW_W = 300;
const VIEW_H = 380;
const NAME_COLOUR_ON_LIGHT = BRAND.BODY;
const NAME_COLOUR_ON_DARK = BRAND.HALDI;
const TAG_BG = BRAND.HALDI;
const TAG_FG = BRAND.INK;

/** The same parts as the 3D bag, in the same places. */
const MAIN_ZIP = 'M68 246V122Q68 62 124 62H176Q232 62 232 122V246';
const TOP_ZIP = 'M82 142Q150 128 218 142';
const POCKET_ZIP = 'M98 244V226Q98 211 113 211H187Q202 211 202 226V244';
const BELT_TACKS = [87, 118.5, 150, 181.5, 213] as const;
const BUCKLES = [49, 234] as const;
const PULLS = [
  { x: 104, y: 137 },
  { x: 188, y: 211 },
  { x: 231, y: 112 },
] as const;
const SIDE_POCKETS = [
  { body: 'M44 240H78V326H50Q42 290 44 240Z', edge: 'M46 240H76' },
  { body: 'M256 240H222V326H250Q258 290 256 240Z', edge: 'M254 240H224' },
] as const;

export interface BagIllustrationProps {
  /** Height in px. */
  size: number;
  colour: BagColourId;
  patch?: PatchId;
  /** Hang the city tag of the chosen patch from the handle. */
  showTag?: boolean;
  /** Embroidered name, already trimmed to length. */
  name?: string;
  bob?: boolean;
  className?: string;
  /** Accessible name; decorative when omitted. */
  label?: string;
}

/** Flat front view of the Core backpack. Used for cards, thumbnails and as the 3D fallback. */
export function BagIllustration({ size, colour, patch = 'none', showTag = false, name = '', bob = false, className, label }: BagIllustrationProps) {
  const c = BAG_COLOURS[colour].palette;
  const look = patchLook(patch);
  const width = Math.round((size * VIEW_W) / VIEW_H);
  const embroidery = name.trim().toUpperCase();
  const tagCode = showTag ? look.city?.code : undefined;
  const a11y = label ? { role: 'img' as const, 'aria-label': label } : { 'aria-hidden': true as const };

  return (
    <div
      className={cn('relative shrink-0 leading-none', bob && 'motion-safe:animate-bob', className)}
      style={{ width, height: size }}
      {...a11y}
    >
      <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} width={width} height={size} aria-hidden="true">
        <path d="M62 76 Q38 125 46 240" fill="none" stroke={c.strap} strokeWidth="14" strokeLinecap="round" />
        <path d="M238 76 Q262 125 254 240" fill="none" stroke={c.strap} strokeWidth="14" strokeLinecap="round" />
        <path d="M122 46 Q150 4 178 46" fill="none" stroke={c.strap} strokeWidth="12" strokeLinecap="round" />
        <path d="M50 112 Q50 40 120 40 H180 Q250 40 250 112 V330 Q250 362 218 362 H82 Q50 362 50 330 Z" fill={c.body} />
        <path d="M50 326 H250 V330 Q250 362 218 362 H82 Q50 362 50 330 Z" fill={c.strap} />
        <path d="M51 320 H249" stroke={c.stitch} strokeWidth="1.4" strokeDasharray="4 3" opacity="0.8" />
        {/* The main zip: tape, teeth, and a row of stitches on each side. */}
        <path d={MAIN_ZIP} fill="none" stroke={c.strap} strokeWidth="11" />
        <path d={MAIN_ZIP} fill="none" stroke={c.metal} strokeWidth="4" strokeDasharray="1.8 1.6" />
        <rect x="126" y="97" width="48" height="16" rx="1.5" fill={BRAND.INK} />
        <path d="M130 100V110M170 100V110" stroke={BRAND.HALDI} strokeWidth="1" />
        <g transform="translate(136.5 100.7)">
          <Wordmark size={8} color={BRAND.HALDI} bg={BRAND.INK} />
        </g>
        <path d={TOP_ZIP} fill="none" stroke={c.strap} strokeWidth="9" />
        <path d={TOP_ZIP} fill="none" stroke={c.metal} strokeWidth="3.4" strokeDasharray="1.8 1.6" />
        {/* The belt, its loops and its buckles. */}
        <rect x="46" y="166" width="208" height="13" rx="1.5" fill={c.strap} />
        <path d={BELT_TACKS.map((x) => `M${x} 167.5V177.5`).join('')} stroke={BRAND.HALDI} strokeWidth="2" />
        {BUCKLES.map((x) => (
          <g key={x}>
            <rect x={x} y="164" width="17" height="17" rx="2.5" fill={c.strap} stroke={c.teeth} strokeWidth="1.2" />
            <rect x={x + 5} y="168" width="7" height="9" rx="1.5" fill={c.teeth} />
          </g>
        ))}
        {SIDE_POCKETS.map(({ body, edge }) => (
          <g key={edge}>
            <path d={body} fill={c.shade} />
            <path d={edge} stroke={c.strap} strokeWidth="7" strokeLinecap="round" fill="none" />
          </g>
        ))}
        <path d="M84 222 Q84 198 108 198 H192 Q216 198 216 222 V316 Q216 340 192 340 H108 Q84 340 84 316 Z" fill={c.shade} stroke={c.strap} strokeWidth="3" />
        <path d={POCKET_ZIP} fill="none" stroke={c.strap} strokeWidth="9" />
        <path d={POCKET_ZIP} fill="none" stroke={c.metal} strokeWidth="3.4" strokeDasharray="1.8 1.6" />
        {PULLS.map(({ x, y }) => (
          <g key={`${x}-${y}`}>
            <rect x={x - 3.6} y={y - 5} width="7.2" height="10" rx="1.5" fill={c.metal} />
            <path d={`M${x} ${y + 9}v14`} stroke={BRAND.HALDI} strokeWidth="5" strokeLinecap="round" />
          </g>
        ))}
        {patch !== 'none' && <rect x="114" y="234" width="72" height="72" rx="10" fill={look.patchBg} />}
      </svg>

      {patch !== 'none' && (
        <div className="absolute flex items-center justify-center" style={{ left: '38%', top: '61.6%', width: '24%', height: '18.9%' }}>
          <Gathri size={Math.round((size * 58) / VIEW_H)} color={look.patchFg} bg={look.patchBg} motif={look.city?.id ?? 'none'} />
        </div>
      )}

      {embroidery && (
        <div
          className="absolute inset-x-0 text-center tabular-nums font-medium tracking-[0.12em]"
          style={{ top: '83.4%', fontSize: Math.max(7, Math.round(size * 0.03)), color: BAG_COLOURS[colour].isLight ? NAME_COLOUR_ON_LIGHT : NAME_COLOUR_ON_DARK }}
        >
          — {embroidery} —
        </div>
      )}

      {tagCode && (
        <div className="absolute origin-top motion-safe:animate-swing" style={{ left: '63%', top: '6.5%', width: '15%' }}>
          <div className="mx-auto w-0.5" style={{ height: Math.round(size * 0.05), background: c.strap }} />
          <div
            className="clip-tag flex flex-col items-center justify-center gap-0.5"
            style={{ height: Math.round(size * 0.17), background: TAG_BG, color: TAG_FG }}
          >
            <div className="aspect-square w-[18%] rounded-full bg-paper" />
            <span className="font-display tracking-tight font-semibold leading-none" style={{ fontSize: Math.round(size * 0.06) }}>
              {tagCode}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
