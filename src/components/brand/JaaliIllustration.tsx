import { BRAND } from '@/constants/colours';
import { JAALI_COLOURS, type CharmId, type JaaliColourId } from '@/constants/jaali';
import { cn } from '@/lib/cn';
import { Charm } from './Charm';
import { Gathri } from './Gathri';
import { CHARM_SIZE, CHARM_SPOT, DEBOSS, SLOT, SLOTS, type Point } from './jaaliGeometry';

const VIEW_W = 300;
const VIEW_H = 380;
/** Drawing pixels per scene unit, and where the bag's centre sits. */
const UNIT = 134;
const CENTRE: Point = { x: 150, y: 214 };

const toX = (x: number): number => CENTRE.x + x * UNIT;
const toY = (y: number): number => CENTRE.y - y * UNIT;

interface JaaliIllustrationProps {
  /** Height in px. */
  size: number;
  colour: JaaliColourId;
  charms?: readonly CharmId[];
  className?: string;
  /** Accessible name; decorative when omitted. */
  label?: string;
}

/** Flat front view of the Jaali 20L. Used for cards and as the 3D fallback. */
export function JaaliIllustration({ size, colour, charms = [], className, label }: JaaliIllustrationProps) {
  const { palette: c, slot } = JAALI_COLOURS[colour];
  const charmPx = CHARM_SIZE * UNIT;
  const markPx = DEBOSS.size * UNIT;
  const a11y = label ? { role: 'img' as const, 'aria-label': label } : { 'aria-hidden': true as const };
  return (
    <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} width={Math.round((size * VIEW_W) / VIEW_H)} height={size} className={cn('shrink-0', className)} {...a11y}>
      <path d="M62 104Q26 150 40 292" fill="none" stroke={c.strap} strokeWidth="17" strokeLinecap="round" />
      <rect x="244" y="180" width="28" height="130" rx="10" fill={BRAND.STONE} />
      <rect x="249" y="164" width="18" height="20" rx="4" fill={BRAND.INK} />
      <path d="M240 236H272Q278 236 278 243V322Q278 338 262 338H240Z" fill={c.strap} />
      <ellipse cx="98" cy="44" rx="13" ry="30" transform="rotate(-48 98 44)" fill={c.strap} />
      <ellipse cx="202" cy="44" rx="13" ry="30" transform="rotate(48 202 44)" fill={c.strap} />
      <path d="M126 60Q128 42 150 42Q172 42 174 60" fill="none" stroke={c.strap} strokeWidth="9" />
      <path d="M58 142Q62 56 132 56H168Q238 56 242 142L250 330Q250 366 218 366H82Q50 366 50 330Z" fill={c.body} />
      <path d="M50.5 326H249.5L250 330Q250 366 218 366H82Q50 366 50 330Z" fill={c.strap} />
      <rect x="117" y="90" width="66" height="7" rx="3.5" fill={c.strap} />
      <path d="M60 142Q150 130 240 142" fill="none" stroke={c.strap} strokeWidth="3" />
      <path d="M86 151H214Q228 151 228.5 165L234 332Q234 348 218 348H82Q66 348 66 332L71.5 165Q72 151 86 151Z" fill={c.shade} />
      <path d="M86 151H214Q228 151 228.5 165L234 332Q234 348 218 348H82Q66 348 66 332L71.5 165Q72 151 86 151Z" fill="none" stroke={c.stitch} strokeWidth="1.2" opacity="0.6" />
      {SLOTS.map(({ x, y }) => (
        <rect key={`${x},${y}`} x={toX(x) - (SLOT.WIDTH * UNIT) / 2} y={toY(y) - (SLOT.HEIGHT * UNIT) / 2} width={SLOT.WIDTH * UNIT} height={SLOT.HEIGHT * UNIT} rx={(SLOT.WIDTH * UNIT) / 2} fill={slot} />
      ))}
      <g transform={`translate(${toX(DEBOSS.x) - (markPx * 120) / 280} ${toY(DEBOSS.y) - markPx / 2})`} opacity="0.7">
        <Gathri size={markPx} color={c.stitch} bg={c.shade} />
      </g>
      {charms.map((id) => (
        <g key={id} transform={`translate(${toX(CHARM_SPOT[id].x) - charmPx / 2} ${toY(CHARM_SPOT[id].y) - charmPx / 2})`}>
          <Charm id={id} size={charmPx} />
        </g>
      ))}
    </svg>
  );
}
