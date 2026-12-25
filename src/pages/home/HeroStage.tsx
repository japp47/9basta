import { useId } from 'react';
import { Swatch } from '@/components/ui/Swatch';
import { BAG_COLOURS, BUILDER_COLOUR_IDS, type BagColourId } from '@/constants/catalog';
import { DEFAULT_JAALI_COLOUR, type CharmId } from '@/constants/jaali';
import { Bag3D } from '@/features/bag3d/Bag3D';
import type { BagModelSpec } from '@/features/bag3d/model';
import { CharmPicker } from '@/features/waitlist/CharmPicker';
import { useMotionStore } from '@/hooks/useMotionPreference';
import { cn } from '@/lib/cn';
import { moveRadio } from '@/lib/moveRadio';
import { HERO_BAG_IDS, HERO_BAGS, type HeroBagId } from './heroBags';

const SAMPLE_NAME = 'AAPKA NAAM';

function PauseMotionButton() {
  const { isPaused, toggle } = useMotionStore();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={isPaused}
      aria-label={isPaused ? 'Play animations' : 'Pause animations'}
      className="absolute right-4 bottom-4 flex size-10 items-center justify-center rounded-full bg-paper/85 text-ink transition-transform hover:-translate-y-0.5 sm:right-6 sm:bottom-6"
    >
      <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
        {isPaused ? <path d="M3 1.5 L12 7 L3 12.5 Z" /> : <path d="M3.5 1.5h2v11h-2zM8.5 1.5h2v11h-2z" />}
      </svg>
    </button>
  );
}

interface HeroStageProps {
  bag: HeroBagId;
  onBagChange: (bag: HeroBagId) => void;
  charms: readonly CharmId[];
  onCharmsChange: (charms: CharmId[]) => void;
  colour: BagColourId;
  onColourChange: (colour: BagColourId) => void;
}

/** The turning bag on the home page: switch between the two bags, and change the one you're looking at. */
export function HeroStage({ bag, onBagChange, charms, onCharmsChange, colour, onColourChange }: HeroStageProps) {
  const promptId = useId();
  const current = HERO_BAGS[bag];
  const model: BagModelSpec = bag === 'jaali' ? { kind: 'jaali', colour: DEFAULT_JAALI_COLOUR, charms } : { kind: 'core', colour, patch: 'lko', name: SAMPLE_NAME, showTag: true };

  return (
    <div className="relative h-[540px] overflow-hidden rounded-stage bg-sun sm:h-[600px] lg:h-[660px]">
      <span className="pointer-events-none absolute -bottom-10 -left-4 font-dev text-[190px] leading-none whitespace-nowrap text-ink opacity-[0.07] select-none sm:text-[340px]" aria-hidden="true" lang="hi">
        बस्ता
      </span>
      <Bag3D className="absolute inset-x-0 top-14 bottom-24 sm:top-6 sm:bottom-16" model={model} mode="hero" fallbackSize={400} />

      <div role="radiogroup" aria-label="Which bag" className="absolute top-4 left-4 flex rounded-full bg-paper p-1 shadow-stamp sm:top-6 sm:left-6">
        {HERO_BAG_IDS.map((id) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={bag === id}
            onClick={() => onBagChange(id)}
            onKeyDown={moveRadio}
            className={cn('h-10 rounded-full px-4 text-[15px] font-semibold transition-colors', bag === id ? 'bg-ink text-paper' : 'text-ink hover:bg-chalk')}
          >
            {HERO_BAGS[id].name}
          </button>
        ))}
      </div>

      <div className="pointer-events-none absolute top-6 right-6 hidden rotate-[5deg] drop-shadow-[0_4px_0_var(--color-ink)] sm:block">
        <div className="stamp-edge flex flex-col gap-0.5 bg-paper px-5 py-4">
          <span className="text-[11px] font-semibold text-muted">{current.name}</span>
          <span className="font-display text-[30px] leading-none font-extrabold font-stretch-condensed tabular-nums">{current.stamp}</span>
        </div>
      </div>

      <div className="absolute bottom-4 left-4 flex flex-col gap-2 pr-16 sm:bottom-6 sm:left-6">
        <span id={promptId} className="font-note text-2xl leading-none font-semibold">
          {current.prompt}
        </span>
        {bag === 'jaali' ? (
          <CharmPicker value={charms} onChange={onCharmsChange} labelledBy={promptId} />
        ) : (
          <div role="radiogroup" aria-labelledby={promptId} className="flex h-11 items-center gap-4 pl-1 sm:h-12">
            {BUILDER_COLOUR_IDS.map((id) => (
              <Swatch key={id} colour={BAG_COLOURS[id].swatch} label={BAG_COLOURS[id].label} isSelected={colour === id} onSelect={() => onColourChange(id)} />
            ))}
          </div>
        )}
      </div>
      <PauseMotionButton />
    </div>
  );
}
