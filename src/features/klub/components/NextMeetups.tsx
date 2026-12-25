import { Link } from 'react-router';
import { Skeleton } from '@/components/ui/Skeleton';
import { CITIES } from '@/constants/catalog';
import { klubSection, SECTION_IDS } from '@/constants/routes';
import { cn } from '@/lib/cn';
import { formatMeetupTime } from '@/lib/format';
import { MEETUP_FORMATS } from '../constants';
import { useMeetups } from '../hooks';

const PREVIEW_COUNT = 3;
const SKELETON_IDS = ['a', 'b', 'c'] as const;

/** The next few meetups as ticket stubs. Quiet on failure: the Klub page has the full list and its errors. */
export function NextMeetups({ className }: { className?: string }) {
  const meetups = useMeetups();
  if (meetups.isError) return null;
  if (meetups.isPending) {
    return (
      <ul className={cn('grid gap-4 md:grid-cols-3', className)} aria-label="Loading meetups">
        {SKELETON_IDS.map((id) => (
          <li key={id}>
            <Skeleton className="h-[132px]" />
          </li>
        ))}
      </ul>
    );
  }
  const upcoming = meetups.data.meetups.slice(0, PREVIEW_COUNT);
  if (upcoming.length === 0) return null;
  return (
    <ul className={cn('grid gap-4 md:grid-cols-3', className)}>
      {upcoming.map((meetup) => {
        const format = MEETUP_FORMATS[meetup.format];
        return (
          <li key={meetup.id}>
            <Link
              to={klubSection(SECTION_IDS.KLUB_MEETUPS)}
              className="group flex h-full overflow-hidden rounded-card bg-paper text-ink no-underline shadow-stamp transition-transform duration-300 ease-(--ease-soft) hover:-translate-y-0.5"
            >
              <span className="flex w-24 shrink-0 flex-col items-center justify-center gap-1 border-r-2 border-dashed border-line-strong bg-chalk px-2 text-center">
                <span className="font-display text-lg leading-tight font-bold">{CITIES[meetup.city].code}</span>
                <span className="font-dev text-sm text-muted" lang="hi">
                  {CITIES[meetup.city].dev}
                </span>
              </span>
              <span className="flex flex-col gap-1.5 p-4">
                <span className="flex items-center gap-2 text-xs font-semibold">
                  <span className={cn('size-2 rounded-full', format.dot)} aria-hidden="true" />
                  {format.label}
                </span>
                <span className="font-display text-lg leading-snug font-bold tracking-tight group-hover:underline">{meetup.title}</span>
                <time dateTime={meetup.startsAt} className="text-sm text-muted">
                  {formatMeetupTime(meetup.startsAt)}
                </time>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
