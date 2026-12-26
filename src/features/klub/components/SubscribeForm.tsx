import { useState, type FormEvent } from 'react';
import { isAppError, toUserMessage } from '@/api/errors';
import { PreviewNote } from '@/components/feedback/PreviewNote';
import { SentMessage } from '@/components/feedback/SentMessage';
import { Button } from '@/components/ui/Button';
import { env } from '@/config/env';
import { PREVIEW_NOT_SAVED } from '@/constants/copy';
import { useSubscribe } from '../hooks';
import { SubscribeRequestSchema } from '../schemas';

/** Footer sign-up for drop alerts. Keeps what was typed when it fails. */
export function SubscribeForm() {
  const [contact, setContact] = useState('');
  const [error, setError] = useState<string | null>(null);
  const subscription = useSubscribe();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = SubscribeRequestSchema.safeParse({ contact });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Check this and try again.');
      return;
    }
    setError(null);
    subscription.mutate(parsed.data, {
      onError: (failure) => setError(isAppError(failure) ? (failure.fieldErrors.contact ?? toUserMessage(failure)) : toUserMessage(failure)),
    });
  }

  if (subscription.isSuccess) {
    return (
      <SentMessage className="rounded-3xl border-[1.5px] border-haldi px-5 py-3 text-sm text-paper">
        {env.isPreview ? <PreviewNote>{PREVIEW_NOT_SAVED}</PreviewNote> : "You're on the list. Drop alerts only, nothing else."}
      </SentMessage>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2">
      <label htmlFor="footer-contact" className="sr-only">
        Your WhatsApp number or email
      </label>
      <div className="flex h-12 overflow-hidden rounded-full border-[1.5px] border-muted focus-within:border-haldi">
        <input
          id="footer-contact"
          value={contact}
          onChange={(event) => setContact(event.target.value)}
          placeholder="Your WhatsApp or email"
          autoComplete="email"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'footer-contact-error' : 'footer-contact-hint'}
          className="min-w-0 flex-1 bg-transparent px-5 text-sm text-paper outline-none placeholder:text-stone"
        />
        <Button type="submit" variant="haldi" size="sm" isLoading={subscription.isPending} className="h-full rounded-none hover:translate-y-0 hover:shadow-none">
          Get drop alerts
        </Button>
      </div>
      {error ? (
        <p id="footer-contact-error" role="alert" className="text-sm text-haldi">
          {error}
        </p>
      ) : (
        <p id="footer-contact-hint" className="text-xs text-stone">
          Drop alerts only. No spam, ever.
        </p>
      )}
    </form>
  );
}
