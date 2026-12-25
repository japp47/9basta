import { useState } from 'react';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { TextLink } from '@/components/ui/TextLink';
import type { BagColourId } from '@/constants/catalog';
import { BRAND_LINE_HI } from '@/constants/copy';
import { DEFAULT_CHARMS, DEFAULT_JAALI_COLOUR, type CharmId } from '@/constants/jaali';
import { klubSection, productPath, ROUTES, SECTION_IDS } from '@/constants/routes';
import { BUILD_PARAM } from '@/features/builder/buildParams';
import { DEFAULT_BUILD } from '@/features/builder/schemas';
import { DROP_COPY } from '@/features/drop/copy';
import { DropProgress } from '@/features/drop/DropProgress';
import { isOnSale } from '@/features/drop/isOnSale';
import { useCurrentDrop } from '@/features/drop/useCurrentDrop';
import { WaitlistForm } from '@/features/waitlist/WaitlistForm';
import { HERO_BAGS, type HeroBagId } from './heroBags';
import { HeroStage } from './HeroStage';

export function HeroSection() {
  const { data: drop } = useCurrentDrop();
  const [bag, setBag] = useState<HeroBagId>('jaali');
  const [charms, setCharms] = useState<CharmId[]>([...DEFAULT_CHARMS]);
  const [colour, setColour] = useState<BagColourId>(DEFAULT_BUILD.colour);
  const current = HERO_BAGS[bag];
  const bagPath = productPath(current.slug);

  return (
    <section aria-labelledby="hero-title" className="wrap grid items-center gap-8 pt-6 pb-16 lg:min-h-[calc(100dvh-112px)] lg:grid-cols-[1fr_1.1fr] lg:gap-12 lg:pt-8">
      <div className="order-2 flex flex-col gap-5 lg:order-1">
        <p className="flex -rotate-2 items-center gap-2 self-start rounded-full bg-ink px-3.5 py-1.5 text-sm font-semibold text-haldi">
          <span className="size-2 rounded-full bg-haldi motion-safe:animate-pulse" aria-hidden="true" />
          {DROP_COPY[drop?.stage ?? 'waitlist'].status}
        </p>
        <h1 id="hero-title" className="font-display text-display-xl font-bold">
          Your school bag grew up. So did you.
        </h1>
        <p className="font-dev text-[clamp(2rem,1.4rem+2vw,3.25rem)] leading-[1.15] text-mitti" lang="hi">
          {BRAND_LINE_HI}
        </p>
        {/* A fixed floor, so switching bags doesn't move the page. */}
        <div className="flex flex-col gap-5 lg:min-h-[232px]">
          <p className="max-w-[480px] text-lg leading-relaxed text-body">
            <strong className="font-semibold text-ink">{current.name}.</strong> {current.line} {current.price}
          </p>
          {isOnSale(drop, current.slug) ? (
            <ButtonLink to={bagPath} variant="primary" className="self-start">
              Grab Drop {drop?.number}
            </ButtonLink>
          ) : bag === 'jaali' ? (
            <WaitlistForm colour={DEFAULT_JAALI_COLOUR} charms={charms} />
          ) : (
            <div className="flex flex-col items-start gap-3">
              <ButtonLink to={`${bagPath}?${new URLSearchParams({ [BUILD_PARAM.COLOUR]: colour }).toString()}`} variant="primary">
                Design your Core 22L
              </ButtonLink>
              <p className="text-sm text-muted">No drop date yet. The Klub votes on what gets made next.</p>
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-x-7 gap-y-2">
          <TextLink to={bagPath}>See the {current.name}</TextLink>
          <TextLink to={klubSection(SECTION_IDS.KLUB_JOIN)}>Get your Klub number</TextLink>
          <TextLink to={ROUTES.CHHUTTI}>Run with us on Sundays</TextLink>
        </div>
        <DropProgress className="mt-2" />
      </div>
      <div className="order-1 lg:order-2">
        <HeroStage bag={bag} onBagChange={setBag} charms={charms} onCharmsChange={setCharms} colour={colour} onColourChange={setColour} />
      </div>
    </section>
  );
}
