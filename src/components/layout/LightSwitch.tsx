import { useRef, type CSSProperties } from 'react';
import { toast } from 'sonner';
import { LIGHTS_OFF_LINE, LIGHTS_ON_LINE } from '@/constants/copy';
import { useAmbientMotion } from '@/hooks/useMotionPreference';
import { spreadFrom, useThemeStore } from '@/hooks/useTheme';
import { cn } from '@/lib/cn';

const TOAST_ID = 'lights';

/** The track in SVG units. The slider's middle runs between the two ends. */
const TRACK = { WIDTH: 72, HEIGHT: 34, MIDDLE: 17, START: 17, END: 55 } as const;
const TOOTH_GAP = 4;
const TEETH = Array.from({ length: 15 }, (_, i) => 8 + i * TOOTH_GAP);
/** How far the zip's edges part. Widest halfway along. */
const PARTING = 10.5;
const TOOTH_DELAY_MS = 16;

const parting = (x: number): number => PARTING * Math.sin(Math.min(1, Math.max(0, x / TRACK.END)) * Math.PI) ** 0.6;

/**
 * The theme toggle is a zip. Pull it across and the bag opens on the night inside; pull it back and it closes on the day.
 * The first press each way says what everyone used to shout when the power went, and came back.
 */
export function LightSwitch() {
  const { theme, setTheme } = useThemeStore();
  const isAnimated = useAmbientMotion();
  const said = useRef({ light: false, dark: false });
  const isDark = theme === 'dark';

  function flip(source: Element) {
    const next = isDark ? 'light' : 'dark';
    spreadFrom(source, isAnimated, () => setTheme(next));
    if (said.current[next]) return;
    said.current[next] = true;
    toast(next === 'dark' ? LIGHTS_OFF_LINE : LIGHTS_ON_LINE, { id: TOAST_ID });
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Dark theme"
      title={isDark ? 'Lights on' : 'Lights out'}
      onClick={(event) => flip(event.currentTarget)}
      className="group flex h-11 shrink-0 items-center rounded-full px-0.5"
    >
      <svg viewBox={`0 0 ${TRACK.WIDTH} ${TRACK.HEIGHT}`} width={TRACK.WIDTH} height={TRACK.HEIGHT} aria-hidden="true" className="light-switch overflow-visible" data-open={isDark || undefined}>
        {/* The cloth, with a row of stitches along its edge. */}
        <rect x=".75" y=".75" width={TRACK.WIDTH - 1.5} height={TRACK.HEIGHT - 1.5} rx="16.25" className="fill-haldi-light stroke-night" strokeWidth="1.5" />
        <rect x="4" y="4" width={TRACK.WIDTH - 8} height={TRACK.HEIGHT - 8} rx="13" fill="none" className="stroke-night/35" strokeWidth="1" strokeDasharray="2.6 2.2" />
        {/* The night inside. */}
        <g className="light-switch-inside">
          <path d={`M4 ${TRACK.MIDDLE} C 12 3.5, 44 3.5, ${TRACK.END} ${TRACK.MIDDLE} C 44 30.5, 12 30.5, 4 ${TRACK.MIDDLE} Z`} className="fill-night" />
          <path d="M26 11.6 27.1 15.4 30.9 16.5 27.1 17.6 26 21.4 24.9 17.6 21.1 16.5 24.9 15.4Z" className="fill-lamp" />
          <circle cx="16.5" cy="18.5" r="1.1" className="fill-chalk-fixed" />
          <circle cx="36.5" cy="13.5" r="1" className="fill-chalk-fixed" />
          <circle cx="35" cy="21" r=".8" className="fill-chalk-fixed" />
        </g>
        {TEETH.map((x, i) =>
          ([-1, 1] as const).map((side) => (
            <rect
              key={`${x}${side}`}
              x={x + (side === 1 ? TOOTH_GAP / 2 : 0) - 1}
              y={TRACK.MIDDLE - 2.4 + (side === 1 ? 0.7 : -0.7)}
              width="2"
              height="4.8"
              rx=".7"
              className="light-switch-tooth fill-night"
              style={{ '--part': `${(side * parting(x)).toFixed(1)}px`, transitionDelay: `${i * TOOTH_DELAY_MS}ms` } as CSSProperties}
            />
          )),
        )}
        {/* The slider: metal, with the pull tab hanging off it. */}
        <g className="light-switch-slider">
          <g transform={`translate(${TRACK.START} ${TRACK.MIDDLE})`}>
            <circle r="12.5" className="fill-night" />
            <circle r="10.6" className="fill-chalk-fixed" />
            <g className={cn('transition-opacity duration-200', isDark ? 'opacity-0' : 'opacity-100')}>
              <circle r="4" className="fill-haldi" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((turn) => (
                <path key={turn} d="M0 -6 V-7.8" transform={`rotate(${turn})`} className="stroke-haldi" strokeWidth="1.7" strokeLinecap="round" />
              ))}
            </g>
            <path d="M1.9 -6.3a6.6 6.6 0 1 0 4.4 8.6 5.3 5.3 0 0 1-4.4-8.6Z" className={cn('fill-night transition-opacity duration-200', isDark ? 'opacity-100' : 'opacity-0')} />
          </g>
        </g>
      </svg>
    </button>
  );
}
