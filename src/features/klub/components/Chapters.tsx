import { Link } from 'react-router';
import { CityTag } from '@/components/brand/CityTag';
import { QueryError } from '@/components/feedback/QueryError';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Skeleton } from '@/components/ui/Skeleton';
import { env } from '@/config/env';
import { CHAPTER_THRESHOLD, CITIES } from '@/constants/catalog';
import { PREVIEW_BACKING } from '@/constants/copy';
import { klubSection, SECTION_IDS } from '@/constants/routes';
import { formatCount } from '@/lib/format';
import { useBackCity, useChapters, useMe } from '../hooks';
import type { FormingCity } from '../schemas';

const STRING_LENGTHS = [40, 70, 50, 80, 45, 64] as const;
const SWING = ['fast', 'slow'] as const;

function FormingCityRow({ city, canBack, onBack, isPending }: { city: FormingCity; canBack: boolean; onBack: () => void; isPending: boolean }) {
  const left = Math.max(0, city.target - city.members);
  return (
    <li className="flex flex-col gap-3 rounded-tile bg-chalk p-5">
      {/* On a tablet the three cards are narrow, so the Hindi name goes under the English one. */}
      <div className="flex items-baseline justify-between gap-3 md:max-lg:flex-col md:max-lg:gap-1.5">
        <h4 className="font-display tracking-tight text-4xl leading-none font-semibold">{city.name}</h4>
        <span className="font-dev text-base text-muted" lang="hi">
          {city.dev}
        </span>
      </div>
      <ProgressBar value={city.members} max={city.target} label={`${city.name}: ${city.members} of ${city.target} members`} tone="mitti" track="line" size="sm" />
      <p className="text-sm text-body">
        <span className="tabular-nums">
          {city.members}/{city.target}
        </span>{' '}
        members. {left > 0 ? `${left} more and it becomes a chapter.` : 'Ready to become a chapter.'}
      </p>
      {canBack ? (
        <Button variant={city.hasBacked ? 'outline' : 'ink'} size="sm" onClick={onBack} disabled={city.hasBacked} isLoading={isPending} className="self-start">
          {city.hasBacked ? '✓ You backed it' : `Back ${city.name}`}
        </Button>
      ) : env.isPreview ? (
        <p className="text-sm text-muted">{PREVIEW_BACKING}</p>
      ) : (
        <Link to={klubSection(SECTION_IDS.KLUB_JOIN)} className="self-start text-sm font-semibold text-ink underline">
          Join to back {city.name}
        </Link>
      )}
    </li>
  );
}

export function Chapters() {
  const chapters = useChapters();
  const { data: member } = useMe();
  const back = useBackCity();

  if (chapters.isPending) return <Skeleton className="h-[360px]" />;
  if (chapters.isError) return <QueryError error={chapters.error} onRetry={() => void chapters.refetch()} title="Chapters did not load" />;

  return (
    <div className="flex flex-col gap-14">
      <div>
        <div className="h-[3px] bg-ink" aria-hidden="true" />
        <ul className="-mt-[3px] grid grid-cols-3 gap-y-8 sm:grid-cols-6">
          {chapters.data.chapters.map((chapter, index) => {
            const city = CITIES[chapter.city];
            return (
              <li key={chapter.city} className="flex flex-col items-center gap-2.5">
                <CityTag city={city} width={96} string={STRING_LENGTHS[index % STRING_LENGTHS.length]} swing={SWING[index % SWING.length]} showMotif showDev />
                {chapter.members > 0 && <span className="tabular-nums text-[11px]">{formatCount(chapter.members)} members</span>}
                {chapter.nextMeetup && <span className="text-center text-xs text-muted">{chapter.nextMeetup}</span>}
              </li>
            );
          })}
        </ul>
      </div>

      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h3 className="font-display text-display-sm font-bold">Cities on the way</h3>
          <p className="max-w-xl text-body">A city becomes a chapter at {CHAPTER_THRESHOLD} members, with its own patch, tag and meetups. Back yours, then bring friends.</p>
        </div>
        <ul className="grid gap-5 md:grid-cols-3">
          {chapters.data.forming.map((city) => (
            <FormingCityRow key={city.id} city={city} canBack={Boolean(member)} onBack={() => back.mutate(city.id)} isPending={back.isPending && back.variables === city.id} />
          ))}
        </ul>
      </div>
    </div>
  );
}
