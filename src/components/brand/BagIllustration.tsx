import { BAG_COLOURS, patchLook, type BagColourId, type PatchId } from '@/constants/catalog';
import { BRAND } from '@/constants/colours';
import { cn } from '@/lib/cn';
import { Gathri } from './Gathri';

const VIEW_W = 300;
const VIEW_H = 380;
const NAME_COLOUR_ON_LIGHT = BRAND.BODY;
const NAME_COLOUR_ON_DARK = BRAND.HALDI;
const TAG_BG = BRAND.HALDI;
const TAG_FG = BRAND.INK;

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
        <path d="M58 72 Q28 125 40 252" fill="none" stroke={c.strap} strokeWidth="16" strokeLinecap="round" />
        <path d="M242 72 Q272 125 260 252" fill="none" stroke={c.strap} strokeWidth="16" strokeLinecap="round" />
        <path d="M122 46 Q150 4 178 46" fill="none" stroke={c.strap} strokeWidth="12" strokeLinecap="round" />
        <path d="M50 112 Q50 40 120 40 H180 Q250 40 250 112 V330 Q250 362 218 362 H82 Q50 362 50 330 Z" fill={c.body} />
        <path d="M50 322 H250 V330 Q250 362 218 362 H82 Q50 362 50 330 Z" fill={c.strap} opacity="0.55" />
        <path d="M62 116 V326 Q62 350 86 350 H214 Q238 350 238 326 V116" fill="none" stroke={c.stitch} strokeWidth="1.4" strokeDasharray="4 4" opacity="0.6" />
        <path d="M60 102 Q150 56 240 102" fill="none" stroke={c.shade} strokeWidth="3" />
        <path d="M66 114 Q150 72 234 114" fill="none" stroke={c.teeth} strokeWidth="5" strokeDasharray="2 2" />
        <g transform="rotate(14 200 99)">
          <rect x="193" y="94" width="14" height="9" rx="2" fill={c.metal} />
          <rect x="197" y="102" width="6" height="16" rx="3" fill={c.metal} />
        </g>
        <rect x="44" y="186" width="22" height="11" rx="3" fill={c.strap} />
        <rect x="234" y="186" width="22" height="11" rx="3" fill={c.strap} />
        <path d="M84 222 Q84 200 106 200 H194 Q216 200 216 222 V316 Q216 338 194 338 H106 Q84 338 84 316 Z" fill={c.shade} />
        <path d="M92 222 Q92 208 106 208 H194 Q208 208 208 222 V316 Q208 330 194 330 H106 Q92 330 92 316 Z" fill="none" stroke={c.stitch} strokeWidth="1.2" strokeDasharray="3 3" opacity="0.6" />
        <path d="M100 216 H200" stroke={c.teeth} strokeWidth="4" strokeDasharray="2 2" />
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
