import { useState, type FormEvent } from 'react';
import { isAppError, toUserMessage } from '@/api/errors';
import { PreviewNote } from '@/components/feedback/PreviewNote';
import { SentMessage } from '@/components/feedback/SentMessage';
import { Field } from '@/components/ui/Field';
import { env } from '@/config/env';
import { PREVIEW_NOT_SAVED } from '@/constants/copy';
import { ROLL_CALL_SECTION_ID } from '@/constants/routes';
import { NAME_MAX } from '@/features/klub/schemas';
import { GOOD_TO_KNOW, RUN_CITIES, RUN_CITY_IDS, type RunCityId } from '../constants';
import { STAGE_OF_LIFE_IDS, STAGES_OF_LIFE, type StageOfLifeId } from '../reasons';
import { Bell } from '../scene/bell';
import { RegisterRequestSchema } from '../schemas';
import { playGong } from '../sound';
import { useJoinRegister } from '../useJoinRegister';
import { BandPreview } from './BandPreview';
import { choiceChip } from './choice';
import { nightButton } from './nightButton';

interface RollCallProps {
  city: RunCityId;
  onCityChange: (city: RunCityId) => void;
  stage: StageOfLifeId;
  onStageChange: (stage: StageOfLifeId) => void;
  /** Filled in for a friend who came through a proxy link. */
  invitee?: string;
}

/** Sign up for the register. The band on the wrist is what you get at the gate. */
export function RollCall({ city, onCityChange, stage, onStageChange, invitee = '' }: RollCallProps) {
  const [name, setName] = useState(invitee);
  const [contact, setContact] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [bell] = useState(() => new Bell());
  const register = useJoinRegister();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = RegisterRequestSchema.safeParse({ name, contact, city, stage });
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message])));
      return;
    }
    setErrors({});
    register.mutate(parsed.data, {
      onSuccess: () => {
        bell.ring();
        playGong();
      },
      onError: (failure) => setErrors(isAppError(failure) && Object.keys(failure.fieldErrors).length ? failure.fieldErrors : { form: toUserMessage(failure) }),
    });
  }

  return (
    <section id={ROLL_CALL_SECTION_ID} aria-labelledby="roll-call-title" className="relative z-1 scroll-mt-(--nav-height) border-t border-night-line lg:scroll-mt-0">
      <div className="wrap grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:grid-rows-[auto_1fr] lg:gap-x-10">
        <div className="flex flex-col gap-4 pt-20 lg:pt-24">
          <h2 id="roll-call-title" className="headline text-[clamp(2.5rem,1rem+5vw,5.75rem)]">
            Hands up. <br />
            Get your band.
          </h2>
          <p className="max-w-[46ch] text-lg leading-normal text-dust">
            Black, woven, one yellow logo. You get it at your first attendance, and it gets you in every Sunday after. Come three times and you earn a charm for your bag.
          </p>
        </div>

        {/* On a phone the hand comes after the form, so the buttons that lead here land on the form. */}
        <div className="-mx-4 h-[460px] max-lg:order-last md:-mx-12 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mr-[calc(-48px-max(0px,(100vw-1344px)/2))] lg:ml-0 lg:h-auto">
          <BandPreview bell={bell} isPresent={register.isSuccess} />
        </div>

        <div className="pt-8 pb-10 lg:min-h-[560px] lg:pb-24">
          {register.isSuccess ? (
            <SentMessage className="flex max-w-[480px] flex-col gap-2 border-l-4 border-lamp pl-5">
              <p className="headline text-5xl">Present!</p>
              {env.isPreview ? (
                <PreviewNote className="text-lg text-dust">{PREVIEW_NOT_SAVED}</PreviewNote>
              ) : (
                <p className="text-lg text-dust">{`${register.variables.name}, you're on the ${RUN_CITIES[register.variables.city].name} register. We'll message ${register.variables.contact} before the first bell.`}</p>
              )}
            </SentMessage>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="flex max-w-[480px] flex-col gap-6">
              <Field label="Your name" value={name} maxLength={NAME_MAX} autoComplete="given-name" onChange={(event) => setName(event.target.value)} error={errors.name} />

              <fieldset>
                <legend className="mb-3 text-sm font-semibold">You are</legend>
                <div className="flex flex-wrap gap-2.5">
                  {STAGE_OF_LIFE_IDS.map((id) => (
                    <label key={id} className={choiceChip(stage === id)}>
                      <input type="radio" name="stage" value={id} checked={stage === id} onChange={() => onStageChange(id)} className="sr-only" />
                      {STAGES_OF_LIFE[id].label}
                    </label>
                  ))}
                </div>
                <p className="mt-2 text-xs text-dust">So your bench partner is someone who isn&apos;t.</p>
              </fieldset>

              <fieldset>
                <legend className="mb-3 text-sm font-semibold">Your city</legend>
                <div className="flex flex-wrap gap-2.5">
                  {RUN_CITY_IDS.map((id) => (
                    <label key={id} className={choiceChip(city === id)}>
                      <input type="radio" name="city" value={id} checked={city === id} onChange={() => onCityChange(id)} className="sr-only" />
                      {RUN_CITIES[id].name}
                    </label>
                  ))}
                </div>
              </fieldset>

              <Field label="WhatsApp number or email" value={contact} autoComplete="email" onChange={(event) => setContact(event.target.value)} hint="Only for the date and the gate. Nothing else." error={errors.contact} />

              {errors.form && (
                <p role="alert" className="font-medium text-mitti">
                  {errors.form}
                </p>
              )}
              <button type="submit" disabled={register.isPending} aria-busy={register.isPending || undefined} className={nightButton('lamp', 'self-start')}>
                {register.isPending && <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />}
                Put me on the register
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="wrap">
        <dl className="grid gap-x-10 gap-y-8 border-t border-night-line py-14 sm:grid-cols-2 lg:grid-cols-4">
          {GOOD_TO_KNOW.map((item) => (
            <div key={item.id} className="flex flex-col gap-1.5">
              <dt className="text-xl font-bold [font-stretch:115%]">{item.title}</dt>
              <dd className="max-w-[40ch] text-dust">{item.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
