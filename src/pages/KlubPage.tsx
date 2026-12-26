import { Gathri } from '@/components/brand/Gathri';
import { BRAND } from '@/constants/colours';
import { FOUNDING_MEMBER_LIMIT } from '@/constants/catalog';
import { PAGE_META } from '@/constants/meta';
import { SECTION_IDS } from '@/constants/routes';
import { ChhuttiBanner } from '@/features/chhutti/components/ChhuttiBanner';
import { BuildGallery } from '@/features/community/components/BuildGallery';
import { Chapters } from '@/features/klub/components/Chapters';
import { JoinPanel } from '@/features/klub/components/JoinPanel';
import { Meetups } from '@/features/klub/components/Meetups';
import { VotePanel } from '@/features/klub/components/VotePanel';
import { SignShirt } from '@/features/shirt/SignShirt';
import { usePageMeta } from '@/hooks/usePageMeta';
import { cn } from '@/lib/cn';
import { formatCount } from '@/lib/format';

const PERKS = [
  { id: 'early', title: 'First dibs, always', body: 'Every drop opens to the Klub a day before everyone else.', tone: 'bg-grad-ink text-paper', muted: 'text-stone', gathri: { mood: 'wide', color: BRAND.HALDI, bg: BRAND.INK } },
  { id: 'vote', title: "You pick what's next", body: 'Colours, cities, the next bag. One vote per roll number, and the winner gets made.', tone: 'bg-grad-mitti text-paper', muted: '', gathri: { mood: 'happy', color: BRAND.PAPER, bg: BRAND.MITTI } },
  { id: 'tags', title: 'Charms you earn', body: "Meet your city's chapter. Meetup charms can't be bought, only earned by showing up.", tone: 'bg-grad-haldi text-ink', muted: 'text-body', gathri: { mood: 'wink', color: BRAND.INK, bg: BRAND.CHALK } },
] as const;

export function KlubPage() {
  usePageMeta(PAGE_META.klub);
  return (
    <>
      <section id={SECTION_IDS.KLUB_JOIN} data-ground="bright" aria-label="Join the Klub" className="scroll-mt-(--nav-height) lg:scroll-mt-4 overflow-hidden bg-sun text-ink [&_form_p]:text-body dark:bg-lamp dark:bg-none">
        <div className="wrap py-16 lg:py-20">
          <JoinPanel />
        </div>
      </section>

      <SignShirt />

      <section aria-labelledby="perks-title" className="wrap pt-20 pb-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <h2 id="perks-title" className="headline text-display-md">
            What your roll number gets you
          </h2>
          <p className="text-sm text-muted">No points. No tiers. You're in or you're not.</p>
        </div>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PERKS.map((perk) => (
            <li key={perk.id} data-ground="bright" className={cn('flex min-h-[250px] flex-col gap-3 rounded-[20px] p-6', perk.tone)}>
              <Gathri size={64} mood={perk.gathri.mood} color={perk.gathri.color} bg={perk.gathri.bg} />
              <h3 className="headline text-[clamp(1.5rem,0.8rem+1.1vw,2rem)]">{perk.title}</h3>
              <p className={cn('text-[15px] leading-relaxed', perk.muted)}>{perk.body}</p>
            </li>
          ))}
          <li data-ground="bright" className="flex min-h-[250px] flex-col gap-3 rounded-[20px] border-2 border-ink bg-ruled p-6 pr-3 pl-14 text-ink">
            <span className="headline text-[clamp(2.25rem,3.3vw,3.25rem)] text-mitti">#0001</span>
            <h3 className="headline text-[clamp(1.5rem,0.8rem+1.1vw,2rem)]">Founding badge</h3>
            <p className="text-[15px] leading-relaxed text-body">
              The first {formatCount(FOUNDING_MEMBER_LIMIT)} members get the{' '}
              <span className="bg-paper px-0.5 font-dev" lang="hi">
                संस्थापक
              </span>{' '}
              stamp on their name slip. Forever.
            </p>
          </li>
        </ul>
      </section>

      <ChhuttiBanner />

      <section id={SECTION_IDS.KLUB_MEETUPS} aria-labelledby="meetups-title" className="wrap scroll-mt-(--nav-height) lg:scroll-mt-4 pt-20 pb-20">
        <div className="mb-8 flex max-w-2xl flex-col gap-3">
          <h2 id="meetups-title" className="headline text-display-md">
            How the Klub meets
          </h2>
          <p className="text-body">Six ways to meet the Klub, from a repair day to a city quest. Each one earns a charm for your bag that you can only get by turning up. The exact meeting point goes to your chapter's WhatsApp group.</p>
        </div>
        <Meetups />
      </section>

      <section id={SECTION_IDS.KLUB_VOTE} aria-label="Live vote" className="scroll-mt-(--nav-height) lg:scroll-mt-4 bg-paper/60 py-20">
        <div className="wrap">
          <VotePanel />
        </div>
      </section>

      <section id={SECTION_IDS.KLUB_BUILDS} aria-labelledby="builds-title" className="wrap scroll-mt-(--nav-height) lg:scroll-mt-4 py-20">
        <div className="mb-8 flex max-w-2xl flex-col gap-3">
          <h2 id="builds-title" className="headline text-display-md">
            Builds by the Klub
          </h2>
          <p className="text-body">Every member can post a build from the builder. Upvote the ones you would carry. The top build goes to a vote and can become the next drop.</p>
        </div>
        <BuildGallery />
      </section>

      <section id={SECTION_IDS.KLUB_CHAPTERS} aria-labelledby="chapters-title" className="wrap scroll-mt-(--nav-height) lg:scroll-mt-4 pt-4 pb-24">
        <div className="mb-10 flex max-w-2xl flex-col gap-3">
          <h2 id="chapters-title" className="headline text-display-md">
            Six cities to start. Yours next?
          </h2>
          <p className="text-body">Chapters run their own meetups. Show up, check in with your Klub number, and take home a tag that money can't buy.</p>
        </div>
        <Chapters />
      </section>
    </>
  );
}
