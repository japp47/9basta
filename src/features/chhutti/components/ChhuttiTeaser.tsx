import { useRef, type CSSProperties } from 'react';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { TextLink } from '@/components/ui/TextLink';
import { CHHUTTI_CREDITS_PATH, CHHUTTI_REGISTER_PATH, ROUTES } from '@/constants/routes';
import { cn } from '@/lib/cn';
import type { PhotoId } from '../photos';
import { usePointerLight } from '../usePointerLight';
import { useScrollProgress } from '../useScrollProgress';
import { Photo } from './Photo';

/** Same frame as the club page's opening: --word is the size of the word, --tip how far down it the fingertips reach. */
const FRAME = [
  '[--gutter:16px] md:[--gutter:48px] [--hand-x:60vw] lg:[--hand-x:67vw]',
  '[--word:min(calc((100vw-2*var(--gutter))/4.05),calc(100svh-400px))] [--tip:calc(var(--word)*.62)] [--photo:max(112vw,165svh)]',
].join(' ');

interface Moment {
  photo: PhotoId;
  title: string;
  /** Which part of the photo fills the open panel. Its middle is what shows while the panel is narrow. */
  crop: string;
}

const MOMENTS: readonly Moment[] = [
  { photo: 'huddle', title: 'Play gully cricket', crop: 'object-[30%_50%]' },
  { photo: 'run', title: 'Run 3K, or walk it', crop: 'object-[42%_50%]' },
  { photo: 'tiffin', title: 'Share your tiffin', crop: 'object-[62%_50%]' },
  { photo: 'stapu', title: 'Argue over stapu', crop: 'object-[50%_70%]' },
];

