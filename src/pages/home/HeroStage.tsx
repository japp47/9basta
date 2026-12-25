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
import { SAMPLE_NAME } from './stageLook';

function PauseMotionButton() {
  const { isPaused, toggle } = useMotionStore();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={isPaused}
      aria-label={isPaused ? 'Play animations' : 'Pause animations'}
      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ink text-paper transition-transform hover:-translate-y-0.5"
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
  className?: string;
}

/** The turning bag on the home page: switch between the two bags, and change the one you're looking at. */
export function HeroStage({ bag, onBagChange, charms, onCharmsChange, colour, onColourChange, className }: HeroStageProps) {
  const promptId = useId();
  const current = HERO_BAGS[bag];
  const model: BagModelSpec = bag === 'jaali' ? { kind: 'jaali', colour: DEFAULT_JAALI_COLOUR, charms } : { kind: 'core', colour, patch: 'lko', name: SAMPLE_NAME, showTag: true };

  return (
    <div className={cn('relative h-[520px] sm:h-[620px] lg:h-auto lg:min-h-[640px]', className)}>
      <Bag3D className="absolute inset-x-0 top-12 bottom-24 lg:-left-6 lg:-right-6" model={model} mode="hero" fallbackSize={420} />

      <div role="radiogroup" aria-label="Which bag" className="absolute top-4 left-1/2 flex -translate-x-1/2 rounded-full bg-paper/80 p-1 whitespace-nowrap">
        {HERO_BAG_IDS.map((id) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={bag === id}
            onClick={() => onBagChange(id)}
            onKeyDown={moveRadio}
            className={cn('h-10 rounded-full px-4 text-[15px] font-semibold transition-colors', bag === id ? 'bg-ink text-paper' : 'text-ink hover:bg-paper')}
          >
            {HERO_BAGS[id].name}
          </button>
        ))}
      </div>

      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-2.5 lg:bottom-6">
        <span id={promptId} className="text-sm font-semibold">
          {current.prompt}
        </span>
        <div className="flex h-12 items-center gap-3">
          {bag === 'jaali' ? (
            <CharmPicker value={charms} onChange={onCharmsChange} labelledBy={promptId} />
          ) : (
            <div role="radiogroup" aria-labelledby={promptId} className="flex items-center gap-4">
              {BUILDER_COLOUR_IDS.map((id) => (
                <Swatch key={id} colour={BAG_COLOURS[id].swatch} label={BAG_COLOURS[id].label} isSelected={colour === id} onSelect={() => onColourChange(id)} />
              ))}
            </div>
          )}
          <PauseMotionButton />
        </div>
      </div>
    </div>
  );
}
