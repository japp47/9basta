import { PHOTO_CREDITS_SECTION_ID } from '@/constants/routes';
import { LICENCES, PHOTO_CREDITS } from '../photos';

const LINK = 'underline decoration-night-line underline-offset-4 transition-colors hover:text-chalk hover:decoration-lamp';

/** Who took the photos, and the plain truth about what they show. */
export function PhotoCredits() {
  return (
    <section id={PHOTO_CREDITS_SECTION_ID} aria-labelledby="credits-title" className="relative z-1 scroll-mt-(--nav-height) border-t border-night-line py-12 text-sm leading-relaxed text-dust">
      <div className="wrap grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <div className="flex flex-col gap-2">
          <h2 id="credits-title" className="text-base font-semibold text-chalk">
            Photos
          </h2>
          <p className="max-w-[44ch]">
            Our first bell has not rung yet, so none of these are from Chhutti. They are by other photographers, shared under open licences. We cropped them, changed the light, and put our band on the raised hand. Our versions carry the same licences.
          </p>
        </div>
        <ul className="flex flex-wrap content-start gap-x-6 gap-y-1.5">
          {PHOTO_CREDITS.map((credit) => (
            <li key={credit.id}>
              <a href={credit.page} target="_blank" rel="noopener noreferrer" className={LINK}>
                {credit.what}
              </a>{' '}
              by <bdi>{credit.by}</bdi>,{' '}
              <a href={LICENCES[credit.licence].url} target="_blank" rel="noopener noreferrer license" className={LINK}>
                {LICENCES[credit.licence].name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
