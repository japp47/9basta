import { useRef, useState } from 'react';
import { Sun } from '@/components/brand/Sun';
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

/** The bag in the morning sun, with nothing around it. On a phone: headline, bag, then the waitlist. */
export function HeroSection() {
  const section = useRef<HTMLElement>(null);
  const { data: drop } = useCurrentDrop();
  const [bag, setBag] = useState<HeroBagId>('jaali');
  const [charms, setCharms] = useState<CharmId[]>([...DEFAULT_CHARMS]);
  const [colour, setColour] = useState<BagColourId>(DEFAULT_BUILD.colour);
  const current = HERO_BAGS[bag];
  const bagPath = productPath(current.slug);

  return (
    <section ref={section} aria-labelledby="hero-title" className="relative isolate">
      {/* The light fades out before the section ends, so there is no edge. */}
      <div aria-hidden="true" className="absolute inset-0 -z-1 overflow-hidden bg-morning [mask-image:linear-gradient(to_bottom,black_55%,transparent)]">
        <Sun area={section} className="top-[44%] left-1/2 lg:left-[72%]" />
      </div>
      <div className="wrap grid gap-x-10 pt-8 pb-14 lg:min-h-[calc(100svh-var(--nav-height))] lg:grid-cols-[1.25fr_1fr] lg:grid-rows-[1fr_auto_auto_1fr] lg:pt-6 lg:pb-10">
        <div className="flex flex-col items-start gap-5 lg:col-start-1 lg:row-start-2">
          <p className="flex items-center gap-2 rounded-full bg-ink px-3.5 py-1.5 text-sm font-semibold text-haldi-light">
            <span className="size-2 rounded-full bg-haldi-light motion-safe:animate-pulse" aria-hidden="true" />
            {DROP_COPY[drop?.stage ?? 'waitlist'].status}
          </p>
          <h1 id="hero-title" className="headline text-[clamp(2.5rem,.9rem+4.9vw,6rem)]">
            Your school <br />
            bag grew up. <br />
            So did you.
          </h1>
          <p className="font-dev text-[clamp(1.625rem,1.2rem+1.4vw,2.5rem)] leading-[1.15] text-mitti-deep" lang="hi">
            {BRAND_LINE_HI}
          </p>
        </div>

        <HeroStage bag={bag} onBagChange={setBag} charms={charms} onCharmsChange={setCharms} colour={colour} onColourChange={setColour} className="lg:col-start-2 lg:row-span-4 lg:row-start-1" />

        <div className="flex flex-col gap-6 pt-6 lg:col-start-1 lg:row-start-3">
          {/* A fixed floor, so switching bags doesn't move the page. */}
          <div className="flex flex-col gap-5 lg:min-h-[214px]">
            <p className="max-w-[52ch] text-lg leading-normal text-pretty">
              <strong className="font-bold">{current.name}.</strong> {current.line} {current.price}
            </p>
            {isOnSale(drop, current.slug) ? (
              <ButtonLink to={bagPath} variant="ink" className="self-start">
                Grab Drop {drop?.number}
              </ButtonLink>
            ) : bag === 'jaali' ? (
              <WaitlistForm colour={DEFAULT_JAALI_COLOUR} charms={charms} tone="ink" />
            ) : (
              <div className="flex flex-col items-start gap-3">
                <ButtonLink to={`${bagPath}?${new URLSearchParams({ [BUILD_PARAM.COLOUR]: colour }).toString()}`} variant="ink">
                  Design your Core 22L
                </ButtonLink>
                <p className="text-sm text-body">No drop date yet. The Klub votes on what gets made next.</p>
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-x-7 gap-y-2">
            <TextLink to={bagPath}>See the {current.name}</TextLink>
            <TextLink to={klubSection(SECTION_IDS.KLUB_JOIN)}>Get your Klub number</TextLink>
            <TextLink to={ROUTES.CHHUTTI}>Run with us on Sundays</TextLink>
          </div>
          <DropProgress />
        </div>
      </div>
    </section>
  );
}
