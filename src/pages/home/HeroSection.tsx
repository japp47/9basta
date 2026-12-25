import { Gathri } from '@/components/brand/Gathri';
import { HandNote } from '@/components/brand/HandNote';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { BRAND } from '@/constants/colours';
import { BRAND_LINE_HI } from '@/constants/copy';
import { CORE_22L_SLUG, klubSection, productPath, SECTION_IDS } from '@/constants/routes';
import { Bag3D } from '@/features/bag3d/Bag3D';
import { DropProgress } from '@/features/drop/DropProgress';
import { useCurrentDrop } from '@/features/drop/useCurrentDrop';
import { useGathriChat } from '@/features/gathri-chat/store';
import { useMotionStore } from '@/hooks/useMotionPreference';

const HERO_NAME = 'AAPKA NAAM';

function PauseMotionButton() {
  const { isPaused, toggle } = useMotionStore();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={isPaused}
      aria-label={isPaused ? 'Play animations' : 'Pause animations'}
      className="absolute right-4 bottom-4 z-10 flex size-10 items-center justify-center rounded-full bg-paper/85 text-ink transition-transform hover:-translate-y-0.5"
    >
      {isPaused ? (
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <path d="M3 1.5 L12 7 L3 12.5 Z" fill="currentColor" />
        </svg>
      ) : (
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <rect x="2.5" y="1.5" width="3" height="11" rx="1" fill="currentColor" />
          <rect x="8.5" y="1.5" width="3" height="11" rx="1" fill="currentColor" />
        </svg>
      )}
    </button>
  );
}

export function HeroSection() {
  const openChat = useGathriChat((state) => state.open);
  const { data: drop } = useCurrentDrop();

  return (
    <section aria-labelledby="hero-title" className="wrap grid items-center gap-8 pt-6 pb-14 lg:min-h-[calc(100dvh-112px)] lg:grid-cols-[1fr_1.1fr] lg:gap-12 lg:pt-8">
      <div className="order-2 flex flex-col gap-5 lg:order-1">
        <p className="flex -rotate-2 items-center gap-2 self-start rounded-full bg-ink px-3.5 py-1.5 text-sm font-semibold text-haldi">
          <span className="size-2 rounded-full bg-haldi motion-safe:animate-pulse" aria-hidden="true" />
          Drop 001 is live
        </p>
        <h1 id="hero-title" className="font-display text-display-xl font-bold">
          Your school bag grew up. So did you.
        </h1>
        <p className="font-dev text-[clamp(2rem,1.4rem+2vw,3.25rem)] leading-[1.15] text-mitti" lang="hi">
          {BRAND_LINE_HI}
        </p>
        <p className="max-w-[480px] text-lg leading-relaxed text-body">
          One backpack for the 8 am lecture, the office commute and the overnight train home. Numbered drops of 300. Gone means gone.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink to={productPath(CORE_22L_SLUG)} variant="primary">
            Grab Drop 001
          </ButtonLink>
          <ButtonLink to={klubSection(SECTION_IDS.KLUB_JOIN)} variant="outline">
            Get your Klub number
          </ButtonLink>
        </div>
        <DropProgress className="mt-2" />
      </div>

      <div className="relative order-1 h-[440px] overflow-hidden rounded-stage bg-sun sm:h-[540px] lg:order-2 lg:h-[640px]">
        <span className="pointer-events-none absolute -bottom-10 -left-4 font-dev text-[190px] leading-none whitespace-nowrap text-ink opacity-[0.08] select-none sm:text-[340px]" aria-hidden="true" lang="hi">
          बस्ता
        </span>
        <Bag3D className="absolute inset-0" colour="ink" patch="lko" name={HERO_NAME} mode="hero" fallbackSize={430} />

        {drop && (
          <div className="pointer-events-none absolute top-5 right-5 rotate-[5deg] drop-shadow-[0_4px_0_var(--color-ink)] sm:top-7 sm:right-7">
            <div className="stamp-edge flex flex-col gap-0.5 bg-paper px-5 py-4">
              <span className="text-[11px] font-semibold text-muted">Your basta</span>
              <span className="font-display text-[34px] leading-none font-extrabold font-stretch-condensed tabular-nums">
                No. {drop.nextNumber}
                <span className="text-mitti">/{drop.size}</span>
              </span>
            </div>
          </div>
        )}

        <HandNote arrow="down-right" arrowSide="after" className="absolute top-8 left-6 hidden text-ink sm:flex lg:top-12 lg:left-10">
          your naam, embroidered
        </HandNote>
        <HandNote arrow="down-left" className="absolute top-44 right-5 hidden text-ink sm:flex lg:top-48 lg:right-6 [&>span]:max-w-[8.5rem]">
          16&quot; laptop + mummy&apos;s parathas. Fits.
        </HandNote>

        <button type="button" onClick={openChat} className="absolute bottom-5 left-5 flex items-end gap-2 text-left sm:bottom-7 sm:left-7">
          <span className="rotate-[8deg]">
            <Gathri size={84} mood="wink" color={BRAND.INK} bg={BRAND.HALDI_DEEP} />
          </span>
          <span className="mb-12 flex flex-col gap-0.5 rounded-[16px_16px_16px_4px] bg-paper px-3.5 py-2.5 shadow-[0_3px_0_var(--color-ink)]">
            <span className="text-[15px] font-semibold">Kaunsa basta lun?</span>
            <span className="text-xs font-semibold text-mitti">Ask Gathri</span>
          </span>
        </button>
        <PauseMotionButton />
      </div>
    </section>
  );
}
