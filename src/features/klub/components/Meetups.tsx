import { Link } from 'react-router';
import { EmptyState } from '@/components/feedback/EmptyState';
import { QueryError } from '@/components/feedback/QueryError';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Skeleton } from '@/components/ui/Skeleton';
import { CITIES } from '@/constants/catalog';
import { klubSection, SECTION_IDS } from '@/constants/routes';
import { cn } from '@/lib/cn';
import { formatMeetupTime } from '@/lib/format';
import { MEETUP_FORMATS } from '../constants';
import { useMe, useMeetups, useRsvpMeetup } from '../hooks';
import type { Meetup } from '../schemas';

const SKELETON_IDS = ['a', 'b', 'c'] as const;

interface MeetupCardProps {
  meetup: Meetup;
  isMember: boolean;
  isPending: boolean;
  onRsvp: () => void;
}

function RsvpAction({ meetup, isMember, isPending, onRsvp }: MeetupCardProps) {
  const isFull = meetup.going >= meetup.spots;
  if (meetup.isGoing) {
    return (
      <Button variant="outline" size="sm" disabled>
        ✓ You're going
      </Button>
    );
  }
  if (isFull) {
    return (
      <Button variant="outline" size="sm" disabled>
        Full
      </Button>
    );
  }
  if (!isMember) {
    return (
      <Link to={klubSection(SECTION_IDS.KLUB_JOIN)} className="text-sm font-semibold text-ink underline">
        Join to save a spot
      </Link>
    );
  }
  return (
    <Button variant="ink" size="sm" onClick={onRsvp} isLoading={isPending} aria-label={`Save a spot: ${meetup.title}`}>
      Save my spot
    </Button>
  );
}

function MeetupCard(props: MeetupCardProps) {
  const { meetup } = props;
  const format = MEETUP_FORMATS[meetup.format];
  const city = CITIES[meetup.city];
  const left = Math.max(0, meetup.spots - meetup.going);
  return (
    <li className="flex flex-col gap-4 rounded-tile border-[1.5px] border-line bg-paper p-5">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <span className={cn('size-2.5 rounded-full', format.dot)} aria-hidden="true" />
        {format.label}
        <span className="font-normal text-muted">in {city.name}</span>
      </p>
      <div className="flex flex-col gap-1.5">
        <h3 className="font-display text-2xl leading-tight font-semibold tracking-tight">{meetup.title}</h3>
        <p className="text-sm text-body">
          <time dateTime={meetup.startsAt}>{formatMeetupTime(meetup.startsAt)}</time>, {meetup.area}
        </p>
      </div>
      <p className="text-[15px] leading-relaxed text-body">{format.summary}</p>
      <p className="text-sm">
        Earns the <span className="font-semibold">{format.phidget}</span>
      </p>
      <div className="mt-auto flex flex-col gap-3">
        <ProgressBar value={meetup.going} max={meetup.spots} label={`${meetup.title}: ${meetup.going} of ${meetup.spots} spots taken`} tone="mitti" track="line" size="sm" />
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-muted tabular-nums">{left > 0 ? `${left} of ${meetup.spots} spots left` : 'No spots left'}</span>
          <RsvpAction {...props} />
        </div>
      </div>
    </li>
  );
}

/** Upcoming Klub meetups. RSVP needs a Klub number; the server holds the cap and one spot per member. */
export function Meetups() {
  const meetups = useMeetups();
  const { data: member } = useMe();
  const rsvp = useRsvpMeetup();

  if (meetups.isPending) {
    return (
      <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3" aria-label="Loading meetups">
        {SKELETON_IDS.map((id) => (
          <li key={id}>
            <Skeleton className="h-[320px]" />
          </li>
        ))}
      </ul>
    );
  }
  if (meetups.isError) return <QueryError error={meetups.error} onRetry={() => void meetups.refetch()} title="Meetups did not load" />;
  if (meetups.data.meetups.length === 0) {
    return <EmptyState title="No meetups this month" body="Chapter leads post the next ones here. Back a city or start a Baithak in yours." />;
  }

  return (
    <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {meetups.data.meetups.map((meetup) => (
        <MeetupCard key={meetup.id} meetup={meetup} isMember={Boolean(member)} isPending={rsvp.isPending && rsvp.variables === meetup.id} onRsvp={() => rsvp.mutate(meetup.id)} />
      ))}
    </ul>
  );
}
