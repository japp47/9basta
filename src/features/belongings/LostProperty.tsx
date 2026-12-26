import { useRef } from 'react';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ROUTES } from '@/constants/routes';
import { CreditList } from './CreditList';
import { LOST, LOST_PHOTOS } from './lostThings';
import { PlacePhoto } from './PlacePhoto';
import { ThingPhoto } from './ThingPhoto';
import { useLooseThings } from './useLooseThings';

/** The page for a page that isn't there: the school's lost property. Everything can be picked up and thrown about. */
export function LostProperty() {
  const layer = useRef<HTMLDivElement>(null);
  useLooseThings({ layer, things: LOST, isOn: true });
  return (
    <section aria-labelledby="lost-title" className="relative isolate overflow-hidden bg-night text-chalk-fixed">
      <div className="relative flex h-[calc(100svh-var(--top-height))] min-h-[600px] flex-col items-center justify-center gap-6 px-4 text-center">
        <PlacePhoto place="oldClassroom" className="-z-1 brightness-50 contrast-125" />
        <span aria-hidden="true" className="hold-grain -z-1 [--develop:.6]" />
        <h1 id="lost-title" className="headline text-[min(13vw,24svh)] leading-[.84]">
          Lost
          <br />
          property
        </h1>
        <p className="mt-[2.5svh] max-w-[34ch] text-lg leading-snug font-semibold text-balance">This page isn&apos;t here. Your tiffin might be.</p>
        <ButtonLink to={ROUTES.HOME} className="z-2 bg-lamp text-night">
          Back to the home page
        </ButtonLink>
        <div ref={layer} aria-hidden="true" className="pointer-events-none absolute inset-0">
          {LOST.map(({ id }) => (
            <span key={id} data-thing="" className="loose-thing">
              <ThingPhoto id={id} />
            </span>
          ))}
        </div>
      </div>
      <CreditList photos={LOST_PHOTOS} className="wrap pt-2 pb-6 text-chalk-fixed/75" />
    </section>
  );
}