/** A hand goes up in the 4 pm sun. As you scroll the word stretches out and the hand goes up through it; the mouse moves the sun. */
function LastBell() {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const sun = useRef<HTMLDivElement>(null);
  useScrollProgress(track, 'pinned');
  usePointerLight(sun, stage);
  return (
    <div ref={track} className="relative motion-safe:h-[170svh]">
      <div ref={stage} className={cn('sticky top-(--nav-height) isolate flex h-[calc(100svh-var(--nav-height))] min-h-[600px] flex-col justify-between overflow-hidden bg-golden-hour lg:top-0 lg:h-svh', FRAME)}>
        <div
          ref={sun}
          aria-hidden="true"
          className="absolute top-[calc(66%-75vmax)] left-[calc(var(--hand-x)-75vmax)] -z-3 size-[150vmax] bg-[radial-gradient(circle_closest-side,#fffbe9_0%,#ffefb8_12%,rgb(255_214_102/.75)_30%,rgb(255_197_46/.25)_52%,transparent_72%)] will-change-transform [transform:translate3d(calc(var(--x,0px)*.5),calc(var(--y,0px)*.18),0)]"
        />
        <h2 id="chhutti-teaser-title" className="-z-2 px-(--gutter) pt-[calc(var(--word)*.09)] text-paper select-none">
          <span style={{ fontStretch: 'calc(75% + var(--p, 1) * 50%)' }} className="block text-(length:--word) leading-[.94] font-[850] tracking-[-0.018em] whitespace-nowrap">
            Chhutti
          </span>
          <span className="sr-only">, our Sunday run club</span>
        </h2>

        {/* The mask belongs to the stage, not to the hands: they rise out of the light, and the words below always stand on plain ground. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-1 [mask-image:linear-gradient(to_top,transparent_345px,rgb(0_0_0/.16)_400px,rgb(0_0_0/.62)_490px,#000_600px)] lg:[mask-image:linear-gradient(to_top,transparent,#000_16%)]">
          {/* Someone behind, a moment later. */}
          <Photo
            id="hand"
            className="absolute top-[calc(43svh-var(--photo)*.11)] left-[calc(94vw-var(--photo)*.37)] w-[calc(var(--photo)*.7)] max-w-none opacity-75 brightness-[.6] [transform:translate3d(0,calc((1-clamp(0,var(--p,1)*1.9-.6,1))*60svh),0)_rotate(9deg)]"
          />
          <Photo
            id="hand"
            className="absolute top-[calc(var(--tip)-var(--photo)*.156)] left-[calc(var(--hand-x)-var(--photo)*.53)] w-(--photo) max-w-none [transform:translate3d(0,calc((1-var(--p,1))*34svh),0)]"
          />
        </div>

        <div className="relative flex flex-col gap-4 px-(--gutter) pb-24 lg:gap-5 lg:pb-14">
          <p className="headline max-w-[11ch] text-[clamp(2rem,1.2rem+2.8vw,3.75rem)]">Remember the last bell?</p>
          <p className="max-w-[40ch] text-base leading-normal font-medium text-pretty lg:text-lg">
            Chhutti is our run club that works like school. Sundays at 4&nbsp;pm, in Delhi NCR and Jaipur. Come alone, we seat you next to someone.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <ButtonLink to={ROUTES.CHHUTTI} variant="ink">
              Go to Chhutti
            </ButtonLink>
            <TextLink to={CHHUTTI_REGISTER_PATH}>Put me on the register</TextLink>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * The photo row. Every panel is as wide as the open one and shows a slice of itself, so opening one only moves and uncovers
 * things: nothing is laid out again and nothing on the page jumps. --open is the panel under the mouse, --i the panel itself.
 */
const STRIP = [
  '[--open:0] [&:has(li:nth-child(2):hover)]:[--open:1] [&:has(li:nth-child(3):hover)]:[--open:2] [&:has(li:nth-child(4):hover)]:[--open:3]',
  '[--gap:16px] [--slice:calc((100cqw-3*var(--gap))/5.6)] [--full:calc(var(--slice)*2.6)] [--rest:calc(var(--full)-var(--slice))]',
].join(' ');
const PANEL = [
  'sm:absolute sm:inset-y-0 sm:left-0 sm:w-(--full) sm:[--shut:min(1,max(var(--i)-var(--open),var(--open)-var(--i)))]',
  'sm:[transform:translate3d(calc(var(--i)*(var(--slice)+var(--gap))+clamp(0,var(--i)-var(--open),1)*var(--rest)),0,0)]',
  'sm:[clip-path:inset(0_calc(var(--shut)*var(--rest))_0_0_round_var(--radius-tile))]',
  'sm:transition-[transform,clip-path] sm:duration-600 sm:ease-(--ease-soft) motion-reduce:transition-none',
].join(' ');

/** Four things that happen there. On a wide screen the one under the mouse opens up. */
function Moments() {
  return (
    <div className="wrap flex flex-col gap-5 pt-6 pb-24 lg:pt-10">
      <div className="@container">
        <ul className={cn('relative grid grid-cols-2 gap-3 overflow-x-clip sm:block sm:h-[clamp(380px,62svh,620px)]', STRIP)}>
          {MOMENTS.map((moment, index) => (
            <li key={moment.photo} style={{ '--i': index } as CSSProperties} className={cn('relative isolate overflow-hidden rounded-tile bg-ink max-sm:aspect-[4/5]', PANEL)}>
              <Photo
                id={moment.photo}
                sizes="(min-width: 640px) 48vw, 100vw"
                className={cn(
                  'absolute inset-0 -z-1 size-full object-cover sm:transition-transform sm:duration-600 sm:ease-(--ease-soft) motion-reduce:transition-none',
                  'sm:[transform:translate3d(calc(var(--shut)*var(--rest)*-.5),0,0)]',
                  moment.crop,
                )}
              />
              <p className="absolute inset-x-0 bottom-0 bg-linear-to-t from-ink/90 via-ink/50 via-45% to-transparent px-4 pt-24 pb-4 lg:px-6 lg:pb-6">
                <span className="block max-w-[8.5ch] headline text-[1.375rem] leading-none text-chalk sm:max-w-[calc(var(--slice)-1.75rem)] sm:text-[clamp(.9rem,2.1cqw,2rem)] lg:max-w-[calc(var(--slice)-2.75rem)]">{moment.title}</span>
              </p>
            </li>
          ))}
        </ul>
      </div>
      <p className="text-sm text-muted">
        The first date is not set yet, so these are other people&apos;s photos. People on the register hear the date first.{' '}
        <TextLink to={CHHUTTI_CREDITS_PATH} className="pb-0">
          Photo credits
        </TextLink>
      </p>
    </div>
  );
}

/** The club page's opening, in daylight, for people who came to the home page for a bag. */
export function ChhuttiTeaser() {
  return (
    <section aria-labelledby="chhutti-teaser-title" className="font-wide">
      <LastBell />
      <Moments />
    </section>
  );
}
