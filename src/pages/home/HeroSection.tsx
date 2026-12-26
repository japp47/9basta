import { useRef, useState } from 'react';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { SoundButton } from '@/components/ui/SoundButton';
import { BRAND_LINE_HI } from '@/constants/copy';
import { productPath, WAITLIST_SECTION_ID } from '@/constants/routes';
import { Bag3D } from '@/features/bag3d/Bag3D';
import { OpenKey } from '@/features/bag3d/OpenKey';
import { useBagOpener } from '@/features/bag3d/useBagOpener';
import { BAGFULS } from '@/features/belongings/bagfuls';
import { BUILD_PARAM } from '@/features/builder/buildParams';
import { isOnSale } from '@/features/drop/isOnSale';
import { useCurrentDrop } from '@/features/drop/useCurrentDrop';
import { cn } from '@/lib/cn';
import { moveRadio } from '@/lib/moveRadio';
import { CORE_COLOUR, HERO_BAG_IDS, HERO_BAGS, type HeroBagId } from './heroBags';
import { HoldScene } from './hold/HoldScene';
import { PauseMotionButton } from './PauseMotionButton';

const SMALL_BUTTON = 'flex size-10 items-center justify-center rounded-full border-[1.5px] border-current/30 transition-colors hover:border-current';

/** One word, one bag, one key. Everything else about the bags starts further down the page. */
export function HeroSection() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const bagBox = useRef<HTMLDivElement>(null);
  const { opener, key, state } = useBagOpener(stage, BAGFULS.length);
  const { data: drop } = useCurrentDrop();
  const [bag, setBag] = useState<HeroBagId>('jaali');
  const { slug, price, model } = HERO_BAGS[bag];

  return (
    <section ref={section} aria-labelledby="hero-title" className="hero group/hold relative isolate bg-morning dark:bg-night dark:bg-none">
      {opener && <HoldScene opener={opener} state={state} section={section} bag={bagBox} />}
      <div ref={stage} className="hero-stage relative overflow-hidden">
        <div className="hold-aside pt-6 lg:pt-8">
          <h1 id="hero-title" className="headline">
            <span className="sr-only">Backpacks for backbenchers.</span>
            <span aria-hidden="true" className="block text-[clamp(1.375rem,1rem+1.5vw,2.5rem)] leading-none tracking-[-0.025em]">Backpacks for</span>
            {/* One word. A phone sets it on two lines, so it can still be huge. */}
            <span aria-hidden="true" className="hero-word text-mitti-deep dark:text-ink">
              <span>back</span>
              <span>benchers.</span>
            </span>
          </h1>
          <p className="hero-hindi font-dev text-[clamp(1.25rem,0.9rem+1.4vw,2.25rem)] leading-none text-mitti-deep dark:text-lamp" lang="hi">
            {BRAND_LINE_HI}
          </p>
        </div>

        <span aria-hidden="true" className="hold-aside hero-light" />
        <div ref={bagBox} className="hold-bag hero-bag">
          <Bag3D className="size-full" model={model} mode="hero" fallbackSize={420} opener={opener} isOpening={state.phase !== 'shut'} />
        </div>

        {opener && <OpenKey hold={key} state={state} words={BAGFULS[state.bagful]} className="hero-key" />}

        <div className="hold-aside hero-choice">
          <div role="radiogroup" aria-label="Which bag" className="flex gap-x-5 lg:flex-col">
            {HERO_BAG_IDS.map((id) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={bag === id}
                onClick={() => setBag(id)}
                onKeyDown={moveRadio}
                className={cn('headline min-h-11 text-left text-[clamp(1.25rem,1rem+0.8vw,1.875rem)] leading-none whitespace-nowrap transition-opacity', bag === id ? 'underline decoration-[3px] underline-offset-6 lg:no-underline' : 'opacity-60 hover:opacity-100')}
              >
                {HERO_BAGS[id].name}
              </button>
            ))}
          </div>
          <p className="text-base max-lg:hidden">{price}</p>
        </div>

        <div className="hold-aside hero-action">
          {bag === 'core' ? (
            <ButtonLink to={`${productPath(slug)}?${BUILD_PARAM.COLOUR}=${CORE_COLOUR}`} variant="ink">
              Design your Core 22L
            </ButtonLink>
          ) : isOnSale(drop, slug) ? (
            <ButtonLink to={productPath(slug)} variant="ink">
              Grab Drop {drop?.number}
            </ButtonLink>
          ) : (
            <ButtonLink to={`#${WAITLIST_SECTION_ID}`} variant="ink">
              Join the waitlist
            </ButtonLink>
          )}
          <span className="flex gap-2">
            <PauseMotionButton className={SMALL_BUTTON} />
            {opener && <SoundButton className={SMALL_BUTTON} />}
          </span>
        </div>
      </div>
    </section>
  );
}
