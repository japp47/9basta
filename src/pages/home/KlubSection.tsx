import { CityTag } from '@/components/brand/CityTag';
import { HandNote } from '@/components/brand/HandNote';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { TextLink } from '@/components/ui/TextLink';
import { CITIES, FOUNDING_MEMBER_LIMIT } from '@/constants/catalog';
import { klubSection, SECTION_IDS } from '@/constants/routes';
import { MemberCard } from '@/features/klub/components/MemberCard';
import { NextMeetups } from '@/features/klub/components/NextMeetups';
import { useKlubStats, useMeetups } from '@/features/klub/hooks';
import { nextMemberNumber } from '@/features/klub/nextMemberNumber';
import { formatCount } from '@/lib/format';

const PERKS = [
  { id: 'early', mark: '24h', body: 'Every drop opens to the Klub a day before everyone else.' },
  { id: 'vote', mark: 'Vote', body: 'Colours, cities, the next bag. You pick, we make.' },
  { id: 'meet', mark: 'Milo', body: 'Repair days, city quests and chai walks, with charms you only get by showing up.' },
  { id: 'founder', mark: '#0001', body: `The first ${formatCount(FOUNDING_MEMBER_LIMIT)} get a founder stamp on their slip. Forever.` },
] as const;

export function KlubSection() {
  const { data: stats } = useKlubStats();
  const { data: upcoming } = useMeetups();
  const hasMeetups = Boolean(upcoming?.meetups.length);
  return (
    <section aria-labelledby="klub-title" className="overflow-hidden bg-sun py-20">
      <div className="wrap flex flex-col gap-14">
        <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          <div className="flex flex-col gap-6">
            <h2 id="klub-title" className="font-display text-display-lg font-bold">
              Join the Klub. Get your roll number.
            </h2>
            <ul className="grid max-w-[620px] gap-x-7 gap-y-4 sm:grid-cols-2">
              {PERKS.map((perk) => (
                <li key={perk.id} className="flex gap-3">
                  <span className="w-20 shrink-0 font-display text-2xl leading-none font-bold tracking-tight tabular-nums">{perk.mark}</span>
                  <span className="text-[15px] leading-snug">{perk.body}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-5">
              <ButtonLink to={klubSection(SECTION_IDS.KLUB_JOIN)} variant="ink">
                Get my roll number, free
              </ButtonLink>
              {stats && stats.members > 0 && (
                <span className="text-sm tabular-nums">
                  {formatCount(stats.members)} members in {stats.chapters} cities so far
                </span>
              )}
            </div>
          </div>
          <div className="relative flex h-[420px] items-center justify-center">
            <div className="absolute -top-20 right-2.5 hidden gap-4 sm:flex" aria-hidden="true">
              <CityTag city={CITIES.lko} width={70} string={90} swing="fast" showMotif />
              <CityTag city={CITIES.blr} width={70} string={60} swing="slow" showMotif />
            </div>
            <MemberCard number={nextMemberNumber(stats)} name="" city={null} />
            <HandNote arrow="up-left" className="absolute bottom-4 left-0 text-ink sm:left-6">
              this one could be yours
            </HandNote>
          </div>
        </div>

        {hasMeetups && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h3 className="font-display text-display-sm font-bold">Milte hain: next meetups</h3>
              <TextLink to={klubSection(SECTION_IDS.KLUB_MEETUPS)}>See all meetups</TextLink>
            </div>
            <NextMeetups />
          </div>
        )}
      </div>
    </section>
  );
}
