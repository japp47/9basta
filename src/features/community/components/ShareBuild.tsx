import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { isAppError, toUserMessage } from '@/api/errors';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { env } from '@/config/env';
import { PREVIEW_BUILDS } from '@/constants/copy';
import { COPY_FEEDBACK_MS } from '@/constants/motion';
import { klubSection, SECTION_IDS } from '@/constants/routes';
import type { BuildConfig } from '@/features/builder/schemas';
import { useMe } from '@/features/klub/hooks';
import { useShareBuild } from '../hooks';
import { BUILD_TITLE_MAX, ShareBuildRequestSchema } from '../schemas';

/** Copy a link to this build, or post it to the Klub gallery for upvotes. */
export function ShareBuild({ config }: { config: BuildConfig }) {
  const { data: member } = useMe();
  const share = useShareBuild();
  const [title, setTitle] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [isCopied, setIsCopied] = useState(false);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      window.setTimeout(() => setIsCopied(false), COPY_FEEDBACK_MS);
    } catch {
      toast.error('Copying is blocked here. Copy the address bar instead.');
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = ShareBuildRequestSchema.safeParse({ title, colour: config.colour, patch: config.patch, name: config.name });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message);
      return;
    }
    setError(undefined);
    share.mutate(parsed.data, {
      onError: (failure) => setError(isAppError(failure) ? (failure.fieldErrors.title ?? toUserMessage(failure)) : toUserMessage(failure)),
    });
  }

  function renderBody() {
    if (share.isSuccess) {
      return (
        <p role="status" className="text-sm text-body">
          Posted to the Klub as “{share.data.title}”.{' '}
          <Link to={klubSection(SECTION_IDS.KLUB_BUILDS)} className="font-semibold text-ink underline">
            See it in community builds
          </Link>
        </p>
      );
    }
    if (env.isPreview) return <p className="text-sm text-body">{PREVIEW_BUILDS}</p>;
    if (!member) {
      return (
        <p className="text-sm text-body">
          Klub members post builds; the most upvoted ones get made.{' '}
          <Link to={klubSection(SECTION_IDS.KLUB_JOIN)} className="font-semibold text-ink underline">
            Join free
          </Link>
        </p>
      );
    }
    return (
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2 sm:flex-row sm:items-start">
        <Field
          label="Name your build"
          hideLabel
          placeholder="Name your build, like Monsoon commuter"
          value={title}
          maxLength={BUILD_TITLE_MAX}
          onChange={(event) => setTitle(event.target.value)}
          error={error}
          className="flex-1"
          inputClassName="h-11"
        />
        <Button type="submit" variant="ink" size="sm" className="h-11" isLoading={share.isPending}>
          Post to the Klub
        </Button>
      </form>
    );
  }

  return (
    <div className="flex flex-col gap-3 rounded-tile border-[1.5px] border-dashed border-ink p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[15px] font-semibold">Share this build</p>
        <Button variant="outline" size="sm" onClick={() => void copyLink()}>
          {isCopied ? 'Link copied' : 'Copy link'}
        </Button>
      </div>
      {renderBody()}
    </div>
  );
}
