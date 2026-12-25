import { useRef, type CSSProperties } from 'react';
import { SUNDAY_SECTION_ID } from '@/constants/routes';
import { SUNDAY_STEPS, type SundayStep } from '../constants';
import { useScrollProgress } from '../useScrollProgress';
import { Photo } from './Photo';

/** How many screens the list is scrolled by while its photos slide over each other. */
const SLIDES = SUNDAY_STEPS.length - 1;

/** One moment, filling the screen. The next one slides over it. */
function Moment({ step, index }: { step: SundayStep; index: number }) {
  return (
    <li
      className="relative isolate flex h-[calc(100svh-var(--nav-height))] min-h-[480px] flex-col justify-end overflow-hidden bg-night-deep motion-safe:sticky motion-safe:top-(--nav-height) lg:h-svh lg:motion-safe:top-0"
    >
      {/* --t is 0 while the photo is still below, 1 when it fills the screen and 2 when the next one has covered it. */}
      <div style={{ '--t': `clamp(0, calc(var(--p, 0) * ${SLIDES} - ${index} + 1), 2)` } as CSSProperties} className="absolute inset-0 -z-1">
        <Photo id={step.photo} className="size-full object-cover [transform:scale(calc(1.16-var(--t)*.08))] motion-reduce:transform-none" />
        <span aria-hidden="true" className="absolute inset-0 bg-night-deep opacity-[calc((var(--t)-1)*.75)] motion-reduce:opacity-0" />
      </div>
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-1 h-3/5 bg-linear-to-t from-night-deep via-night-deep/55 to-transparent lg:h-1/2" />
      <div className="wrap grid gap-x-12 gap-y-4 pb-12 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:items-end lg:pb-16">
        <h3 className="headline text-[clamp(2.75rem,.5rem+8vw,8.5rem)] text-balance">{step.title}</h3>
        <p className="max-w-[42ch] text-lg leading-normal text-chalk/90 lg:pb-2">{step.body}</p>
      </div>
    </li>
  );
}

/** How a Sunday goes, in order: five full-screen photos, stacked. Under reduced motion they are simply one after the other. */
export function Sunday() {
  const list = useRef<HTMLOListElement>(null);
  useScrollProgress(list, 'pinned');
  return (
    <section id={SUNDAY_SECTION_ID} aria-labelledby="sunday-title" className="relative z-1 scroll-mt-(--nav-height) lg:scroll-mt-0">
      <div className="wrap flex flex-col gap-4 pt-10 pb-12 lg:flex-row lg:items-end lg:justify-between lg:gap-12 lg:pt-16 lg:pb-16">
        <h2 id="sunday-title" className="headline text-[clamp(2.25rem,1rem+5vw,5.5rem)]">
          How a Sunday goes
        </h2>
        <p className="max-w-[36ch] text-lg leading-normal text-dust lg:pb-2">Five things, in the same order every week, so nobody has to ask what happens next.</p>
      </div>
      <ol ref={list}>
        {SUNDAY_STEPS.map((step, index) => (
          <Moment key={step.id} step={step} index={index} />
        ))}
      </ol>
    </section>
  );
}
