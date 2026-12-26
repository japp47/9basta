import { Link } from 'react-router';
import { ROUTES } from '@/constants/routes';
import { nightButton } from './nightButton';
import { Photo } from './Photo';

/** The way in from the Klub page: one dark room in the middle of the haldi. */
export function ChhuttiBanner() {
  return (
    <section aria-labelledby="chhutti-banner-title" className="relative isolate flex min-h-[560px] flex-col justify-end overflow-hidden bg-night-deep font-wide text-chalk-fixed lg:min-h-[680px]">
      <Photo id="hands" className="absolute inset-0 -z-2 size-full object-cover object-[56%_30%]" />
      <span aria-hidden="true" className="absolute inset-0 -z-1 bg-linear-to-t from-night-deep via-night-deep/45 to-transparent" />
      <div className="wrap flex flex-col gap-6 pb-10 lg:flex-row lg:items-end lg:justify-between lg:gap-12 lg:pb-14">
        <div className="flex flex-col gap-4">
          <h2 id="chhutti-banner-title" className="max-w-[12ch] headline text-[clamp(2.25rem,1rem+5vw,5.5rem)]">
            Chhutti, the Klub&apos;s run club
          </h2>
          <p className="max-w-[48ch] text-lg leading-normal text-chalk-fixed/85">Sundays, 4 pm, in Delhi NCR and Jaipur. Run 3K, share tiffin, then the whole class drums on the desks.</p>
        </div>
        <Link to={ROUTES.CHHUTTI} className={nightButton('lamp', 'self-start focus-visible:outline-lamp lg:self-auto')}>
          Go to Chhutti
        </Link>
      </div>
    </section>
  );
}
