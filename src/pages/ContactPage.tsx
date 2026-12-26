import { useId, useState } from 'react';
import { InstagramLink } from '@/components/brand/InstagramLink';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { ToggleChip } from '@/components/ui/ToggleChip';
import { CONTACT_EMAIL } from '@/constants/contact';
import { PAGE_META } from '@/constants/meta';
import { usePageMeta } from '@/hooks/usePageMeta';
import { LETTER, mailtoFor, TOPIC_IDS, TOPICS, type TopicId } from './contact/application';

const BIG_LINK = 'headline w-fit text-[clamp(1.75rem,1rem+3vw,3rem)] leading-tight text-ink no-underline decoration-[3px] underline-offset-8 hover:underline';

/** Two ways to reach us, and a letter in the format everyone learned at school. */
export function ContactPage() {
  usePageMeta(PAGE_META.contact);
  const topicLabel = useId();
  const [topic, setTopic] = useState<TopicId>('bag');

  return (
    <div className="wrap grid items-start gap-x-14 gap-y-14 pt-14 pb-24 lg:grid-cols-2 lg:pt-20 lg:pb-32">
      <section aria-labelledby="contact-title" className="flex flex-col gap-10">
        <div className="flex flex-col gap-5">
          <h1 id="contact-title" className="headline text-[clamp(3rem,1.4rem+6vw,6.75rem)]">
            Write to us.
          </h1>
          <p className="max-w-[34ch] text-lg leading-snug text-body">Same format as your school leave application. Nobody at home has to sign it.</p>
        </div>
        <dl className="flex flex-col">
          <div className="flex flex-col gap-1 border-t border-line-strong py-6">
            <dt className="text-sm font-semibold">Instagram</dt>
            <dd className="flex flex-col gap-1">
              <InstagramLink className={BIG_LINK} />
              <span className="text-body">Follow us for the drop date, or send a DM.</span>
            </dd>
          </div>
          <div className="flex flex-col gap-1 border-t border-line-strong py-6">
            <dt className="text-sm font-semibold">Email</dt>
            <dd className="flex flex-col gap-1">
              <a href={`mailto:${CONTACT_EMAIL}`} className={BIG_LINK}>
                {CONTACT_EMAIL}
              </a>
              <span className="text-body">For anything that needs more than a DM.</span>
            </dd>
          </div>
        </dl>
      </section>

      <section aria-label="Start an email" className="flex flex-col gap-6 lg:pt-4">
        <div className="flex flex-col gap-3">
          <h2 id={topicLabel} className="text-base font-semibold">
            What is it about?
          </h2>
          <div role="radiogroup" aria-labelledby={topicLabel} className="flex flex-wrap gap-2.5">
            {TOPIC_IDS.map((id) => (
              <ToggleChip key={id} role="radio" isSelected={topic === id} onToggle={() => setTopic(id)}>
                {TOPICS[id].label}
              </ToggleChip>
            ))}
          </div>
        </div>

        {/* Every line is as high as the ruling on the paper, so the words sit on the lines. */}
        <div data-ground="bright" aria-live="polite" className="mr-2 max-w-[560px] rotate-1 rounded-panel bg-ruled py-[35px] pr-6 pl-16 font-note text-[26px] leading-[28px] font-semibold text-pen shadow-slip">
          <p>To,</p>
          <p>The last bench, 9Basta</p>
          <p className="mt-7">Subject: {TOPICS[topic].subject}</p>
          <p className="mt-7">{LETTER.salutation}</p>
          <p>{LETTER.opening(topic)}</p>
          <p aria-hidden="true" className="h-14" />
          <p className="mt-7">{LETTER.end}</p>
          <p className="text-ink/45">your name, your roll number</p>
        </div>

        <div className="flex flex-col items-start gap-2">
          <a href={mailtoFor(topic)} className={buttonClasses('ink')}>
            Finish it in my mail app
          </a>
          <p className="text-sm text-muted">Nothing is sent until you send it.</p>
        </div>
      </section>
    </div>
  );
}
