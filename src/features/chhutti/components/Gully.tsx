import { useRef } from 'react';
import { GULLY_RULES } from '../reasons';
import { Photo } from './Photo';
import { Torch } from './Torch';

/** Gully cricket, away from home. The photo is the view from a balcony; the light finds the players. */
export function Gully() {
  const balcony = useRef<HTMLDivElement>(null);
  return (
    <section aria-labelledby="gully-title" className="relative z-1 pt-28 lg:pt-40">
      <div className="wrap flex flex-col gap-6 pb-12 lg:pb-16">
        <h2 id="gully-title" className="headline text-[clamp(2.75rem,.6rem+8vw,8.75rem)]">
          We have the bat. <br />
          Whose gully?
        </h2>
        <p className="max-w-[50ch] text-lg leading-normal text-dust">
          Every gully had its own pitch, its own brick wicket and one aunty who kept the ball. So we play away: a different gully each time, in a part of the city you may never have walked through.
        </p>
      </div>
      <div ref={balcony} className="relative isolate h-[58svh] min-h-[340px] overflow-hidden bg-night-deep lg:h-auto lg:min-h-0 lg:aspect-[1920/640]">
        <Photo id="gully" className="absolute inset-0 -z-2 size-full object-cover object-[62%_100%]" />
        <Torch area={balcony} dark={0.42} className="top-[calc(60%-200vmax)] left-[calc(56%-200vmax)] -z-1 size-[400vmax]" />
        <span aria-hidden="true" className="absolute inset-x-0 top-0 -z-1 h-1/4 bg-linear-to-b from-night to-transparent" />
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-1 h-1/6 bg-linear-to-t from-night to-transparent" />
      </div>
      <dl className="wrap grid gap-x-10 gap-y-8 pt-10 sm:grid-cols-2 lg:grid-cols-4 lg:pt-12">
        {GULLY_RULES.map((rule) => (
          <div key={rule.id} className="flex flex-col gap-2">
            <dt className="text-xl leading-tight font-bold [font-stretch:115%]">{rule.title}</dt>
            <dd className="max-w-[34ch] text-dust">{rule.body}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
