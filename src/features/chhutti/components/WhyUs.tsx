import { Fragment, useRef, type CSSProperties } from 'react';
import { cn } from '@/lib/cn';
import { REASONS, STAGE_OF_LIFE_IDS, STAGES_OF_LIFE, WHY_ANSWER, WHY_LINES, type StageOfLifeId } from '../reasons';
import { useScrollProgress } from '../useScrollProgress';
import { choiceChip } from './choice';
import { Photo } from './Photo';

const WORDS = WHY_LINES.flatMap((line) => line.words.split(' ').map((text, index, all) => ({ id: `${line.id}-${index}`, text, endsLine: index === all.length - 1 })));
/** The share of the statement's own trip up the screen in which its words light up, one after the other. */
const LIT = { FROM: 0.22, TO: 0.56 } as const;

/** What everyone remembers. Each word comes on as you scroll to it. */
function Memory() {
  const heading = useRef<HTMLHeadingElement>(null);
  useScrollProgress(heading, 'passing');
  return (
    <h2 id="why-title" ref={heading} className="wrap headline text-[clamp(2.125rem,.75rem+5.6vw,6.5rem)] leading-[1.02]">
      {WORDS.map((word, index) => (
        <Fragment key={word.id}>
          <span style={{ '--at': LIT.FROM + (index / WORDS.length) * (LIT.TO - LIT.FROM) } as CSSProperties} className="opacity-[clamp(.3,calc((var(--p,1)-var(--at))*14+.3),1)]">
            {word.text}
          </span>
          {word.endsLine && <br />}{' '}
        </Fragment>
      ))}
    </h2>
  );
}

/** The answer, standing in the sun in the middle of a cricket huddle. */
function Answer() {
  const frame = useRef<HTMLDivElement>(null);
  useScrollProgress(frame, 'passing');
  return (
    <div ref={frame} className="relative isolate flex h-[74svh] min-h-[460px] items-center overflow-hidden bg-night-deep lg:h-svh">
      <Photo id="huddle" className="absolute inset-0 -z-1 size-full object-cover object-[27%_50%] [transform:scale(calc(1.22-var(--p,1)*.2))] lg:object-[50%_40%]" />
      {/* Shade at both edges, so the photo comes out of the black page and goes back into it. */}
      <span aria-hidden="true" className="absolute inset-x-0 top-0 -z-1 h-1/5 bg-linear-to-b from-night to-transparent" />
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-1 h-1/5 bg-linear-to-t from-night to-transparent" />
      <p className="ml-[25vw] max-w-[7em] headline text-[clamp(2rem,.9rem+4.1vw,5.75rem)] text-night-deep max-lg:ml-[27vw]">{WHY_ANSWER}</p>
    </div>
  );
}

function Question({ from, text, className }: { from: string; text: string; className: string }) {
  return (
    <div className={cn('flex min-h-[220px] flex-col justify-between gap-10 rounded-card p-6 lg:min-h-[300px] lg:p-8', className)}>
      <p className="font-semibold">{from}</p>
      <p className="headline text-[clamp(1.5rem,1.1rem+1.5vw,2.375rem)] leading-[1.06] tracking-[-0.03em] text-balance">{text}</p>
    </div>
  );
}

interface WhyUsProps {
  stage: StageOfLifeId;
  onStageChange: (stage: StageOfLifeId) => void;
}

/** Why come here and not to a rave: it is how Sundays used to be, and you leave knowing someone. Pick who you are and see what people ask. */
export function WhyUs({ stage, onStageChange }: WhyUsProps) {
  const you = STAGES_OF_LIFE[stage];
  return (
    <section aria-labelledby="why-title" className="relative z-1 pt-28 pb-28 lg:pt-44 lg:pb-44">
      <Memory />
      <div className="mt-20 lg:mt-32">
        <Answer />
      </div>
      <div className="wrap mt-16 flex flex-col gap-16 lg:mt-24 lg:gap-28">
        <p className="max-w-[24ch] text-[clamp(1.5rem,1.1rem+1.7vw,2.5rem)] leading-[1.18] font-semibold sm:max-w-[34ch]">
          <span className="text-dust">Run clubs give you a 6 am alarm. Raves give you a crowd.</span> Here, people notice when you miss a Sunday.
        </p>

        <div className="grid gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <fieldset>
            <legend className="mb-5 max-w-[14ch] text-xl leading-tight font-semibold lg:text-2xl">Where are you in life right now?</legend>
            <div className="flex flex-wrap gap-2.5 lg:flex-col lg:items-start">
              {STAGE_OF_LIFE_IDS.map((id) => (
                <label key={id} className={choiceChip(stage === id)}>
                  <input type="radio" name="stage-of-life" value={id} checked={stage === id} onChange={() => onStageChange(id)} className="sr-only" />
                  {STAGES_OF_LIFE[id].label}
                </label>
              ))}
            </div>
          </fieldset>
          <div aria-live="polite" className="flex flex-col gap-6">
            <div className="grid gap-3 sm:grid-cols-2 lg:gap-4">
              <Question from="You could ask" text={you.youAsk} className="bg-night-raised text-chalk" />
              <Question from="They could ask you" text={you.theyAsk} className="bg-lamp text-night-deep" />
            </div>
            <p className="max-w-[60ch] text-lg leading-normal">
              {you.partner} <span className="text-dust">You go home with {you.leaveWith}</span>
            </p>
          </div>
        </div>

        <dl className="grid gap-x-10 gap-y-8 border-t border-night-line pt-10 sm:grid-cols-2 lg:grid-cols-4">
          {REASONS.map((reason) => (
            <div key={reason.id} className="flex flex-col gap-2">
              <dt className="text-xl leading-tight font-bold [font-stretch:115%]">{reason.title}</dt>
              <dd className="max-w-[34ch] text-dust">{reason.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
