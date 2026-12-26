import { CreditLine } from '@/components/ui/CreditLine';
import { PHOTO_CREDITS_SECTION_ID } from '@/constants/routes';
import { CREDITS } from '@/features/belongings/credits';
import { PHOTO_CREDITS } from '../photos';

const LINK = 'underline decoration-night-line underline-offset-4 transition-colors hover:text-chalk hover:decoration-lamp';

/** The classroom, the maidan and the ball of the last period come from the shared library. */
const SHARED = (['oldClassroom', 'maidan', 'ball'] as const).map((id) => ({ id, ...CREDITS[id] }));
const ALL = [...PHOTO_CREDITS, ...SHARED];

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
            Our first bell has not rung yet, so none of these are from Chhutti. They are by other photographers, shared under open licences. We cropped them, changed the light, and put our band on the raised hand. Our versions carry the same licences. The gully cricket film after the bell was made with AI (Google Gemini).
          </p>
        </div>
        <ul className="flex flex-wrap content-start gap-x-6 gap-y-1.5">
          {ALL.map((credit) => (
            <li key={credit.id}>
              <CreditLine credit={credit} linkClassName={LINK} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
