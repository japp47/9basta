import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { SoundButton } from '@/components/ui/SoundButton';
import { WAITLIST_PATH } from '@/constants/routes';
import { Bag3D } from '@/features/bag3d/Bag3D';
import type { BagModelSpec } from '@/features/bag3d/model';
import { Opener } from '@/features/bag3d/opener';
import { wakeSound } from '@/features/bag3d/sound';
import { useHasBeenNear, useInView } from '@/hooks/useInView';
import { useAmbientMotion } from '@/hooks/useMotionPreference';
import { BAGFUL_PHOTOS, BAGFULS } from './bagfuls';
import { CreditList } from './CreditList';
import { PlacePhoto } from './PlacePhoto';
import { ThingPhoto } from './ThingPhoto';
import { THINGS, type ThingId } from './things';
import { THING, useLooseThings } from './useLooseThings';

const NEAR = '900px';
/** The same days as on the home page, hung a little higher on wide screens to stay clear of the buttons below. */
const RAISE = 0.7;
const DAYS = BAGFULS.map((day) => ({ ...day, things: day.things.map((thing) => ({ ...thing, wide: [thing.wide[0] * 1.12, thing.wide[1] * RAISE] as const })) }));
/** The last thing has to be in before the zip closes over it. */
const ZIP_AFTER_MS = 420;
const LEFT_WORDS = ['', 'One to go.', 'Two to go.', 'Three to go.'] as const;
/** The bag gives a little when something lands in it. */
const LANDING: Keyframe[] = [{ transform: 'none' }, { transform: 'translateY(12px) scale(1.02, 0.975)' }, { transform: 'translateY(-3px) scale(0.995, 1.01)' }, { transform: 'none' }];
const ARROW = 'flex size-11 shrink-0 items-center justify-center rounded-full border-[1.5px] border-chalk-fixed/45 hover:border-chalk-fixed';

function Arrow({ isBack = false }: { isBack?: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={isBack ? 'rotate-180' : undefined}>
      <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" />
    </svg>
  );
}

