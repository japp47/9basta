import type { City } from '@/constants/catalog';
import { cn } from '@/lib/cn';
import { Gathri } from './Gathri';

interface CityTagProps {
  city: City;
  /** Tag width in px; height follows. */
  width?: number;
  /** Length of the string it hangs from, in px. 0 = not hanging. */
  string?: number;
  swing?: 'none' | 'fast' | 'slow';
  showMotif?: boolean;
  showDev?: boolean;
  className?: string;
}

const SWING_CLASS = { none: '', fast: 'motion-safe:animate-swing', slow: 'motion-safe:animate-swing-slow' } as const;
const TAG_ASPECT = 1.6;

/** The hanging chapter tag. Earned at chapter meetups; never sold. */
export function CityTag({ city, width = 70, string = 0, swing = 'none', showMotif = false, showDev = false, className }: CityTagProps) {
  return (
    <div className={cn('flex origin-top flex-col items-center', SWING_CLASS[swing], className)}>
      {string > 0 && <div className="w-0.5 bg-ink" style={{ height: string }} aria-hidden="true" />}
      <div
        className="clip-tag flex flex-col items-center justify-center gap-1"
        style={{ width, height: Math.round(width * TAG_ASPECT), background: city.tagBg, color: city.tagFg }}
      >
        <div className="size-2.5 rounded-full bg-paper" aria-hidden="true" />
        {showMotif && <Gathri size={Math.round(width * 0.48)} color={city.tagFg} bg={city.tagBg} motif={city.id} />}
        <span className="font-display tracking-tight font-semibold leading-none" style={{ fontSize: Math.round(width * 0.34) }}>
          {city.code}
        </span>
        {showDev && (
          <span className="font-dev" style={{ fontSize: Math.round(width * 0.13) }} lang="hi">
            {city.dev}
          </span>
        )}
      </div>
    </div>
  );
}
