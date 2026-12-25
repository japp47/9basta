import { useState } from 'react';
import { Field } from '@/components/ui/Field';
import { NAME_MAX } from '@/features/klub/schemas';
import { proxyLink, proxyMessage, ProxyNameSchema, whatsAppLink } from '../proxy';
import { nightButton } from './nightButton';

type Copied = 'no' | 'yes' | 'failed';
const COPY_NOTE: Record<Copied, string> = { no: '', yes: 'Link copied.', failed: 'Could not copy. Use WhatsApp instead.' };

/** Bring a friend the way everyone did attendance: answer for them. They open the link and see their own name, huge. */
export function Proxy() {
  const [name, setName] = useState('');
  const [error, setError] = useState<string>();
  const [copied, setCopied] = useState<Copied>('no');

  /** Checks the name, then hands over the link. */
  function withLink(handOver: (friend: string, link: string) => void) {
    const parsed = ProxyNameSchema.safeParse(name);
    setError(parsed.error?.issues[0]?.message);
    setCopied('no');
    if (parsed.success) handOver(parsed.data, proxyLink(parsed.data, window.location.origin));
  }

  const send = () => withLink((friend, link) => window.open(whatsAppLink(proxyMessage(friend, link)), '_blank', 'noopener,noreferrer'));
  const copy = () =>
    withLink((_, link) => {
      navigator.clipboard.writeText(link).then(
        () => setCopied('yes'),
        () => setCopied('failed'),
      );
    });

  return (
    <section aria-labelledby="proxy-title" className="relative z-1 border-t border-night-line py-24 lg:py-36">
      <div className="wrap grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-end">
        <div className="flex flex-col gap-4">
          <h2 id="proxy-title" className="max-w-[10ch] headline text-[clamp(2.25rem,1rem+5vw,5.5rem)]">
            Mark a friend present
          </h2>
          <p className="max-w-[46ch] text-lg leading-normal text-dust">
            Like the proxy attendance you gave in college. Put a name in and send the link. They open it, and their name fills the screen.
          </p>
        </div>
        <div className="flex max-w-[480px] flex-col gap-4">
          <Field label="Friend's first name" value={name} maxLength={NAME_MAX} autoComplete="off" onChange={(event) => setName(event.target.value)} hint="The name stays inside the link. We never see it." error={error} />
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={send} className={nightButton('lamp')}>
              Send on WhatsApp
            </button>
            <button type="button" onClick={copy} className={nightButton('line')}>
              Copy link
            </button>
            <p role="status" className="text-sm text-dust">
              {COPY_NOTE[copied]}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