/** Your bag, open, with a day's worth of real things around it. Drag or tap them in; when the last one is in, it zips up. */
export function PackIt({ model }: { model: BagModelSpec }) {
  const section = useRef<HTMLElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const bag = useRef<HTMLDivElement>(null);
  const again = useRef<HTMLButtonElement>(null);
  const isNear = useHasBeenNear(section, NEAR);
  const isInView = useInView(section, '-20% 0px');
  const isAnimated = useAmbientMotion();
  const [opener] = useState(() => new Opener(1, () => undefined, true));
  const [day, setDay] = useState(0);
  const [packed, setPacked] = useState<readonly ThingId[]>([]);
  const { title, line, place, things } = DAYS[day] ?? BAGFULS[0];
  const next = DAYS[(day + 1) % DAYS.length] ?? BAGFULS[0];
  const left = things.length - packed.length;
  const isFull = left === 0;

  useEffect(() => {
    if (!isInView) return;
    if (!isFull) {
      opener.hold();
      return;
    }
    const timer = setTimeout(() => opener.release(), isAnimated ? ZIP_AFTER_MS : 0);
    return () => clearTimeout(timer);
  }, [opener, isInView, isFull, isAnimated]);

  function pack(index: number, isByKey = false) {
    const id = things[index]?.id;
    if (!id || packed.includes(id)) return;
    wakeSound();
    const all = [...packed, id];
    // Right away, so that whatever takes the focus is on the page.
    flushSync(() => setPacked(all));
    if (isAnimated) bag.current?.animate(LANDING, { duration: 420, delay: 160, easing: 'ease-out' });
    if (!isByKey) return;
    // What had the focus is in the bag now, so hand it on.
    const nextIndex = things.findIndex((thing) => !all.includes(thing.id));
    if (nextIndex >= 0) layer.current?.querySelectorAll<HTMLElement>(THING)[nextIndex]?.focus();
    else again.current?.focus();
  }

  function go(to: number) {
    wakeSound();
    setPacked([]);
    setDay((to + DAYS.length) % DAYS.length);
  }

  useLooseThings({ layer, things, bag, isOn: isNear && isInView, isPacked: (index) => packed.some((id) => id === things[index]?.id), onDrop: pack });

  const inside = packed.map((id, index) => (index === 0 ? THINGS[id].label : THINGS[id].label.toLowerCase())).join(', ');
  return (
    <section ref={section} aria-labelledby="pack-title" className="pack-it relative isolate overflow-hidden bg-night text-chalk-fixed">
      <div className="relative h-svh min-h-[660px]">
        {isNear && (
          <>
            {/* The next place loads early, so changing the day is a clean cut. */}
            <PlacePhoto key={place} place={place} className="pack-place" />
            <PlacePhoto key={next.place} place={next.place} isHidden />
          </>
        )}
        <span aria-hidden="true" className="hold-shade" />
        <span aria-hidden="true" className="hold-grain [--develop:.8]" />
        <h2 id="pack-title" className="pack-title headline">
          <span className="sr-only">Pack the bag yourself</span>
          <span aria-hidden="true">{isFull ? 'Packed.' : 'Pack it.'}</span>
        </h2>

        <div ref={bag} className="absolute inset-x-0 top-[21%] bottom-[37%] sm:top-[14%] sm:bottom-[27%]">
          {isNear && <Bag3D className="size-full" model={model} mode="hero" fallbackSize={360} opener={opener} />}
        </div>

        <div ref={layer} className="pointer-events-none absolute inset-0">
          {things.map(({ id }, index) => (
            <button
              key={`${day}-${id}`}
              type="button"
              data-thing=""
              aria-label={`Put in: ${THINGS[id].label.toLowerCase()}`}
              tabIndex={packed.includes(id) ? -1 : undefined}
              aria-hidden={packed.includes(id) || undefined}
              data-packed={packed.includes(id) || undefined}
              onClick={(event) => pack(index, event.detail === 0)}
              className="loose-thing"
            >
              {isNear && <ThingPhoto id={id} />}
            </button>
          ))}
        </div>

        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 px-4 pb-22 text-center sm:gap-4 sm:pb-8 lg:pb-10">
          <div className="flex w-full max-w-xs items-center justify-between sm:max-w-sm gap-3">
            <button type="button" onClick={() => go(day - 1)} aria-label="Pack for the day before" className={ARROW}>
              <Arrow isBack />
            </button>
            <p className="headline text-2xl leading-none sm:text-[28px]" aria-live="polite">
              {title}
            </p>
            <button type="button" onClick={() => go(day + 1)} aria-label="Pack for the next day" className={ARROW}>
              <Arrow />
            </button>
          </div>
          <p aria-live="polite" className="flex h-12 max-w-[38ch] items-center text-base leading-snug font-semibold text-balance sm:text-[17px]">
            {isFull ? line : packed.length > 0 ? `${inside}. ${LEFT_WORDS[left] ?? ''}` : 'Drag it all into the bag, or just tap.'}
          </p>
          <div className="flex h-[52px] flex-wrap items-center justify-center gap-3">
            {isFull && (
              <>
                <ButtonLink to={WAITLIST_PATH} className="bg-lamp text-night max-sm:px-5">
                  Join the waitlist
                </ButtonLink>
                <button ref={again} type="button" onClick={() => go(day + 1)} className={buttonClasses('outline', 'md', 'border-chalk-fixed text-chalk-fixed hover:bg-transparent max-sm:px-5')}>
                  Pack another
                </button>
              </>
            )}
          </div>
        </div>
        <SoundButton className={`${ARROW} absolute bottom-6 left-4 z-2 lg:bottom-10 lg:left-12`} />
      </div>
      <CreditList photos={BAGFUL_PHOTOS} className="wrap relative pt-2 pb-6 text-chalk-fixed/75" />
    </section>
  );
}
