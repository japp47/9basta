import { useRef, type CSSProperties } from 'react';
import { ROLL_CALL_SECTION_ID, SUNDAY_SECTION_ID } from '@/constants/routes';
import { cn } from '@/lib/cn';
import { useScrollProgress } from '../useScrollProgress';
import { nightButton } from './nightButton';
import { Photo } from './Photo';
import { Torch } from './Torch';

/** Room for one letter of the big word, in em. Chhutti is narrow letters; a friend's name could be anything. */
const EM_PER_LETTER = { CHHUTTI: 0.578, NAME: 0.76 } as const;
const WORD = 'Chhutti';

/**
 * Where the photo sits. --word is the size of the big word, --tip is how far down the fingertips reach into it, and --photo is
 * how wide the photo has to be to fill the screen from there. Both layers of the photo use the same box, so they stay in register.
 */
const FRAME = [
  '[--gutter:16px] md:[--gutter:48px] [--hand-x:57vw] lg:[--hand-x:62vw]',
  '[--word:min(calc((100vw-2*var(--gutter))/var(--letters)),calc(100svh-430px))] [--tip:calc(var(--word)*.55)] [--photo:max(122vw,178svh)]',
].join(' ');
const PHOTO_BOX =
  'absolute top-[calc(var(--tip)-var(--photo)*.156)] left-[calc(var(--hand-x)-var(--photo)*.53)] w-(--photo) max-w-none [transform:translate3d(0,calc(var(--p,0)*-13svh),0)] motion-safe:animate-hand-up';

/**
 * A hand goes up in a dark crowd, wearing the band. The name stands behind its fingers. The mouse is the light, and scrolling
 * turns it all the way up. `invitee` is a friend who came through a link: the big word is their name.
 */
export function Hero({ invitee }: { invitee?: string }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  useScrollProgress(section, 'pinned');
  const word = invitee ? `${invitee}?` : WORD;
  const letters = word.length * (invitee ? EM_PER_LETTER.NAME : EM_PER_LETTER.CHHUTTI);

  return (
    <section ref={section} aria-labelledby="chhutti-title" className="relative bg-night-deep motion-safe:h-[calc(145svh-var(--top-height))]">
      <div
        ref={stage}
        style={{ '--letters': Math.max(letters, WORD.length * EM_PER_LETTER.CHHUTTI) } as CSSProperties}
        className={cn('sticky top-(--nav-height) isolate grid h-[calc(100svh-var(--top-height))] min-h-[560px] grid-rows-[auto_1fr_auto] overflow-hidden lg:top-0', FRAME)}
      >
        <Photo id="hands" isFirst className={PHOTO_BOX} />
        <Torch area={stage} className="top-[calc(var(--tip)+var(--photo)*.1-125vmax)] left-[calc(var(--hand-x)-125vmax)] z-1 size-[250vmax] [--grow:5]" />
        <span aria-hidden="true" className="absolute inset-x-0 top-0 z-1 h-1/4 bg-linear-to-b from-night-deep to-transparent" />

        {/* `contents` lets the two halves of the heading stand at opposite ends of the screen and still be one heading. */}
        <h1 id="chhutti-title" className="contents">
          <span className="z-2 headline px-(--gutter) pt-[calc(var(--word)*.06)] tracking-[-0.018em] text-(length:--word) whitespace-nowrap text-chalk select-none">{word}</span>
          <span className="sr-only">{invitee ? ' Chhutti, the run club that works like school' : ', the run club that works like school'}</span>
        </h1>

        <Photo id="hand" isFirst className={cn(PHOTO_BOX, 'pointer-events-none z-3')} />
        {/* Shade under the words: from below on a phone, from the side where there is room beside the hand. */}
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 z-3 h-[52%] bg-linear-to-t from-night-deep from-20% via-night-deep/75 to-transparent lg:h-1/5 lg:from-0% lg:via-night-deep/40" />
        <span aria-hidden="true" className="absolute inset-y-0 left-0 z-1 w-3/5 bg-linear-to-r from-night-deep/75 to-transparent max-lg:hidden" />

        <div className="z-4 row-start-3 pb-7 opacity-[calc(1-var(--p,0)*1.6)] has-focus-visible:opacity-100 lg:pb-12">
          <div className="wrap flex flex-col gap-5">
            <p aria-hidden="true" className="headline max-w-[15ch] text-[clamp(1.625rem,1.1rem+2vw,2.75rem)] tracking-[-0.03em]">
              The run club that works like school
            </p>
            <p className="max-w-[44ch] text-base leading-normal text-chalk/85 lg:text-lg">
              {invitee
                ? `${invitee}, a friend marked you present. Sunday, 4 pm, Delhi NCR or Jaipur: 3K, tiffin, and a whole class waiting for you to turn up.`
                : 'Sundays, 4 pm, in Delhi NCR and Jaipur. Run 3K with your bench, share tiffin, then turn the desks into drums till the last bell.'}
            </p>
            <div className="flex flex-wrap gap-3">
              <a href={`#${ROLL_CALL_SECTION_ID}`} className={nightButton('lamp')}>
                {invitee ? 'Present!' : 'Get my band'}
              </a>
              <a href={`#${SUNDAY_SECTION_ID}`} className={nightButton('line')}>
                See a Sunday
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
