import { useRef, type CSSProperties } from 'react';
import { BENCHES, type Bench } from '../constants';
import { useScrollProgress } from '../useScrollProgress';

/** One pace group. Its name crosses the screen as you scroll, and the faster the bench, the further it gets. */
function Lane({ bench }: { bench: Bench }) {
  const lane = useRef<HTMLLIElement>(null);
  useScrollProgress(lane, 'passing');
  return (
    <li ref={lane} style={{ '--travel': `${bench.travel}vw` } as CSSProperties} className="border-t border-night-line pt-8 pb-9 last:border-b lg:pt-11 lg:pb-12">
      <h3 className="wrap headline text-[clamp(2.25rem,8.6vw,9.5rem)] whitespace-nowrap [transform:translate3d(calc((.5-var(--p,.5))*var(--travel)),0,0)] will-change-transform">
        {bench.name} <span className="text-lamp">{bench.pace}</span>
      </h3>
      <p className="wrap mt-4 text-lg leading-normal text-dust lg:mt-5">{bench.body}</p>
    </li>
  );
}

/** Pace groups, told as school benches. */
export function Benches() {
  return (
    <section aria-labelledby="benches-title" className="relative z-1 overflow-x-clip py-28 lg:py-40">
      <div className="wrap mb-14 flex flex-col gap-5 lg:mb-20">
        <h2 id="benches-title" className="text-2xl font-semibold lg:text-3xl">
          Which bench were you?
        </h2>
        <p className="max-w-[50ch] text-lg leading-normal text-dust">Nobody asks your pace here. Sit where you always sat, and switch whenever you like.</p>
      </div>
      <ul>
        {BENCHES.map((bench) => (
          <Lane key={bench.id} bench={bench} />
        ))}
      </ul>
    </section>
  );
}
