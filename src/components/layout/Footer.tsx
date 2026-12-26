import { Link } from 'react-router';
import { Gathri } from '@/components/brand/Gathri';
import { Wordmark } from '@/components/brand/Wordmark';
import { InstagramLink } from '@/components/brand/InstagramLink';
import { BRAND } from '@/constants/colours';
import { CONTACT_EMAIL } from '@/constants/contact';
import { BRAND_LINE_HI, FOOTER_LINE } from '@/constants/copy';
import { ROUTES } from '@/constants/routes';
import { TaglineStrip } from '@/components/brand/TaglineStrip';
import { useGathriChat } from '@/features/gathri-chat/store';
import { SubscribeForm } from '@/features/klub/components/SubscribeForm';
import { useMotionStore } from '@/hooks/useMotionPreference';
import type { PageGround } from '@/app/pageGround';
import { cn } from '@/lib/cn';
import { FOOTER_COLUMNS } from './navigation';

const COPYRIGHT_YEAR = 2026;
const HELP_LINK = 'text-sm text-line no-underline hover:text-paper hover:underline';

/** `ground` is the page's own: on the night page the footer is black too, and the bright strip stays out of it. */
export function Footer({ ground = 'cream' }: { ground?: PageGround }) {
  const openChat = useGathriChat((state) => state.open);
  const { isPaused, toggle } = useMotionStore();

  return (
    <footer className={cn('text-chalk', ground === 'night' ? 'border-t border-night-line bg-night-deep' : 'bg-ink dark:bg-night-deep')}>
      {ground !== 'night' && <TaglineStrip />}
      <div data-ground="bright" className="wrap flex flex-col gap-11 pt-14 pb-7 text-chalk">
        <div className="flex flex-col gap-12 lg:flex-row">
          <div className="flex w-full max-w-[380px] flex-col gap-4">
            <div className="flex items-center gap-3.5">
              <Gathri size={52} color={BRAND.HALDI} bg={BRAND.INK} blink />
              <Wordmark size={36} color={BRAND.CHALK} bg={BRAND.INK} label="9Basta" />
            </div>
            <p className="text-[15px] leading-relaxed text-stone">{FOOTER_LINE}</p>
            <SubscribeForm />
          </div>
          <div className="grid flex-1 grid-cols-2 gap-8 md:grid-cols-3">
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title} className="flex flex-col gap-2.5">
                <Link to={column.to} className="mb-1 text-sm font-semibold text-haldi no-underline hover:underline">
                  {column.title}
                </Link>
                {column.links.map((link) => (
                  <Link key={link.label} to={link.to} className="text-sm text-line no-underline hover:text-paper hover:underline">
                    {link.label}
                  </Link>
                ))}
              </div>
            ))}
            <div className="flex flex-col items-start gap-2.5">
              <span className="mb-1 text-sm font-semibold text-haldi">Help</span>
              <button type="button" onClick={openChat} className="text-left text-sm text-line hover:text-paper hover:underline">
                Ask Gathri about sizes, fit and repairs
              </button>
              <Link to={ROUTES.CONTACT} className={HELP_LINK}>
                Contact us
              </Link>
              <a href={`mailto:${CONTACT_EMAIL}`} className={HELP_LINK}>
                {CONTACT_EMAIL}
              </a>
              <span className="text-sm text-line">
                Instagram <InstagramLink className={HELP_LINK} />
              </span>
              <span className="text-sm text-stone">Free repairs on zips, buckles and straps.</span>
              <button type="button" onClick={toggle} aria-pressed={isPaused} className="text-left text-sm text-line hover:text-paper hover:underline">
                {isPaused ? 'Play animations' : 'Pause animations'}
              </button>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-3 border-t border-ink-line pt-5 sm:flex-row sm:items-end sm:justify-between">
          <span className="font-dev text-[clamp(1.75rem,1.2rem+2vw,3rem)] leading-tight text-haldi" lang="hi">
            {BRAND_LINE_HI}
          </span>
          <span className="text-xs text-stone">© {COPYRIGHT_YEAR} 9Basta. Bas, ek basta.</span>
        </div>
      </div>
    </footer>
  );
}
