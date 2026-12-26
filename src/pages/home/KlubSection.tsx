import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { TextLink } from '@/components/ui/TextLink';
import { FOUNDING_MEMBER_LIMIT } from '@/constants/catalog';
import { klubSection, SECTION_IDS } from '@/constants/routes';
import { MemberCard } from '@/features/klub/components/MemberCard';
import { NextMeetups } from '@/features/klub/components/NextMeetups';
import { useKlubStats, useMeetups } from '@/features/klub/hooks';
import { toJoinDraft } from '@/features/klub/joinDraft';
import { nextMemberNumber } from '@/features/klub/nextMemberNumber';
import { NAME_MAX } from '@/features/klub/schemas';
import { formatCount } from '@/lib/format';

const PERKS = [
  { id: 'early', title: 'A day early', body: 'Every drop opens to the Klub 24 hours before everyone else.' },
  { id: 'vote', title: 'A real vote', body: 'Colours, cities, the next bag. You pick, we make.' },
  { id: 'meet', title: 'Good Sundays', body: 'Runs, repair days and chai walks, with charms you only get by showing up.' },
  { id: 'founder', title: 'A founder stamp', body: `For the first ${formatCount(FOUNDING_MEMBER_LIMIT)} on the roll. It stays on your slip forever.` },
] as const;

/** Write your name on the slip here, finish joining on the Klub page. */
export function KlubSection() {
  const navigate = useNavigate();
  const { data: stats } = useKlubStats();
  const { data: upcoming } = useMeetups();
  const [name, setName] = useState('');
  const hasMeetups = Boolean(upcoming?.meetups.length);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void navigate(klubSection(SECTION_IDS.KLUB_JOIN), { state: toJoinDraft(name) });
  }

  return (
    <section data-ground="bright" aria-labelledby="klub-title" className="bg-haldi-light py-20 dark:bg-lamp lg:py-28">
      <div className="wrap flex flex-col gap-16 lg:gap-24">
        <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
          <div className="flex flex-col gap-7">
            <h2 id="klub-title" className="headline text-[clamp(2.5rem,1rem+4.6vw,5.5rem)]">
              Join the Klub. <br />
              Get your <br />
              roll number.
            </h2>
            <form onSubmit={handleSubmit} className="flex max-w-[540px] flex-col gap-3 sm:flex-row sm:items-end">
              <Field label="Your name" value={name} maxLength={NAME_MAX} autoComplete="nickname" onChange={(event) => setName(event.target.value)} className="sm:flex-1" />
              <Button type="submit" variant="ink">
                Get my roll number
              </Button>
            </form>
            <p className="-mt-3 text-sm">
              Free, and yours for good.
              {stats && stats.members > 0 && ` ${formatCount(stats.members)} members in ${stats.chapters} cities so far.`}
            </p>
          </div>
          <MemberCard number={nextMemberNumber(stats)} name={name} city={null} size="lg" className="mx-auto" />
        </div>

        <ul className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {PERKS.map((perk) => (
            <li key={perk.id} className="flex flex-col gap-2 border-t-2 border-ink pt-4">
              <h3 className="font-wide text-xl leading-tight font-bold tracking-tight">{perk.title}</h3>
              <p className="max-w-[34ch] text-base leading-snug">{perk.body}</p>
            </li>
          ))}
        </ul>

        {hasMeetups && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h3 className="headline text-display-sm">Next meetups</h3>
              <TextLink to={klubSection(SECTION_IDS.KLUB_MEETUPS)}>See all meetups</TextLink>
            </div>
            <NextMeetups />
          </div>
        )}
      </div>
    </section>
  );
}
