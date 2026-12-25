import { useRef } from 'react';
import { ROLL_CALL_SECTION_ID } from '@/constants/routes';
import { RUN_CITIES, RUN_CITY_IDS, type RunCityId } from '../constants';
import type { PhotoId } from '../photos';
import { nightButton } from './nightButton';
import { Photo } from './Photo';
import { Torch } from './Torch';

/** Where the light rests in each picture: on the sun under the arch, and on a window. */
const VIEW: Record<RunCityId, { photo: PhotoId; look: string; rest: string }> = {
  ncr: { photo: 'delhi', look: 'object-[46%_50%]', rest: 'left-[calc(50%-1700px)] top-[calc(56%-1700px)]' },
  jaipur: { photo: 'jaipur', look: 'object-[48%_50%]', rest: 'left-[calc(52%-1700px)] top-[calc(38%-1700px)]' },
};

function CityPanel({ id, onPick }: { id: RunCityId; onPick: (city: RunCityId) => void }) {
  const frame = useRef<HTMLElement>(null);
  const city = RUN_CITIES[id];
  const view = VIEW[id];
  return (
    <article ref={frame} className="group relative isolate flex h-[78svh] max-h-[860px] min-h-[480px] flex-col justify-end overflow-hidden rounded-card">
      <div className="absolute inset-0 -z-2 overflow-hidden">
        <Photo id={view.photo} sizes="(min-width: 1024px) 50vw, 100vw" className={`size-full object-cover transition-transform duration-1000 ease-(--ease-soft) motion-safe:group-hover:scale-[1.03] ${view.look}`} />
      </div>
      <Torch area={frame} dark={0.86} className={`-z-1 size-[3400px] ${view.rest}`} />
      <div className="flex flex-col gap-4 bg-linear-to-t from-night-deep via-night-deep/70 to-transparent px-5 pt-32 pb-6 lg:px-9 lg:pb-9">
        <h3 className="headline text-[clamp(2.75rem,1.2rem+4.4vw,5.5rem)]">{city.name}</h3>
        <div className="flex flex-col items-start gap-5 xl:flex-row xl:items-end xl:justify-between xl:gap-8">
          <p className="max-w-[27ch] text-lg leading-normal text-chalk/90">{city.line}</p>
          <a href={`#${ROLL_CALL_SECTION_ID}`} onClick={() => onPick(id)} className={nightButton('line')}>
            I&apos;m in {city.name}
          </a>
        </div>
      </div>
    </article>
  );
}

/** The two cities the bell rings in first. */
export function Cities({ onPick }: { onPick: (city: RunCityId) => void }) {
  return (
    <section aria-labelledby="cities-title" className="wrap relative z-1 pb-28 lg:pb-40">
      <h2 id="cities-title" className="mb-10 headline text-[clamp(2.25rem,1rem+5vw,5.5rem)] lg:mb-16">
        Two cities first
      </h2>
      <div className="grid gap-4 lg:grid-cols-2">
        {RUN_CITY_IDS.map((id) => (
          <CityPanel key={id} id={id} onPick={onPick} />
        ))}
      </div>
    </section>
  );
}
