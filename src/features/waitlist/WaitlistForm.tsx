import { useState, type FormEvent } from 'react';
import { isAppError, toUserMessage } from '@/api/errors';
import { PreviewNote } from '@/components/feedback/PreviewNote';
import { SentMessage } from '@/components/feedback/SentMessage';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { env } from '@/config/env';
import { PREVIEW_NOT_SAVED } from '@/constants/copy';
import type { CharmId, JaaliColourId } from '@/constants/jaali';
import { cn } from '@/lib/cn';
import { WaitlistRequestSchema } from './schemas';
import { useJoinWaitlist } from './useJoinWaitlist';

interface WaitlistFormProps {
  colour: JaaliColourId;
  charms: readonly CharmId[];
  /** The button: clay on quiet grounds, black where the ground is already warm. */
  tone?: 'primary' | 'ink';
  className?: string;
}

/** The Drop 001 waitlist: one field. Keeps what was typed when it fails. */
export function WaitlistForm({ colour, charms, tone = 'primary', className }: WaitlistFormProps) {
  const [contact, setContact] = useState('');
  const [error, setError] = useState<string | undefined>();
  const waitlist = useJoinWaitlist();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = WaitlistRequestSchema.safeParse({ contact, colour, charms });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message);
      return;
    }
    setError(undefined);
    waitlist.mutate(parsed.data, {
      onError: (failure) => setError(isAppError(failure) ? (failure.fieldErrors.contact ?? toUserMessage(failure)) : toUserMessage(failure)),
    });
  }

  if (waitlist.isSuccess) {
    return (
      <SentMessage className={cn('flex max-w-[520px] flex-col gap-1 rounded-tile bg-paper p-5', className)}>
        {env.isPreview ? (
          <PreviewNote className="font-semibold">{PREVIEW_NOT_SAVED}</PreviewNote>
        ) : (
          <>
            <p className="text-lg font-semibold">Ho gaya. You&apos;re on the waitlist.</p>
            <p className="text-body">We&apos;ll message {waitlist.variables.contact} when Drop 001 opens.</p>
          </>
        )}
      </SentMessage>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={cn('flex max-w-[520px] flex-col gap-3 sm:flex-row sm:items-start', className)}>
      <Field
        label="WhatsApp number or email"
        value={contact}
        onChange={(event) => setContact(event.target.value)}
        autoComplete="email"
        hint="One message when Drop 001 opens. Nothing else."
        error={error}
        className="flex-1"
      />
      <Button type="submit" variant={tone} isLoading={waitlist.isPending} className="sm:mt-[26px]">
        Join the waitlist
      </Button>
    </form>
  );
}
