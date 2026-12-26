import { useId, useState, type FormEvent } from 'react';
import { useLocation } from 'react-router';
import { isAppError, toUserMessage } from '@/api/errors';
import { PreviewNote } from '@/components/feedback/PreviewNote';
import { SentMessage } from '@/components/feedback/SentMessage';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { CITIES, CITY_IDS, type CityId } from '@/constants/catalog';
import { env } from '@/config/env';
import { PREVIEW_NO_NUMBER } from '@/constants/copy';
import { cn } from '@/lib/cn';
import { formatCount, formatMemberNumber } from '@/lib/format';
import { moveRadio } from '@/lib/moveRadio';
import { useJoinKlub, useKlubStats, useMe } from '../hooks';
import { readJoinDraft } from '../joinDraft';
import { nextMemberNumber } from '../nextMemberNumber';
import { JoinRequestSchema, NAME_MAX } from '../schemas';
import { MemberCard } from './MemberCard';

/** Join the Klub: a name, a city, and a member number that is never reissued. */
export function JoinPanel() {
  const cityLabel = useId();
  const cityError = useId();
  const { data: member } = useMe();
  const { data: stats } = useKlubStats();
  const join = useJoinKlub();
  const { state } = useLocation();
  const [name, setName] = useState(() => readJoinDraft(state));
  const [city, setCity] = useState<CityId | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = JoinRequestSchema.safeParse({ name, city });
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message])));
      return;
    }
    setErrors({});
    join.mutate(parsed.data, {
      onError: (failure) => setErrors(isAppError(failure) && Object.keys(failure.fieldErrors).length ? failure.fieldErrors : { form: toUserMessage(failure) }),
    });
  }

  const nextNumber = nextMemberNumber(stats);
  // Only right after joining. On a later visit the welcome is just part of the page.
  const Panel = join.isSuccess ? SentMessage : 'div';

  return (
    <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-14">
      <div className="flex flex-col gap-5">
        <h1 className="headline text-display-lg">Join the Klub. Get your roll number.</h1>
        <p className="max-w-[480px] text-lg leading-relaxed">Free, and yours for good: numbers are never reissued. You get drops a day early, a vote on what we make next, and meetups in your city that are actually fun.</p>

        {member ? (
          <Panel className="flex max-w-[520px] flex-col gap-2 rounded-tile bg-paper p-5">
            <p className="text-lg font-semibold">You're {formatMemberNumber(member.number)}. Welcome.</p>
            <p className="text-body">Now save a meetup spot, vote on Drop 002 and upvote the builds you would carry.</p>
          </Panel>
        ) : env.isPreview && join.isSuccess ? (
          <SentMessage className="max-w-[520px] rounded-tile bg-paper p-5">
            <PreviewNote className="text-lg font-semibold">{PREVIEW_NO_NUMBER}</PreviewNote>
          </SentMessage>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="flex max-w-[520px] flex-col gap-3">
            <Field label="Your name or @handle" value={name} maxLength={NAME_MAX} placeholder="Your name or @handle" autoComplete="nickname" onChange={(event) => setName(event.target.value)} error={errors.name} inputClassName="h-14 border-2 tabular-nums" />
            <span id={cityLabel} className="text-sm font-semibold">
              Your city
            </span>
            <div role="radiogroup" aria-labelledby={cityLabel} aria-required="true" aria-invalid={errors.city ? true : undefined} aria-describedby={errors.city ? cityError : undefined} className="flex flex-wrap gap-2">
              {CITY_IDS.map((id, index) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={city === id}
                  tabIndex={city === id || (city === null && index === 0) ? 0 : -1}
                  onClick={() => setCity(id)}
                  onKeyDown={moveRadio}
                  className={cn('h-11 rounded-full border-[1.5px] border-ink px-4 text-sm font-semibold transition-colors', city === id ? 'bg-ink text-paper' : 'hover:bg-paper')}
                >
                  {CITIES[id].name}
                </button>
              ))}
            </div>
            {errors.city && (
              <p id={cityError} role="alert" className="text-sm font-medium">
                {errors.city}
              </p>
            )}
            {errors.form && (
              <p role="alert" className="text-sm font-medium">
                {errors.form}
              </p>
            )}
            <div className="mt-1.5 flex flex-wrap items-center gap-4">
              <Button type="submit" variant="ink" size="md" isLoading={join.isPending}>
                Get my number
              </Button>
              {stats && stats.members > 0 && (
                <span className="tabular-nums text-xs">
                  {formatCount(stats.members)} members, {formatCount(stats.foundingLeft)} founding spots left
                </span>
              )}
            </div>
          </form>
        )}
      </div>
      <div className="flex justify-center py-6">
        <MemberCard size="lg" number={member?.number ?? nextNumber} name={member?.name ?? name} city={member?.city ?? city} isFounder={member?.isFounder} />
      </div>
    </div>
  );
}
