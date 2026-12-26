import { useId, useState } from 'react';
import { Charm } from '@/components/brand/Charm';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { PRICES } from '@/constants/catalog';
import { DEFAULT_CHARMS, DEFAULT_JAALI_COLOUR, JAALI_NAME, type CharmId } from '@/constants/jaali';
import { JAALI_20L_SLUG, productPath, WAITLIST_SECTION_ID } from '@/constants/routes';
import { BARE_JAALI } from '@/features/catalog/bagStills';
import { DropProgress } from '@/features/drop/DropProgress';
import { isOnSale } from '@/features/drop/isOnSale';
import { useCurrentDrop } from '@/features/drop/useCurrentDrop';
import { CharmPicker } from '@/features/waitlist/CharmPicker';
import { WaitlistForm } from '@/features/waitlist/WaitlistForm';
import { formatInr } from '@/lib/format';

/** Where the three charms sit on the front, in percent of the picture. The same slots as on the 3D bag. */
const SLOTS = [
  { left: '26%', top: '47.5%' },
  { left: '71%', top: '48%' },
  { left: '49%', top: '67%' },
] as const;

/** The Jaali up close: press charms into it, and put your name down for one. */
export function CharmSection() {
  const pickId = useId();
  const { data: drop } = useCurrentDrop();
  const [charms, setCharms] = useState<CharmId[]>([...DEFAULT_CHARMS]);
  const { src, width, height } = BARE_JAALI;

  return (
    <section id={WAITLIST_SECTION_ID} data-ground="bright" aria-labelledby="charms-title" className="scroll-mt-(--nav-height) overflow-hidden bg-haldi-light text-ink [&_form_p]:text-body lg:scroll-mt-0 dark:bg-lamp">
      <div className="wrap grid grid-cols-[minmax(0,1fr)] items-center gap-x-12 gap-y-10 py-16 lg:min-h-svh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:py-20">
        {/* On a phone the bag comes after the form, so "Join the waitlist" lands on the form. */}
        <div className="relative mx-auto h-[min(72svh,118vw,720px)] max-lg:order-last" style={{ aspectRatio: `${width} / ${height}` }}>
          <img src={src} width={width} height={height} alt="" loading="lazy" decoding="async" className="size-full drop-shadow-[0_30px_26px_rgb(60_30_0/.35)]" />
          {charms.map((id, index) => {
            const slot = SLOTS[index];
            return (
              slot && (
                <span key={id} className="absolute w-[23%] -translate-1/2" style={slot}>
                  <span className="block animate-press-in motion-reduce:animate-none [&>svg]:h-auto [&>svg]:w-full">
                    <Charm id={id} size={64} />
                  </span>
                </span>
              )
            );
          })}
        </div>
        <div className="flex flex-col gap-7">
          <h2 id="charms-title" className="headline text-[clamp(2.5rem,1rem+5vw,5.75rem)]">
            Press in <br />
            your chai.
          </h2>
          <p className="max-w-[40ch] text-lg leading-snug">
            The front of the {JAALI_NAME} is full of slots. Same bag, many stories. {formatInr(PRICES.JAALI_20L)}, and a set of three charms is {formatInr(PRICES.JAALI_CHARMS)}.
          </p>
          <div className="flex flex-col gap-3">
            <span id={pickId} className="text-base font-semibold">
              Pick up to three
            </span>
            <CharmPicker value={charms} onChange={setCharms} labelledBy={pickId} showLabels />
          </div>
          {isOnSale(drop, JAALI_20L_SLUG) ? (
            <div className="flex flex-col items-start gap-5">
              <ButtonLink to={productPath(JAALI_20L_SLUG)} variant="ink">
                Grab Drop {drop?.number}
              </ButtonLink>
              <DropProgress className="w-full" />
            </div>
          ) : (
            <WaitlistForm colour={DEFAULT_JAALI_COLOUR} charms={charms} tone="ink" />
          )}
        </div>
      </div>
    </section>
  );
}
