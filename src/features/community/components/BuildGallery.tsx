import { useState } from 'react';
import { EmptyState } from '@/components/feedback/EmptyState';
import { QueryError } from '@/components/feedback/QueryError';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Skeleton } from '@/components/ui/Skeleton';
import { env } from '@/config/env';
import { PREVIEW_BUILDS } from '@/constants/copy';
import { CORE_22L_SLUG, productPath } from '@/constants/routes';
import { useMe } from '@/features/klub/hooks';
import { cn } from '@/lib/cn';
import { useBuilds, useUpvoteBuild } from '../hooks';
import type { BuildSort } from '../schemas';
import { BuildCard } from './BuildCard';

const SORT_LABEL: Record<BuildSort, string> = { top: 'Most upvoted', new: 'Newest' };
const SKELETON_KEYS = ['s1', 's2', 's3'] as const;

interface BuildGalleryProps {
  limit?: number;
  showSort?: boolean;
}

export function BuildGallery({ limit, showSort = true }: BuildGalleryProps) {
  const [sort, setSort] = useState<BuildSort>('top');
  const builds = useBuilds(sort);
  const { data: member } = useMe();
  const upvote = useUpvoteBuild();
  const isMember = Boolean(member);

  return (
    <div className="flex flex-col gap-5">
      {showSort && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="radiogroup" aria-label="Sort builds" className="flex gap-2">
            {(Object.keys(SORT_LABEL) as BuildSort[]).map((option) => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={sort === option}
                onClick={() => setSort(option)}
                className={cn('h-10 rounded-full border-[1.5px] px-4 text-sm font-semibold transition-colors', sort === option ? 'border-ink bg-ink text-paper' : 'border-line-strong hover:border-ink')}
              >
                {SORT_LABEL[option]}
              </button>
            ))}
          </div>
          {!isMember && <p className="text-sm text-muted">{env.isPreview ? PREVIEW_BUILDS : 'Join the Klub to upvote and share builds.'}</p>}
        </div>
      )}

      {builds.isPending && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SKELETON_KEYS.map((key) => (
            <Skeleton key={key} className="h-[330px]" />
          ))}
        </div>
      )}
      {builds.isError && <QueryError error={builds.error} onRetry={() => void builds.refetch()} title="Builds did not load" />}
      {builds.isSuccess && builds.data.length === 0 && (
        <EmptyState
          title="No builds yet"
          body="Be the first: make your Core 22L and share it with the Klub."
          action={
            <ButtonLink to={productPath(CORE_22L_SLUG)} variant="ink">
              Open the builder
            </ButtonLink>
          }
        />
      )}
      {builds.isSuccess && builds.data.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {builds.data.slice(0, limit).map((build) => (
            <BuildCard key={build.id} build={build} canUpvote={isMember} onUpvote={(id) => upvote.mutate(id)} />
          ))}
        </div>
      )}
    </div>
  );
}
