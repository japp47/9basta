import { cn } from '@/lib/cn';
import { MEETUP_FORMATS } from '../constants';
import { MEETUP_FORMAT_IDS } from '../schemas';

/** The six kinds of meetup, for when no date is set yet. */
export function MeetupFormats() {
  return (
    <div className="flex flex-col gap-6">
      <ul className="grid gap-x-10 gap-y-6 md:grid-cols-2 lg:grid-cols-3">
        {MEETUP_FORMAT_IDS.map((id) => {
          const format = MEETUP_FORMATS[id];
          return (
            <li key={id} className="flex flex-col gap-1.5 border-t-2 border-ink pt-4">
              <h3 className="flex items-center gap-2.5 font-display text-2xl leading-tight font-bold tracking-tight">
                <span className={cn('size-3 rounded-full', format.dot)} aria-hidden="true" />
                {format.label}
              </h3>
              <p className="leading-relaxed text-body">{format.summary}</p>
            </li>
          );
        })}
      </ul>
      <p className="font-semibold">No dates yet. Join the Klub and the first ones show up here.</p>
    </div>
  );
}
