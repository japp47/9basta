import { Link } from 'react-router';
import { QueryError } from '@/components/feedback/QueryError';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Skeleton } from '@/components/ui/Skeleton';
import { env } from '@/config/env';
import { PREVIEW_VOTING } from '@/constants/copy';
import { klubSection, SECTION_IDS } from '@/constants/routes';
import { ProductVisual } from '@/features/catalog/components/ProductVisual';
import { cn } from '@/lib/cn';
import { formatCount, percent } from '@/lib/format';
import { useCastBallot, useCurrentVote, useMe } from '../hooks';
import type { Vote, VoteOption } from '../schemas';

function optionStatus(isMine: boolean, hasVoted: boolean, canVote: boolean): string {
  if (isMine) return '✓ Your vote';
  if (!hasVoted && canVote) return 'Vote for this';
  return '';
}

function votesText(total: number): string {
  if (total === 0) return 'No votes yet. Yours can be the first.';
  return total === 1 ? '1 vote so far' : `${formatCount(total)} votes so far`;
}

function OptionCard({ option, total, vote, canVote, onVote, isPending }: { option: VoteOption; total: number; vote: Vote; canVote: boolean; onVote: () => void; isPending: boolean }) {
  const isMine = vote.myBallot === option.id;
  const hasVoted = vote.myBallot !== null;
  const share = percent(option.votes, total);
  return (
    <button
      type="button"
      onClick={onVote}
      disabled={!canVote || hasVoted || isPending}
      aria-pressed={isMine}
      className={cn(
        'flex flex-col gap-3.5 rounded-tile border-2 border-ink p-4 text-left transition-transform enabled:hover:-translate-y-0.5',
        isMine ? 'bg-paper shadow-lift' : 'bg-transparent',
      )}
    >
      <span data-ground="bright" className="flex h-[230px] items-center justify-center rounded-md bg-chalk">
        <ProductVisual visual={{ kind: 'bag', colour: option.colour, patch: 'none', showTag: false }} size={186} />
      </span>
      <span className="flex items-baseline justify-between">
        <span className="headline text-[30px]">{option.label}</span>
        <span className="font-dev text-lg" lang="hi">
          {option.dev}
        </span>
      </span>
      {total > 0 && <ProgressBar value={option.votes} max={total} label={`${option.label}: ${share}% of votes`} tone={option.bar} track="line" />}
      <span className="flex justify-between tabular-nums text-xs">
        <span>{total > 0 && `${share}%`}</span>
        <span>{optionStatus(isMine, hasVoted, canVote)}</span>
      </span>
    </button>
  );
}

export function VotePanel() {
  const vote = useCurrentVote();
  const { data: member } = useMe();
  const ballot = useCastBallot(vote.data?.id ?? '');

  if (vote.isPending) return <Skeleton className="h-[420px]" />;
  if (vote.isError) return <QueryError error={vote.error} onRetry={() => void vote.refetch()} title="The vote did not load" />;

  const data = vote.data;
  const total = data.options.reduce((sum, option) => sum + option.votes, 0);
  const canVote = Boolean(member);

  return (
    <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-14">
      <div className="flex flex-col gap-4">
        <p className="flex items-center gap-2 tabular-nums text-xs text-mitti">
          <span className="size-2 rounded-full bg-mitti motion-safe:animate-pulse" aria-hidden="true" />
          {env.isPreview ? 'Next vote' : 'Live vote'}, {data.closesLabel.toLowerCase()}
        </p>
        <h2 className="headline text-display-md">
          {data.title}. {data.question}
        </h2>
        <p className="text-base leading-relaxed text-body">One vote per member number. The winner gets made. The other goes to the archive, maybe forever.</p>
        <p className="tabular-nums text-xs">{env.isPreview ? PREVIEW_VOTING : votesText(total)}</p>
        {!canVote && !env.isPreview && (
          <p className="text-sm">
            <Link to={klubSection(SECTION_IDS.KLUB_JOIN)} className="font-semibold text-ink underline">
              Join the Klub
            </Link>{' '}
            to vote. It takes ten seconds.
          </p>
        )}
      </div>
      <div className="grid gap-5 sm:grid-cols-2" role="group" aria-label={`${data.title}: ${data.question}`}>
        {data.options.map((option) => (
          <OptionCard key={option.id} option={option} total={total} vote={data} canVote={canVote} onVote={() => ballot.mutate(option.id)} isPending={ballot.isPending} />
        ))}
      </div>
    </div>
  );
}
